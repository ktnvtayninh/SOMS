"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PermissionsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let PermissionsService = class PermissionsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getAllPermissions() {
        return this.prisma.permission.findMany({
            where: { isActive: true },
            orderBy: [{ resource: 'asc' }, { action: 'asc' }],
        });
    }
    async getRolePermissions(role) {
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
    async getRolePermissionsByResource(role) {
        const permissions = await this.getRolePermissions(role);
        const grouped = {};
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
    async updateRolePermissions(role, permissionIds) {
        if (role === 'ADMIN') {
            throw new Error('Không thể thay đổi quyền của Admin');
        }
        await this.prisma.rolePermission.deleteMany({
            where: { role },
        });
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
    async toggleRolePermission(role, permissionId, granted) {
        if (role === 'ADMIN') {
            throw new Error('Không thể thay đổi quyền của Admin');
        }
        if (granted) {
            await this.prisma.rolePermission.upsert({
                where: {
                    role_permissionId: { role, permissionId },
                },
                create: { role, permissionId },
                update: {},
            });
        }
        else {
            await this.prisma.rolePermission.deleteMany({
                where: { role, permissionId },
            });
        }
        return { success: true };
    }
    async hasPermission(userId, resource, action) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: { role: true },
        });
        if (!user)
            return false;
        if (user.role === 'ADMIN')
            return true;
        const permission = await this.prisma.permission.findFirst({
            where: { resource, action, isActive: true },
            include: {
                rolePermissions: {
                    where: { role: user.role },
                },
            },
        });
        if (!permission)
            return false;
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
    getAllRoles() {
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
    async getAllResources() {
        const resources = await this.prisma.permission.findMany({
            where: { isActive: true },
            select: { resource: true },
            distinct: ['resource'],
            orderBy: { resource: 'asc' },
        });
        return resources.map((r) => r.resource);
    }
};
exports.PermissionsService = PermissionsService;
exports.PermissionsService = PermissionsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PermissionsService);
//# sourceMappingURL=permissions.service.js.map