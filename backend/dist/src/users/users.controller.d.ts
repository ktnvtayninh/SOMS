import { UsersService } from './users.service';
import { UserRole } from '@prisma/client';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
export declare class UsersController {
    private usersService;
    constructor(usersService: UsersService);
    create(dto: CreateUserDto): Promise<{
        id: string;
        employeeCode: string;
        fullName: string;
        phone: string | null;
        email: string | null;
        role: import(".prisma/client").$Enums.UserRole;
        isActive: boolean;
        jobTitle: string | null;
        organization: {
            id: string;
            name: string;
        };
    }>;
    findAll(orgId?: string, role?: UserRole, isActive?: boolean): Promise<{
        id: string;
        employeeCode: string;
        fullName: string;
        phone: string | null;
        email: string | null;
        role: import(".prisma/client").$Enums.UserRole;
        isActive: boolean;
        lastLoginAt: Date | null;
        createdAt: Date;
        jobTitle: string | null;
        organization: {
            id: string;
            code: string;
            name: string;
            orgType: import(".prisma/client").$Enums.OrgType;
        };
    }[]>;
    findShippers(orgId?: string): Promise<{
        id: string;
        employeeCode: string;
        fullName: string;
        phone: string | null;
        jobTitle: string | null;
        organization: {
            id: string;
            name: string;
        };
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
            userId: string;
            currentBalance: import("@prisma/client/runtime/library").Decimal;
            pendingBalance: import("@prisma/client/runtime/library").Decimal;
            totalEarnedMonth: import("@prisma/client/runtime/library").Decimal;
            lastUpdated: Date;
        } | null;
    }>;
    findOne(id: string): Promise<{
        organization: {
            id: string;
            phone: string | null;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
            code: string;
            name: string;
            orgType: import(".prisma/client").$Enums.OrgType;
            parentId: string | null;
            address: string | null;
            latitude: import("@prisma/client/runtime/library").Decimal | null;
            longitude: import("@prisma/client/runtime/library").Decimal | null;
        };
        assignedZones: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            isCurrent: boolean;
            zoneCode: string;
            zoneName: string;
            zoneType: import(".prisma/client").$Enums.ZoneType;
            polygonGeoJson: string;
            bcpId: string | null;
            assignedUserId: string | null;
            complexityFactor: import("@prisma/client/runtime/library").Decimal;
            complexityStatus: import(".prisma/client").$Enums.ComplexityStatus;
            complexityApprovedById: string | null;
            complexityApprovedAt: Date | null;
            versionNumber: number;
            validFrom: Date;
            validTo: Date | null;
            createdById: string | null;
        }[];
        wallet: {
            id: string;
            userId: string;
            currentBalance: import("@prisma/client/runtime/library").Decimal;
            pendingBalance: import("@prisma/client/runtime/library").Decimal;
            totalEarnedMonth: import("@prisma/client/runtime/library").Decimal;
            lastUpdated: Date;
        } | null;
        id: string;
        employeeCode: string;
        fullName: string;
        phone: string | null;
        email: string | null;
        role: import(".prisma/client").$Enums.UserRole;
        isActive: boolean;
        avatarUrl: string | null;
        lastLoginAt: Date | null;
        createdAt: Date;
        updatedAt: Date;
        jobTitle: string | null;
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
            userId: string;
            currentBalance: import("@prisma/client/runtime/library").Decimal;
            pendingBalance: import("@prisma/client/runtime/library").Decimal;
            totalEarnedMonth: import("@prisma/client/runtime/library").Decimal;
            lastUpdated: Date;
        } | null;
    }>;
    update(id: string, dto: UpdateUserDto): Promise<{
        id: string;
        employeeCode: string;
        fullName: string;
        phone: string | null;
        email: string | null;
        role: import(".prisma/client").$Enums.UserRole;
        isActive: boolean;
        jobTitle: string | null;
        organization: {
            id: string;
            name: string;
        };
    }>;
    deactivate(id: string): Promise<{
        id: string;
        employeeCode: string;
        fullName: string;
        phone: string | null;
        email: string | null;
        passwordHash: string | null;
        role: import(".prisma/client").$Enums.UserRole;
        isActive: boolean;
        avatarUrl: string | null;
        lastLoginAt: Date | null;
        createdAt: Date;
        updatedAt: Date;
        jobTitle: string | null;
        orgId: string;
    }>;
    activate(id: string): Promise<{
        id: string;
        employeeCode: string;
        fullName: string;
        phone: string | null;
        email: string | null;
        passwordHash: string | null;
        role: import(".prisma/client").$Enums.UserRole;
        isActive: boolean;
        avatarUrl: string | null;
        lastLoginAt: Date | null;
        createdAt: Date;
        updatedAt: Date;
        jobTitle: string | null;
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
            createdAt: Date;
            userId: string;
            complexityFactor: import("@prisma/client/runtime/library").Decimal | null;
            unitPrice: import("@prisma/client/runtime/library").Decimal | null;
            qualityMultiplier: import("@prisma/client/runtime/library").Decimal | null;
            isConfirmed: boolean;
            deliveryId: string | null;
            transactionType: string;
            amount: import("@prisma/client/runtime/library").Decimal;
            description: string | null;
            confirmedAt: Date | null;
            isDisputed: boolean;
            disputeReason: string | null;
            disputeResolvedAt: Date | null;
        }[];
    }>;
    getJobTitles(): Promise<string[]>;
}
