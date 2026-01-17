import { OrganizationsService } from './organizations.service';
import { OrgType } from '@prisma/client';
export declare class OrganizationsController {
    private orgService;
    constructor(orgService: OrganizationsService);
    findAll(type?: OrgType): Promise<({
        parent: {
            id: string;
            name: string;
            code: string;
        } | null;
        _count: {
            users: number;
            children: number;
        };
    } & {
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
    })[]>;
    getHierarchy(): Promise<({
        children: ({
            children: {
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
            }[];
        } & {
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
        })[];
    } & {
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
    })[]>;
    findOne(id: string): Promise<{
        users: {
            id: string;
            isActive: boolean;
            employeeCode: string;
            fullName: string;
            role: import(".prisma/client").$Enums.UserRole;
        }[];
        parent: {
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
        } | null;
        children: {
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
        }[];
    } & {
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
    }>;
    getStats(id: string): Promise<{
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
        totalUsers: number;
        deliveryStats: Record<string, number>;
    }>;
    findBCPs(bcvhId: string): Promise<{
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
    }[]>;
    create(data: {
        code: string;
        name: string;
        orgType: OrgType;
        parentId?: string;
        address?: string;
        phone?: string;
        latitude?: number;
        longitude?: number;
    }): Promise<{
        parent: {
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
        } | null;
    } & {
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
    }>;
    update(id: string, data: {
        name?: string;
        address?: string;
        phone?: string;
        latitude?: number;
        longitude?: number;
        isActive?: boolean;
    }): Promise<{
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
    }>;
    delete(id: string): Promise<{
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
    }>;
}
