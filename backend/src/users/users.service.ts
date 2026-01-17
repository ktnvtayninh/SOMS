import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UserRole } from '@prisma/client';

@Injectable()
export class UsersService {
    constructor(private prisma: PrismaService) { }

    /**
     * Lấy danh sách người dùng
     */
    async findAll(filters?: {
        orgId?: string;
        role?: UserRole;
        isActive?: boolean;
    }) {
        return this.prisma.user.findMany({
            where: {
                orgId: filters?.orgId,
                role: filters?.role,
                isActive: filters?.isActive,
            },
            select: {
                id: true,
                employeeCode: true,
                fullName: true,
                email: true,
                phone: true,
                role: true,
                isActive: true,
                lastLoginAt: true,
                createdAt: true,
                organization: {
                    select: { id: true, name: true, code: true, orgType: true },
                },
            },
            orderBy: { fullName: 'asc' },
        });
    }

    /**
     * Lấy danh sách Bưu tá
     */
    async findShippers(orgId?: string) {
        return this.prisma.user.findMany({
            where: {
                role: 'BUU_TA',
                isActive: true,
                orgId: orgId || undefined,
            },
            select: {
                id: true,
                employeeCode: true,
                fullName: true,
                phone: true,
                organization: {
                    select: { id: true, name: true },
                },
                wallet: {
                    select: { currentBalance: true, totalEarnedMonth: true },
                },
                assignedZones: {
                    where: { isCurrent: true },
                    select: { id: true, zoneName: true, zoneType: true },
                },
            },
            orderBy: { fullName: 'asc' },
        });
    }

    /**
     * Lấy chi tiết người dùng
     */
    async findOne(id: string) {
        const user = await this.prisma.user.findUnique({
            where: { id },
            include: {
                organization: true,
                wallet: true,
                assignedZones: {
                    where: { isCurrent: true },
                },
            },
        });

        if (!user) {
            throw new NotFoundException('Người dùng không tồn tại');
        }

        // Remove password hash
        const { passwordHash, ...result } = user;
        return result;
    }

    /**
     * Cập nhật người dùng
     */
    async update(id: string, data: Partial<{
        fullName: string;
        phone: string;
        email: string;
        avatarUrl: string;
        isActive: boolean;
        orgId: string;
        role: UserRole;
    }>) {
        return this.prisma.user.update({
            where: { id },
            data,
            select: {
                id: true,
                employeeCode: true,
                fullName: true,
                email: true,
                phone: true,
                role: true,
                isActive: true,
                organization: {
                    select: { id: true, name: true },
                },
            },
        });
    }

    /**
     * Vô hiệu hóa người dùng
     */
    async deactivate(id: string) {
        return this.prisma.user.update({
            where: { id },
            data: { isActive: false },
        });
    }

    /**
     * Kích hoạt lại người dùng
     */
    async activate(id: string) {
        return this.prisma.user.update({
            where: { id },
            data: { isActive: true },
        });
    }

    /**
     * Lấy thống kê Bưu tá
     */
    async getShipperStats(userId: string, month?: Date) {
        const startOfMonth = month
            ? new Date(month.getFullYear(), month.getMonth(), 1)
            : new Date(new Date().getFullYear(), new Date().getMonth(), 1);
        const endOfMonth = new Date(startOfMonth.getFullYear(), startOfMonth.getMonth() + 1, 0);

        const [user, deliveryStats, walletStats] = await Promise.all([
            this.prisma.user.findUnique({
                where: { id: userId },
                select: { id: true, fullName: true, employeeCode: true },
            }),
            this.prisma.delivery.groupBy({
                by: ['qualityColor'],
                where: {
                    assignedUserId: userId,
                    timestampDelivered: {
                        gte: startOfMonth,
                        lte: endOfMonth,
                    },
                },
                _count: { id: true },
                _sum: { calculatedIncome: true },
            }),
            this.prisma.shipperWallet.findUnique({
                where: { userId },
            }),
        ]);

        if (!user) {
            throw new NotFoundException('Người dùng không tồn tại');
        }

        return {
            user,
            period: { start: startOfMonth, end: endOfMonth },
            deliveryStats: deliveryStats.reduce((acc, stat) => {
                acc[stat.qualityColor || 'UNKNOWN'] = {
                    count: stat._count.id,
                    income: stat._sum.calculatedIncome || 0,
                };
                return acc;
            }, {} as Record<string, { count: number; income: unknown }>),
            wallet: walletStats,
        };
    }

    /**
     * Lấy thống kê Bưu tá theo ngày/tháng cho mobile dashboard
     */
    async getShipperDailyStats(userId: string) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);

        const [todayDeliveries, todayDelivered, todayFailed, todayPending, monthDeliveries, monthDelivered] = await Promise.all([
            this.prisma.delivery.count({
                where: { assignedUserId: userId, createdAt: { gte: today, lt: tomorrow } },
            }),
            this.prisma.delivery.count({
                where: { assignedUserId: userId, status: 'DELIVERED', createdAt: { gte: today, lt: tomorrow } },
            }),
            this.prisma.delivery.count({
                where: { assignedUserId: userId, status: 'FAILED', createdAt: { gte: today, lt: tomorrow } },
            }),
            this.prisma.delivery.count({
                where: { assignedUserId: userId, status: 'PENDING', createdAt: { gte: today, lt: tomorrow } },
            }),
            this.prisma.delivery.count({
                where: { assignedUserId: userId, createdAt: { gte: startOfMonth, lte: endOfMonth } },
            }),
            this.prisma.delivery.count({
                where: { assignedUserId: userId, status: 'DELIVERED', createdAt: { gte: startOfMonth, lte: endOfMonth } },
            }),
        ]);

        return {
            todayDeliveries,
            todayDelivered,
            todayFailed,
            todayPending,
            monthDeliveries,
            successRate: monthDeliveries > 0 ? Math.round((monthDelivered / monthDeliveries) * 100) : 0,
        };
    }

    /**
     * Lấy thông tin ví Bưu tá
     */
    async getWallet(userId: string) {
        const wallet = await this.prisma.shipperWallet.findUnique({
            where: { userId },
        });

        if (!wallet) {
            return { currentBalance: 0, totalEarnedMonth: 0, pendingAmount: 0 };
        }

        // Calculate pending amount from unconfirmed KPIs
        const pendingIncome = await this.prisma.dailyKpiConfirmation.aggregate({
            where: { userId, isConfirmed: false },
            _sum: { calculatedIncome: true },
        });

        return {
            currentBalance: wallet.currentBalance,
            totalEarnedMonth: wallet.totalEarnedMonth,
            pendingAmount: pendingIncome._sum.calculatedIncome || 0,
        };
    }

    /**
     * Lấy lịch sử giao dịch
     */
    async getTransactions(userId: string, limit: number = 20) {
        const transactions = await this.prisma.incomeTransaction.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
            take: limit,
        });

        return { items: transactions };
    }
}

