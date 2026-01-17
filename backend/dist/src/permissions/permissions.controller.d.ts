import { PermissionsService } from './permissions.service';
import { UserRole } from '@prisma/client';
export declare class PermissionsController {
    private permissionsService;
    constructor(permissionsService: PermissionsService);
    getAllPermissions(): Promise<{
        id: string;
        resource: string;
        action: import(".prisma/client").$Enums.PermissionAction;
        description: string | null;
        isActive: boolean;
        createdAt: Date;
    }[]>;
    getAllRoles(): {
        role: UserRole;
        label: string;
        description: string;
    }[];
    getAllResources(): Promise<string[]>;
    getRolePermissions(role: UserRole): Promise<{
        id: string;
        resource: string;
        action: import(".prisma/client").$Enums.PermissionAction;
        description: string | null;
        granted: boolean;
    }[]>;
    getRolePermissionsGrouped(role: UserRole): Promise<{
        resource: string;
        permissions: {
            action: import(".prisma/client").PermissionAction;
            granted: boolean;
        }[];
    }[]>;
    updateRolePermissions(role: UserRole, body: {
        permissionIds: string[];
    }): Promise<{
        id: string;
        resource: string;
        action: import(".prisma/client").$Enums.PermissionAction;
        description: string | null;
        granted: boolean;
    }[]>;
    toggleRolePermission(role: UserRole, body: {
        permissionId: string;
        granted: boolean;
    }): Promise<{
        success: boolean;
    }>;
}
