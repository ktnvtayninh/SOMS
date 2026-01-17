import { PrismaService } from '../prisma/prisma.service';
export declare class ReportsService {
    private prisma;
    constructor(prisma: PrismaService);
    getDashboardStats(orgId?: string): Promise<{
        deliveries: {
            total: number;
            delivered: number;
            failed: number;
            pending: number;
            inTransit: number;
            successRate: number;
        };
        users: {
            total: number;
            activeShippers: number;
        };
        zones: {
            total: number;
        };
        tickets: {
            open: number;
        };
    }>;
    getDeliveryReport(filters: {
        startDate?: Date;
        endDate?: Date;
        orgId?: string;
        groupBy?: 'day' | 'week' | 'month';
    }): Promise<{
        byStatus: Record<string, number>;
        dailyVolume: {
            date: Date;
            count: number;
        }[];
    }>;
    getShipperReport(filters?: {
        orgId?: string;
        limit?: number;
    }): Promise<{
        stats: {
            total: number;
            delivered: number;
            failed: number;
            successRate: number;
        };
        id: string;
        organization: {
            name: string;
        };
        employeeCode: string;
        fullName: string;
        wallet: {
            currentBalance: import("@prisma/client/runtime/library").Decimal;
            totalEarnedMonth: import("@prisma/client/runtime/library").Decimal;
        } | null;
        _count: {
            deliveries: number;
        };
    }[]>;
    getOrganizationReport(): Promise<{
        id: string;
        name: string;
        code: string;
        orgType: import(".prisma/client").$Enums.OrgType;
        _count: {
            users: number;
            deliveries: number;
            zones: number;
        };
    }[]>;
}
