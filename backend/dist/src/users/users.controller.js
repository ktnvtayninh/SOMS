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
exports.UsersController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const users_service_1 = require("./users.service");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const roles_guard_1 = require("../auth/guards/roles.guard");
const roles_decorator_1 = require("../auth/decorators/roles.decorator");
const current_user_decorator_1 = require("../auth/decorators/current-user.decorator");
const client_1 = require("@prisma/client");
const create_user_dto_1 = require("./dto/create-user.dto");
const update_user_dto_1 = require("./dto/update-user.dto");
let UsersController = class UsersController {
    usersService;
    constructor(usersService) {
        this.usersService = usersService;
    }
    async create(dto) {
        return this.usersService.create(dto);
    }
    async findAll(orgId, role, isActive) {
        return this.usersService.findAll({ orgId, role, isActive });
    }
    async findShippers(orgId) {
        return this.usersService.findShippers(orgId);
    }
    async getMyStats(userId) {
        return this.usersService.getShipperStats(userId);
    }
    async findOne(id) {
        return this.usersService.findOne(id);
    }
    async getShipperStats(id) {
        return this.usersService.getShipperStats(id);
    }
    async update(id, dto) {
        return this.usersService.update(id, dto);
    }
    async deactivate(id) {
        return this.usersService.deactivate(id);
    }
    async activate(id) {
        return this.usersService.activate(id);
    }
    async getShipperDailyStats(id) {
        return this.usersService.getShipperDailyStats(id);
    }
    async getWallet(id) {
        return this.usersService.getWallet(id);
    }
    async getTransactions(id, limit) {
        return this.usersService.getTransactions(id, limit ? parseInt(limit, 10) : 20);
    }
    async getJobTitles() {
        return this.usersService.getJobTitles();
    }
};
exports.UsersController = UsersController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.LANH_DAO_TTVH, client_1.UserRole.CHUYEN_VIEN_TTVH, client_1.UserRole.ADMIN),
    (0, swagger_1.ApiOperation)({ summary: 'Tạo người dùng mới' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_user_dto_1.CreateUserDto]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.LANH_DAO_TTVH, client_1.UserRole.CHUYEN_VIEN_TTVH, client_1.UserRole.TRUONG_BCVH, client_1.UserRole.PHO_BCVH),
    (0, swagger_1.ApiOperation)({ summary: 'Lấy danh sách người dùng' }),
    (0, swagger_1.ApiQuery)({ name: 'orgId', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'role', enum: client_1.UserRole, required: false }),
    (0, swagger_1.ApiQuery)({ name: 'isActive', type: Boolean, required: false }),
    __param(0, (0, common_1.Query)('orgId')),
    __param(1, (0, common_1.Query)('role')),
    __param(2, (0, common_1.Query)('isActive')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Boolean]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('shippers'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.LANH_DAO_TTVH, client_1.UserRole.CHUYEN_VIEN_TTVH, client_1.UserRole.TRUONG_BCVH, client_1.UserRole.PHO_BCVH, client_1.UserRole.NVNV_BCP),
    (0, swagger_1.ApiOperation)({ summary: 'Lấy danh sách Bưu tá' }),
    (0, swagger_1.ApiQuery)({ name: 'orgId', required: false }),
    __param(0, (0, common_1.Query)('orgId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "findShippers", null);
__decorate([
    (0, common_1.Get)('me/stats'),
    (0, swagger_1.ApiOperation)({ summary: 'Lấy thống kê cá nhân (Bưu tá)' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "getMyStats", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Lấy chi tiết người dùng' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "findOne", null);
__decorate([
    (0, common_1.Get)(':id/stats'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.LANH_DAO_TTVH, client_1.UserRole.CHUYEN_VIEN_TTVH, client_1.UserRole.TRUONG_BCVH),
    (0, swagger_1.ApiOperation)({ summary: 'Lấy thống kê Bưu tá' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "getShipperStats", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.LANH_DAO_TTVH, client_1.UserRole.CHUYEN_VIEN_TTVH),
    (0, swagger_1.ApiOperation)({ summary: 'Cập nhật người dùng' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_user_dto_1.UpdateUserDto]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "update", null);
__decorate([
    (0, common_1.Put)(':id/deactivate'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.LANH_DAO_TTVH, client_1.UserRole.CHUYEN_VIEN_TTVH),
    (0, swagger_1.ApiOperation)({ summary: 'Vô hiệu hóa người dùng' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "deactivate", null);
__decorate([
    (0, common_1.Put)(':id/activate'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.LANH_DAO_TTVH, client_1.UserRole.CHUYEN_VIEN_TTVH),
    (0, swagger_1.ApiOperation)({ summary: 'Kích hoạt lại người dùng' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "activate", null);
__decorate([
    (0, common_1.Get)(':id/shipper-stats'),
    (0, swagger_1.ApiOperation)({ summary: 'Lấy thống kê Bưu tá theo ngày/tháng' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "getShipperDailyStats", null);
__decorate([
    (0, common_1.Get)(':id/wallet'),
    (0, swagger_1.ApiOperation)({ summary: 'Lấy thông tin ví Bưu tá' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "getWallet", null);
__decorate([
    (0, common_1.Get)(':id/transactions'),
    (0, swagger_1.ApiOperation)({ summary: 'Lấy lịch sử giao dịch' }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "getTransactions", null);
__decorate([
    (0, common_1.Get)('job-titles/all'),
    (0, swagger_1.ApiOperation)({ summary: 'Lấy danh sách chức danh' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "getJobTitles", null);
exports.UsersController = UsersController = __decorate([
    (0, swagger_1.ApiTags)('Người dùng'),
    (0, common_1.Controller)('users'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    __metadata("design:paramtypes", [users_service_1.UsersService])
], UsersController);
//# sourceMappingURL=users.controller.js.map