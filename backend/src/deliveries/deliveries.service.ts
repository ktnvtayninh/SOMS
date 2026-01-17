import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LatencyCalculationService, ZoneType } from './latency-calculation.service';
import { DeliveryStatus } from '@prisma/client';

@Injectable()
export class DeliveriesService {
    constructor(
        private prisma: PrismaService,
        private latencyService: LatencyCalculationService,
    ) { }

    /**
     * Lấy danh sách đơn hàng theo bộ lọc
     */
    async findAll(filters?: {
        bcpId?: string;
        assignedUserId?: string;
        status?: DeliveryStatus;
        dateFrom?: Date;
        dateTo?: Date;
        page?: number;
        limit?: number;
    }) {
        const page = filters?.page || 1;
        const limit = filters?.limit || 20;
        const skip = (page - 1) * limit;

        const where = {
            bcpId: filters?.bcpId,
            assignedUserId: filters?.assignedUserId,
            status: filters?.status,
            timestampReceived: filters?.dateFrom || filters?.dateTo ? {
                gte: filters?.dateFrom,
                lte: filters?.dateTo,
            } : undefined,
        };

        const [items, total] = await Promise.all([
            this.prisma.delivery.findMany({
                where,
                include: {
                    bcp: { select: { id: true, name: true, code: true } },
                    assignedUser: { select: { id: true, fullName: true, employeeCode: true } },
                    zone: { select: { id: true, zoneName: true, zoneType: true } },
                },
                orderBy: { timestampReceived: 'desc' },
                skip,
                take: limit,
            }),
            this.prisma.delivery.count({ where }),
        ]);

        return {
            items,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    /**
     * Lấy chi tiết đơn hàng
     */
    async findOne(id: string) {
        const delivery = await this.prisma.delivery.findUnique({
            where: { id },
            include: {
                bcp: true,
                assignedUser: {
                    select: { id: true, fullName: true, employeeCode: true, phone: true },
                },
                zone: true,
                importBatch: true,
                tickets: true,
            },
        });

        if (!delivery) {
            throw new NotFoundException('Đơn hàng không tồn tại');
        }

        return delivery;
    }

    /**
     * Cập nhật trạng thái đơn hàng và tính toán thu nhập
     */
    async updateStatus(id: string, status: DeliveryStatus, data?: {
        failureReason?: string;
        timestampDelivered?: Date;
    }) {
        const delivery = await this.prisma.delivery.findUnique({
            where: { id },
            include: { zone: true },
        });

        if (!delivery) {
            throw new NotFoundException('Đơn hàng không tồn tại');
        }

        const updateData: Record<string, unknown> = { status };

        // Nếu phát thành công, tính toán thu nhập
        if (status === 'DELIVERED' && delivery.timestampReceived) {
            const deliveredAt = data?.timestampDelivered || new Date();
            const zoneType: ZoneType = (delivery.zone?.zoneType as ZoneType) || 'URBAN';

            const result = this.latencyService.calculateDeliveryIncome(
                delivery.timestampReceived,
                deliveredAt,
                delivery.unitPrice,
                delivery.zone?.complexityFactor || 1,
                zoneType
            );

            updateData.timestampDelivered = deliveredAt;
            updateData.latencyHours = result.latencyHours;
            updateData.qualityMultiplier = result.qualityMultiplier;
            updateData.qualityColor = result.qualityColor;
            updateData.calculatedIncome = result.calculatedIncome;

            // Cập nhật ví Bưu tá
            if (delivery.assignedUserId) {
                await this.updateShipperWallet(delivery.assignedUserId, result.calculatedIncome);

                // Tạo giao dịch thu nhập
                await this.prisma.incomeTransaction.create({
                    data: {
                        userId: delivery.assignedUserId,
                        deliveryId: delivery.id,
                        transactionType: 'DELIVERY',
                        amount: result.calculatedIncome,
                        unitPrice: Number(delivery.unitPrice),
                        qualityMultiplier: result.qualityMultiplier,
                        complexityFactor: Number(delivery.zone?.complexityFactor || 1),
                        description: `Phát đơn ${delivery.trackingId} - ${result.qualityColor}`,
                    },
                });
            }
        }

        if (status === 'FAILED') {
            updateData.failureReason = data?.failureReason;
        }

        return this.prisma.delivery.update({
            where: { id },
            data: updateData,
            include: {
                assignedUser: { select: { id: true, fullName: true } },
                zone: true,
            },
        });
    }

    /**
     * Cập nhật ví Bưu tá
     */
    private async updateShipperWallet(userId: string, amount: number): Promise<void> {
        await this.prisma.shipperWallet.upsert({
            where: { userId },
            create: {
                userId,
                currentBalance: amount,
                pendingBalance: 0,
                totalEarnedMonth: amount,
            },
            update: {
                currentBalance: { increment: amount },
                totalEarnedMonth: { increment: amount },
                lastUpdated: new Date(),
            },
        });
    }

    /**
     * Phân công thủ công
     */
    async assignToShipper(deliveryId: string, shipperId: string) {
        return this.prisma.delivery.update({
            where: { id: deliveryId },
            data: {
                assignedUserId: shipperId,
                isAutoAssigned: false,
                status: 'OUT_FOR_DELIVERY',
                timestampOutForDelivery: new Date(),
            },
            include: {
                assignedUser: { select: { id: true, fullName: true } },
            },
        });
    }

    /**
     * Lấy thống kê theo BCP
     */
    async getStatsByBCP(bcpId: string, dateFrom?: Date, dateTo?: Date) {
        const where = {
            bcpId,
            timestampReceived: dateFrom || dateTo ? {
                gte: dateFrom,
                lte: dateTo,
            } : undefined,
        };

        const [total, statusStats, qualityStats] = await Promise.all([
            this.prisma.delivery.count({ where }),
            this.prisma.delivery.groupBy({
                by: ['status'],
                where,
                _count: { id: true },
            }),
            this.prisma.delivery.groupBy({
                by: ['qualityColor'],
                where: { ...where, status: 'DELIVERED' },
                _count: { id: true },
                _sum: { calculatedIncome: true },
            }),
        ]);

        return {
            total,
            byStatus: statusStats.reduce((acc, s) => {
                acc[s.status] = s._count.id;
                return acc;
            }, {} as Record<string, number>),
            byQuality: qualityStats.reduce((acc, q) => {
                acc[q.qualityColor || 'UNKNOWN'] = {
                    count: q._count.id,
                    income: q._sum.calculatedIncome || 0,
                };
                return acc;
            }, {} as Record<string, { count: number; income: unknown }>),
        };
    }

    /**
     * Lấy danh sách đơn của Bưu tá
     */
    async getMyDeliveries(userId: string, status?: DeliveryStatus) {
        return this.prisma.delivery.findMany({
            where: {
                assignedUserId: userId,
                status: status || undefined,
            },
            include: {
                zone: { select: { zoneName: true, zoneType: true } },
            },
            orderBy: { timestampReceived: 'desc' },
        });
    }
}
