import { PrismaService } from '../prisma/prisma.service';
export declare class AlertsService {
    private prisma;
    constructor(prisma: PrismaService);
    findAll(filters?: {
        orgId?: string;
        isRead?: boolean;
        isResolved?: boolean;
        severity?: string;
        page?: number;
        limit?: number;
    }): Promise<{
        items: ({
            organization: {
                id: string;
                name: string;
            } | null;
        } & {
            id: string;
            createdAt: Date;
            orgId: string | null;
            title: string;
            resolvedAt: Date | null;
            relatedUserId: string | null;
            message: string | null;
            isRead: boolean;
            isResolved: boolean;
            severity: string;
            alertType: string;
            resolvedById: string | null;
        })[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    create(data: {
        alertType: string;
        severity?: string;
        title: string;
        message?: string;
        orgId?: string;
        relatedUserId?: string;
    }): Promise<{
        id: string;
        createdAt: Date;
        orgId: string | null;
        title: string;
        resolvedAt: Date | null;
        relatedUserId: string | null;
        message: string | null;
        isRead: boolean;
        isResolved: boolean;
        severity: string;
        alertType: string;
        resolvedById: string | null;
    }>;
    markAsRead(id: string): Promise<{
        id: string;
        createdAt: Date;
        orgId: string | null;
        title: string;
        resolvedAt: Date | null;
        relatedUserId: string | null;
        message: string | null;
        isRead: boolean;
        isResolved: boolean;
        severity: string;
        alertType: string;
        resolvedById: string | null;
    }>;
    markAllAsRead(orgId?: string): Promise<import(".prisma/client").Prisma.BatchPayload>;
    resolve(id: string, resolvedById: string): Promise<{
        id: string;
        createdAt: Date;
        orgId: string | null;
        title: string;
        resolvedAt: Date | null;
        relatedUserId: string | null;
        message: string | null;
        isRead: boolean;
        isResolved: boolean;
        severity: string;
        alertType: string;
        resolvedById: string | null;
    }>;
    getUnreadCount(orgId?: string): Promise<{
        unreadCount: number;
    }>;
}
