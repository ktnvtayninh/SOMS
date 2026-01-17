import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UserRole, PermissionAction } from '@prisma/client';

@Injectable()
export class PermissionsService {
    constructor(private prisma: PrismaService) { }

    /**
     * Lấy tất cả permissions
     */
    async getAllPermissions() {
        return this.prisma.permission.findMany({
            where: { isActive: true },
            orderBy: [{ resource: 'asc' }, { action: 'asc' }],
        });
    }

    /**
     * Lấy permissions của một role
     */
    async getRolePermissions(role: UserRole) {
        // ADMIN có full quyền - trả về tất cả permissions
        if (role === 'ADMIN') {
            const allPerms = await this.getAllPermissions();
            return allPerms.map((p) => ({
                ...p,
                granted: true,
            }));
        }

        const permissions = await this.prisma.permission.findMany({
            where: { isActive: true },
            include: {
                rolePermissions: {
                    where: { role },
                },
            },
            orderBy: [{ resource: 'asc' }, { action: 'asc' }],
        });

        return permissions.map((p) => ({
            id: p.id,
            resource: p.resource,
            action: p.action,
            description: p.description,
            granted: p.rolePermissions.length > 0,
        }));
    }

    /**
     * Lấy permissions theo resource cho role
     */
    async getRolePermissionsByResource(role: UserRole) {
        const permissions = await this.getRolePermissions(role);

        // Group by resource
        const grouped: Record<string, { resource: string; permissions: { action: PermissionAction; granted: boolean }[] }> = {};

        for (const perm of permissions) {
            if (!grouped[perm.resource]) {
                grouped[perm.resource] = {
                    resource: perm.resource,
                    permissions: [],
                };
            }
            grouped[perm.resource].permissions.push({
                action: perm.action,
                granted: perm.granted,
            });
        }

        return Object.values(grouped);
    }

    /**
     * Cập nhật permissions cho role
     */
    async updateRolePermissions(role: UserRole, permissionIds: string[]) {
        // Không cho phép thay đổi permission của ADMIN
        if (role === 'ADMIN') {
            throw new Error('Không thể thay đổi quyền của Admin');
        }

        // Xóa tất cả permissions hiện tại của role
        await this.prisma.rolePermission.deleteMany({
            where: { role },
        });

        // Thêm permissions mới
        if (permissionIds.length > 0) {
            await this.prisma.rolePermission.createMany({
                data: permissionIds.map((permissionId) => ({
                    role,
                    permissionId,
                })),
            });
        }

        return this.getRolePermissions(role);
    }

    /**
     * Toggle một permission cho role
     */
    async toggleRolePermission(role: UserRole, permissionId: string, granted: boolean) {
        if (role === 'ADMIN') {
            throw new Error('Không thể thay đổi quyền của Admin');
        }

        if (granted) {
            // Thêm permission
            await this.prisma.rolePermission.upsert({
                where: {
                    role_permissionId: { role, permissionId },
                },
                create: { role, permissionId },
                update: {},
            });
        } else {
            // Xóa permission
            await this.prisma.rolePermission.deleteMany({
                where: { role, permissionId },
            });
        }

        return { success: true };
    }

    /**
     * Kiểm tra user có permission không
     */
    async hasPermission(userId: string, resource: string, action: PermissionAction): Promise<boolean> {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: { role: true },
        });

        if (!user) return false;

        // ADMIN có toàn quyền
        if (user.role === 'ADMIN') return true;

        const permission = await this.prisma.permission.findFirst({
            where: { resource, action, isActive: true },
            include: {
                rolePermissions: {
                    where: { role: user.role },
                },
            },
        });

        if (!permission) return false;

        // Nếu có MANAGE trên resource thì có full quyền trên resource đó
        if (action !== 'MANAGE') {
            const managePermission = await this.prisma.permission.findFirst({
                where: { resource, action: 'MANAGE', isActive: true },
                include: {
                    rolePermissions: {
                        where: { role: user.role },
                    },
                },
            });
            if (managePermission && managePermission.rolePermissions.length > 0) {
                return true;
            }
        }

        return permission.rolePermissions.length > 0;
    }

    /**
     * Lấy danh sách tất cả roles
     */
    getAllRoles(): { role: UserRole; label: string; description: string }[] {
        return [
            { role: 'ADMIN', label: 'Admin', description: 'Quản trị hệ thống - Toàn quyền' },
            { role: 'LANH_DAO_TTVH', label: 'Lãnh đạo TTVH', description: 'Lãnh đạo Trung tâm Vận hành' },
            { role: 'CHUYEN_VIEN_TTVH', label: 'Chuyên viên TTVH', description: 'Chuyên viên Trung tâm Vận hành' },
            { role: 'TRUONG_BCVH', label: 'Trưởng BCVH', description: 'Trưởng Bưu cục Vận hành' },
            { role: 'PHO_BCVH', label: 'Phó BCVH', description: 'Phó Bưu cục Vận hành' },
            { role: 'NVNV_BCP', label: 'Nhân viên BCP', description: 'Nhân viên nghiệp vụ Bưu cục Phát' },
            { role: 'BUU_TA', label: 'Bưu tá', description: 'Nhân viên giao hàng' },
        ];
    }

    /**
     * Lấy danh sách tất cả resources
     */
    async getAllResources(): Promise<string[]> {
        const resources = await this.prisma.permission.findMany({
            where: { isActive: true },
            select: { resource: true },
            distinct: ['resource'],
            orderBy: { resource: 'asc' },
        });
        return resources.map((r) => r.resource);
    }
}
