import { UsersService } from './users.service';
import { UserRole } from '@prisma/client';
export declare class UsersController {
    private usersService;
    constructor(usersService: UsersService);
    findAll(orgId?: string, role?: UserRole, isActive?: boolean): Promise<{
        id: string;
        isActive: boolean;
        createdAt: Date;
        phone: string | null;
        organization: {
            id: string;
            name: string;
            code: string;
            orgType: import(".prisma/client").$Enums.OrgType;
        };
        employeeCode: string;
        fullName: string;
        email: string | null;
        role: import(".prisma/client").$Enums.UserRole;
        lastLoginAt: Date | null;
    }[]>;
    findShippers(orgId?: string): Promise<{
        id: string;
        phone: string | null;
        organization: {
            id: string;
            name: string;
        };
        employeeCode: string;
        fullName: string;
        assignedZones: {
            id: string;
            zoneName: string;
            zoneType: import(".prisma/client").$Enums.ZoneType;
        }[];
        wallet: {
            currentBalance: import("@prisma/client/runtime/library").Decimal;
            totalEarnedMonth: import("@prisma/client/runtime/library").Decimal;
        } | null;
    }[]>;
    getMyStats(userId: string): Promise<{
        user: {
            id: string;
            employeeCode: string;
            fullName: string;
        };
        period: {
            start: Date;
            end: Date;
        };
        deliveryStats: Record<string, {
            count: number;
            income: unknown;
        }>;
        wallet: {
            id: string;
            currentBalance: import("@prisma/client/runtime/library").Decimal;
            pendingBalance: import("@prisma/client/runtime/library").Decimal;
            totalEarnedMonth: import("@prisma/client/runtime/library").Decimal;
            lastUpdated: Date;
            userId: string;
        } | null;
    }>;
    findOne(id: string): Promise<{
        organization: {
            id: string;
            isActive: boolean;
            createdAt: Date;
            name: string;
            code: string;
            updatedAt: Date;
            orgType: import(".prisma/client").$Enums.OrgType;
            address: string | null;
            phone: string | null;
            latitude: import("@prisma/client/runtime/library").Decimal | null;
            longitude: import("@prisma/client/runtime/library").Decimal | null;
            parentId: string | null;
        };
        assignedZones: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            zoneCode: string;
            zoneName: string;
            zoneType: import(".prisma/client").$Enums.ZoneType;
            polygonGeoJson: string;
            complexityFactor: import("@prisma/client/runtime/library").Decimal;
            complexityStatus: import(".prisma/client").$Enums.ComplexityStatus;
            complexityApprovedAt: Date | null;
            versionNumber: number;
            validFrom: Date;
            validTo: Date | null;
            isCurrent: boolean;
            bcpId: string | null;
            assignedUserId: string | null;
            complexityApprovedById: string | null;
            createdById: string | null;
        }[];
        wallet: {
            id: string;
            currentBalance: import("@prisma/client/runtime/library").Decimal;
            pendingBalance: import("@prisma/client/runtime/library").Decimal;
            totalEarnedMonth: import("@prisma/client/runtime/library").Decimal;
            lastUpdated: Date;
            userId: string;
        } | null;
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        phone: string | null;
        employeeCode: string;
        fullName: string;
        email: string | null;
        role: import(".prisma/client").$Enums.UserRole;
        avatarUrl: string | null;
        lastLoginAt: Date | null;
        orgId: string;
    }>;
    getShipperStats(id: string): Promise<{
        user: {
            id: string;
            employeeCode: string;
            fullName: string;
        };
        period: {
            start: Date;
            end: Date;
        };
        deliveryStats: Record<string, {
            count: number;
            income: unknown;
        }>;
        wallet: {
            id: string;
            currentBalance: import("@prisma/client/runtime/library").Decimal;
            pendingBalance: import("@prisma/client/runtime/library").Decimal;
            totalEarnedMonth: import("@prisma/client/runtime/library").Decimal;
            lastUpdated: Date;
            userId: string;
        } | null;
    }>;
    update(id: string, data: {
        fullName?: string;
        phone?: string;
        email?: string;
        isActive?: boolean;
        orgId?: string;
        role?: UserRole;
    }): Promise<{
        id: string;
        isActive: boolean;
        phone: string | null;
        organization: {
            id: string;
            name: string;
        };
        employeeCode: string;
        fullName: string;
        email: string | null;
        role: import(".prisma/client").$Enums.UserRole;
    }>;
    deactivate(id: string): Promise<{
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        phone: string | null;
        employeeCode: string;
        fullName: string;
        email: string | null;
        passwordHash: string | null;
        role: import(".prisma/client").$Enums.UserRole;
        avatarUrl: string | null;
        lastLoginAt: Date | null;
        orgId: string;
    }>;
    activate(id: string): Promise<{
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        phone: string | null;
        employeeCode: string;
        fullName: string;
        email: string | null;
        passwordHash: string | null;
        role: import(".prisma/client").$Enums.UserRole;
        avatarUrl: string | null;
        lastLoginAt: Date | null;
        orgId: string;
    }>;
    getShipperDailyStats(id: string): Promise<{
        todayDeliveries: number;
        todayDelivered: number;
        todayFailed: number;
        todayPending: number;
        monthDeliveries: number;
        successRate: number;
    }>;
    getWallet(id: string): Promise<{
        currentBalance: number;
        totalEarnedMonth: number;
        pendingAmount: number;
    } | {
        currentBalance: import("@prisma/client/runtime/library").Decimal;
        totalEarnedMonth: import("@prisma/client/runtime/library").Decimal;
        pendingAmount: number | import("@prisma/client/runtime/library").Decimal;
    }>;
    getTransactions(id: string, limit?: string): Promise<{
        items: {
            id: string;
            description: string | null;
            createdAt: Date;
            complexityFactor: import("@prisma/client/runtime/library").Decimal | null;
            unitPrice: import("@prisma/client/runtime/library").Decimal | null;
            qualityMultiplier: import("@prisma/client/runtime/library").Decimal | null;
            userId: string;
            deliveryId: string | null;
            isConfirmed: boolean;
            transactionType: string;
            amount: import("@prisma/client/runtime/library").Decimal;
            confirmedAt: Date | null;
            isDisputed: boolean;
            disputeReason: string | null;
            disputeResolvedAt: Date | null;
        }[];
    }>;
}
