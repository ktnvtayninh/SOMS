import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReportsService {
    constructor(private prisma: PrismaService) { }

    /**
     * Dashboard Overview Statistics
     */
    async getDashboardStats(orgId?: string) {
        const deliveryWhere: any = orgId ? { bcpId: orgId } : {};
        const userWhere: any = orgId ? { orgId } : {};

        const [
            totalDeliveries,
            deliveredCount,
            failedCount,
            pendingCount,
            inTransitCount,
            totalUsers,
            activeShippers,
            totalZones,
            openTickets,
        ] = await Promise.all([
            this.prisma.delivery.count({ where: deliveryWhere }),
            this.prisma.delivery.count({ where: { ...deliveryWhere, status: 'DELIVERED' } }),
            this.prisma.delivery.count({ where: { ...deliveryWhere, status: 'FAILED' } }),
            this.prisma.delivery.count({ where: { ...deliveryWhere, status: 'PENDING' } }),
            this.prisma.delivery.count({ where: { ...deliveryWhere, status: 'IN_TRANSIT' } }),
            this.prisma.user.count({ where: userWhere }),
            this.prisma.user.count({ where: { ...userWhere, role: 'BUU_TA', isActive: true } }),
            this.prisma.gisZone.count({ where: { isCurrent: true } }),
            this.prisma.ticket.count({ where: { status: 'OPEN' } }),
        ]);

        const successRate = totalDeliveries > 0
            ? Math.round((deliveredCount / totalDeliveries) * 100)
            : 0;

        return {
            deliveries: {
                total: totalDeliveries,
                delivered: deliveredCount,
                failed: failedCount,
                pending: pendingCount,
                inTransit: inTransitCount,
                successRate,
            },
            users: {
                total: totalUsers,
                activeShippers,
            },
            zones: {
                total: totalZones,
            },
            tickets: {
                open: openTickets,
            },
        };
    }

    /**
     * Delivery Report by Date Range
     */
    async getDeliveryReport(filters: {
        startDate?: Date;
        endDate?: Date;
        orgId?: string;
        groupBy?: 'day' | 'week' | 'month';
    }) {
        const where: any = {};

        if (filters.orgId) where.bcpId = filters.orgId;
        if (filters.startDate || filters.endDate) {
            where.createdAt = {};
            if (filters.startDate) where.createdAt.gte = filters.startDate;
            if (filters.endDate) where.createdAt.lte = filters.endDate;
        }

        const deliveries = await this.prisma.delivery.groupBy({
            by: ['status'],
            where,
            _count: { id: true },
        });

        const statusMap: Record<string, number> = {};
        for (const d of deliveries) {
            statusMap[d.status] = d._count.id;
        }

        // Get daily volumes for chart
        const dailyData = await this.prisma.$queryRaw<{ date: Date; count: bigint }[]>`
            SELECT DATE(created_at) as date, COUNT(*) as count
            FROM deliveries
            ${filters.startDate ? `WHERE created_at >= ${filters.startDate}` : ''}
            ${filters.endDate ? `AND created_at <= ${filters.endDate}` : ''}
            GROUP BY DATE(created_at)
            ORDER BY date DESC
            LIMIT 30
        `.catch(() => []);

        return {
            byStatus: statusMap,
            dailyVolume: dailyData.map(d => ({
                date: d.date,
                count: Number(d.count),
            })),
        };
    }

    /**
     * Shipper Performance Report
     */
    async getShipperReport(filters?: { orgId?: string; limit?: number }) {
        const where: any = { role: 'BUU_TA', isActive: true };
        if (filters?.orgId) where.orgId = filters.orgId;

        const shippers = await this.prisma.user.findMany({
            where,
            select: {
                id: true,
                fullName: true,
                employeeCode: true,
                organization: { select: { name: true } },
                wallet: { select: { currentBalance: true, totalEarnedMonth: true } },
                _count: {
                    select: {
                        deliveries: true,
                    },
                },
            },
            take: filters?.limit || 20,
            orderBy: { deliveries: { _count: 'desc' } },
        });

        // Get delivery stats per shipper
        const shipperStats = await Promise.all(
            shippers.map(async (shipper) => {
                const [delivered, failed] = await Promise.all([
                    this.prisma.delivery.count({
                        where: { assignedUserId: shipper.id, status: 'DELIVERED' },
                    }),
                    this.prisma.delivery.count({
                        where: { assignedUserId: shipper.id, status: 'FAILED' },
                    }),
                ]);

                return {
                    ...shipper,
                    stats: {
                        total: shipper._count.deliveries,
                        delivered,
                        failed,
                        successRate: shipper._count.deliveries > 0
                            ? Math.round((delivered / shipper._count.deliveries) * 100)
                            : 0,
                    },
                };
            })
        );

        return shipperStats;
    }

    /**
     * Organization Performance Report
     */
    async getOrganizationReport() {
        const organizations = await this.prisma.organization.findMany({
            where: { isActive: true },
            select: {
                id: true,
                code: true,
                name: true,
                orgType: true,
                _count: {
                    select: {
                        users: true,
                        deliveries: true,
                        zones: true,
                    },
                },
            },
            orderBy: { deliveries: { _count: 'desc' } },
        });

        return organizations;
    }
}
