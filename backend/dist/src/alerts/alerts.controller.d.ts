import { AlertsService } from './alerts.service';
export declare class AlertsController {
    private alertsService;
    constructor(alertsService: AlertsService);
    findAll(orgId?: string, isRead?: string, isResolved?: string, severity?: string, page?: string, limit?: string): Promise<{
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
    getUnreadCount(orgId?: string): Promise<{
        unreadCount: number;
    }>;
    create(body: {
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
    resolve(id: string, req: any): Promise<{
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
}
