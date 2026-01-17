import { PrismaService } from '../prisma/prisma.service';
import { UserRole, PermissionAction } from '@prisma/client';
export declare class PermissionsService {
    private prisma;
    constructor(prisma: PrismaService);
    getAllPermissions(): Promise<{
        id: string;
        resource: string;
        action: import(".prisma/client").$Enums.PermissionAction;
        description: string | null;
        isActive: boolean;
        createdAt: Date;
    }[]>;
    getRolePermissions(role: UserRole): Promise<{
        id: string;
        resource: string;
        action: import(".prisma/client").$Enums.PermissionAction;
        description: string | null;
        granted: boolean;
    }[]>;
    getRolePermissionsByResource(role: UserRole): Promise<{
        resource: string;
        permissions: {
            action: PermissionAction;
            granted: boolean;
        }[];
    }[]>;
    updateRolePermissions(role: UserRole, permissionIds: string[]): Promise<{
        id: string;
        resource: string;
        action: import(".prisma/client").$Enums.PermissionAction;
        description: string | null;
        granted: boolean;
    }[]>;
    toggleRolePermission(role: UserRole, permissionId: string, granted: boolean): Promise<{
        success: boolean;
    }>;
    hasPermission(userId: string, resource: string, action: PermissionAction): Promise<boolean>;
    getAllRoles(): {
        role: UserRole;
        label: string;
        description: string;
    }[];
    getAllResources(): Promise<string[]>;
}
