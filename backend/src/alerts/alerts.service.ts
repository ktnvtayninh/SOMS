import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AlertsService {
    constructor(private prisma: PrismaService) { }

    async findAll(filters?: {
        orgId?: string;
        isRead?: boolean;
        isResolved?: boolean;
        severity?: string;
        page?: number;
        limit?: number;
    }) {
        const page = filters?.page || 1;
        const limit = filters?.limit || 20;
        const skip = (page - 1) * limit;

        const where: any = {};
        if (filters?.orgId) where.orgId = filters.orgId;
        if (filters?.isRead !== undefined) where.isRead = filters.isRead;
        if (filters?.isResolved !== undefined) where.isResolved = filters.isResolved;
        if (filters?.severity) where.severity = filters.severity;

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

    async create(data: {
        alertType: string;
        severity?: string;
        title: string;
        message?: string;
        orgId?: string;
        relatedUserId?: string;
    }) {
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

    async markAsRead(id: string) {
        return this.prisma.alert.update({
            where: { id },
            data: { isRead: true },
        });
    }

    async markAllAsRead(orgId?: string) {
        return this.prisma.alert.updateMany({
            where: { isRead: false, ...(orgId ? { orgId } : {}) },
            data: { isRead: true },
        });
    }

    async resolve(id: string, resolvedById: string) {
        return this.prisma.alert.update({
            where: { id },
            data: {
                isResolved: true,
                resolvedById,
                resolvedAt: new Date(),
            },
        });
    }

    async getUnreadCount(orgId?: string) {
        const count = await this.prisma.alert.count({
            where: { isRead: false, ...(orgId ? { orgId } : {}) },
        });
        return { unreadCount: count };
    }
}
