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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PermissionsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const roles_guard_1 = require("../auth/guards/roles.guard");
const roles_decorator_1 = require("../auth/decorators/roles.decorator");
const permissions_service_1 = require("./permissions.service");
const client_1 = require("@prisma/client");
let PermissionsController = class PermissionsController {
    permissionsService;
    constructor(permissionsService) {
        this.permissionsService = permissionsService;
    }
    async getAllPermissions() {
        return this.permissionsService.getAllPermissions();
    }
    getAllRoles() {
        return this.permissionsService.getAllRoles();
    }
    async getAllResources() {
        return this.permissionsService.getAllResources();
    }
    async getRolePermissions(role) {
        return this.permissionsService.getRolePermissions(role);
    }
    async getRolePermissionsGrouped(role) {
        return this.permissionsService.getRolePermissionsByResource(role);
    }
    async updateRolePermissions(role, body) {
        if (role === 'ADMIN') {
            throw new common_1.ForbiddenException('Không thể thay đổi quyền của Admin');
        }
        return this.permissionsService.updateRolePermissions(role, body.permissionIds);
    }
    async toggleRolePermission(role, body) {
        if (role === 'ADMIN') {
            throw new common_1.ForbiddenException('Không thể thay đổi quyền của Admin');
        }
        return this.permissionsService.toggleRolePermission(role, body.permissionId, body.granted);
    }
};
exports.PermissionsController = PermissionsController;
__decorate([
    (0, common_1.Get)(),
    (0, roles_decorator_1.Roles)('ADMIN', 'LANH_DAO_TTVH'),
    (0, swagger_1.ApiOperation)({ summary: 'Lấy danh sách tất cả permissions' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], PermissionsController.prototype, "getAllPermissions", null);
__decorate([
    (0, common_1.Get)('roles'),
    (0, roles_decorator_1.Roles)('ADMIN', 'LANH_DAO_TTVH'),
    (0, swagger_1.ApiOperation)({ summary: 'Lấy danh sách tất cả roles' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], PermissionsController.prototype, "getAllRoles", null);
__decorate([
    (0, common_1.Get)('resources'),
    (0, roles_decorator_1.Roles)('ADMIN', 'LANH_DAO_TTVH'),
    (0, swagger_1.ApiOperation)({ summary: 'Lấy danh sách tất cả resources' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], PermissionsController.prototype, "getAllResources", null);
__decorate([
    (0, common_1.Get)('roles/:role'),
    (0, roles_decorator_1.Roles)('ADMIN', 'LANH_DAO_TTVH'),
    (0, swagger_1.ApiOperation)({ summary: 'Lấy permissions của một role' }),
    __param(0, (0, common_1.Param)('role')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], PermissionsController.prototype, "getRolePermissions", null);
__decorate([
    (0, common_1.Get)('roles/:role/grouped'),
    (0, roles_decorator_1.Roles)('ADMIN', 'LANH_DAO_TTVH'),
    (0, swagger_1.ApiOperation)({ summary: 'Lấy permissions của một role (grouped by resource)' }),
    __param(0, (0, common_1.Param)('role')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], PermissionsController.prototype, "getRolePermissionsGrouped", null);
__decorate([
    (0, common_1.Put)('roles/:role'),
    (0, roles_decorator_1.Roles)('ADMIN'),
    (0, swagger_1.ApiOperation)({ summary: 'Cập nhật permissions cho role (Admin only)' }),
    __param(0, (0, common_1.Param)('role')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], PermissionsController.prototype, "updateRolePermissions", null);
__decorate([
    (0, common_1.Put)('roles/:role/toggle'),
    (0, roles_decorator_1.Roles)('ADMIN'),
    (0, swagger_1.ApiOperation)({ summary: 'Toggle một permission cho role (Admin only)' }),
    __param(0, (0, common_1.Param)('role')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], PermissionsController.prototype, "toggleRolePermission", null);
exports.PermissionsController = PermissionsController = __decorate([
    (0, swagger_1.ApiTags)('Permissions'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('permissions'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [permissions_service_1.PermissionsService])
], PermissionsController);
//# sourceMappingURL=permissions.controller.js.map