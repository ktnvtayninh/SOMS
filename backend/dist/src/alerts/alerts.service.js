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
exports.AlertsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let AlertsService = class AlertsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll(filters) {
        const page = filters?.page || 1;
        const limit = filters?.limit || 20;
        const skip = (page - 1) * limit;
        const where = {};
        if (filters?.orgId)
            where.orgId = filters.orgId;
        if (filters?.isRead !== undefined)
            where.isRead = filters.isRead;
        if (filters?.isResolved !== undefined)
            where.isResolved = filters.isResolved;
        if (filters?.severity)
            where.severity = filters.severity;
        const [items, total] = await Promise.all([
            this.prisma.alert.findMany({
                where,
                include: {
                    organization: { select: { id: true, name: true } },
                },
                orderBy: [{ createdAt: 'desc' }],
                skip,
                take: limit,
            }),
            this.prisma.alert.count({ where }),
        ]);
        return {
            items,
            pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
        };
    }
    async create(data) {
        return this.prisma.alert.create({
            data: {
                alertType: data.alertType,
                severity: data.severity || 'WARNING',
                title: data.title,
                message: data.message,
                orgId: data.orgId,
                relatedUserId: data.relatedUserId,
            },
        });
    }
    async markAsRead(id) {
        return this.prisma.alert.update({
            where: { id },
            data: { isRead: true },
        });
    }
    async markAllAsRead(orgId) {
        return this.prisma.alert.updateMany({
            where: { isRead: false, ...(orgId ? { orgId } : {}) },
            data: { isRead: true },
        });
    }
    async resolve(id, resolvedById) {
        return this.prisma.alert.update({
            where: { id },
            data: {
                isResolved: true,
                resolvedById,
                resolvedAt: new Date(),
            },
        });
    }
    async getUnreadCount(orgId) {
        const count = await this.prisma.alert.count({
            where: { isRead: false, ...(orgId ? { orgId } : {}) },
        });
        return { unreadCount: count };
    }
};
exports.AlertsService = AlertsService;
exports.AlertsService = AlertsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AlertsService);
//# sourceMappingURL=alerts.service.js.map