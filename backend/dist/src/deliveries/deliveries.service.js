"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DeliveriesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const latency_calculation_service_1 = require("./latency-calculation.service");
let DeliveriesService = class DeliveriesService {
    prisma;
    latencyService;
    constructor(prisma, latencyService) {
        this.prisma = prisma;
        this.latencyService = latencyService;
    }
    async findAll(filters) {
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
    async findOne(id) {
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
            throw new common_1.NotFoundException('Đơn hàng không tồn tại');
        }
        return delivery;
    }
    async updateStatus(id, status, data) {
        const delivery = await this.prisma.delivery.findUnique({
            where: { id },
            include: { zone: true },
        });
        if (!delivery) {
            throw new common_1.NotFoundException('Đơn hàng không tồn tại');
        }
        const updateData = { status };
        if (status === 'DELIVERED' && delivery.timestampReceived) {
            const deliveredAt = data?.timestampDelivered || new Date();
            const zoneType = delivery.zone?.zoneType || 'URBAN';
            const result = this.latencyService.calculateDeliveryIncome(delivery.timestampReceived, deliveredAt, delivery.unitPrice, delivery.zone?.complexityFactor || 1, zoneType);
            updateData.timestampDelivered = deliveredAt;
            updateData.latencyHours = result.latencyHours;
            updateData.qualityMultiplier = result.qualityMultiplier;
            updateData.qualityColor = result.qualityColor;
            updateData.calculatedIncome = result.calculatedIncome;
            if (delivery.assignedUserId) {
                await this.updateShipperWallet(delivery.assignedUserId, result.calculatedIncome);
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
    async updateShipperWallet(userId, amount) {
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
    async assignToShipper(deliveryId, shipperId) {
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
    async getStatsByBCP(bcpId, dateFrom, dateTo) {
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
            }, {}),
            byQuality: qualityStats.reduce((acc, q) => {
                acc[q.qualityColor || 'UNKNOWN'] = {
                    count: q._count.id,
                    income: q._sum.calculatedIncome || 0,
                };
                return acc;
            }, {}),
        };
    }
    async getMyDeliveries(userId, status) {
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
};
exports.DeliveriesService = DeliveriesService;
exports.DeliveriesService = DeliveriesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        latency_calculation_service_1.LatencyCalculationService])
], DeliveriesService);
//# sourceMappingURL=deliveries.service.js.map