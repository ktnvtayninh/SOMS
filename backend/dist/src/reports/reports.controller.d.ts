import { ReportsService } from './reports.service';
export declare class ReportsController {
    private reportsService;
    constructor(reportsService: ReportsService);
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
    getDeliveryReport(startDate?: string, endDate?: string, orgId?: string): Promise<{
        byStatus: Record<string, number>;
        dailyVolume: {
            date: Date;
            count: number;
        }[];
    }>;
    getShipperReport(orgId?: string, limit?: string): Promise<{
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
