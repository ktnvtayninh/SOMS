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
exports.ReportsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let ReportsService = class ReportsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getDashboardStats(orgId) {
        const deliveryWhere = orgId ? { bcpId: orgId } : {};
        const userWhere = orgId ? { orgId } : {};
        const [totalDeliveries, deliveredCount, failedCount, pendingCount, inTransitCount, totalUsers, activeShippers, totalZones, openTickets,] = await Promise.all([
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
    async getDeliveryReport(filters) {
        const where = {};
        if (filters.orgId)
            where.bcpId = filters.orgId;
        if (filters.startDate || filters.endDate) {
            where.createdAt = {};
            if (filters.startDate)
                where.createdAt.gte = filters.startDate;
            if (filters.endDate)
                where.createdAt.lte = filters.endDate;
        }
        const deliveries = await this.prisma.delivery.groupBy({
            by: ['status'],
            where,
            _count: { id: true },
        });
        const statusMap = {};
        for (const d of deliveries) {
            statusMap[d.status] = d._count.id;
        }
        const dailyData = await this.prisma.$queryRaw `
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
    async getShipperReport(filters) {
        const where = { role: 'BUU_TA', isActive: true };
        if (filters?.orgId)
            where.orgId = filters.orgId;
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
        const shipperStats = await Promise.all(shippers.map(async (shipper) => {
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
        }));
        return shipperStats;
    }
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
};
exports.ReportsService = ReportsService;
exports.ReportsService = ReportsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ReportsService);
//# sourceMappingURL=reports.service.js.map