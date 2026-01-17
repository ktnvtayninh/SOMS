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
exports.AlertsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const roles_guard_1 = require("../auth/guards/roles.guard");
const roles_decorator_1 = require("../auth/decorators/roles.decorator");
const alerts_service_1 = require("./alerts.service");
let AlertsController = class AlertsController {
    alertsService;
    constructor(alertsService) {
        this.alertsService = alertsService;
    }
    async findAll(orgId, isRead, isResolved, severity, page, limit) {
        return this.alertsService.findAll({
            orgId,
            isRead: isRead ? isRead === 'true' : undefined,
            isResolved: isResolved ? isResolved === 'true' : undefined,
            severity,
            page: page ? parseInt(page, 10) : undefined,
            limit: limit ? parseInt(limit, 10) : undefined,
        });
    }
    async getUnreadCount(orgId) {
        return this.alertsService.getUnreadCount(orgId);
    }
    async create(body) {
        return this.alertsService.create(body);
    }
    async markAsRead(id) {
        return this.alertsService.markAsRead(id);
    }
    async markAllAsRead(orgId) {
        return this.alertsService.markAllAsRead(orgId);
    }
    async resolve(id, req) {
        return this.alertsService.resolve(id, req.user.id);
    }
};
exports.AlertsController = AlertsController;
__decorate([
    (0, common_1.Get)(),
    (0, roles_decorator_1.Roles)('ADMIN', 'LANH_DAO_TTVH', 'CHUYEN_VIEN_TTVH', 'TRUONG_BCVH'),
    (0, swagger_1.ApiOperation)({ summary: 'Danh sách cảnh báo' }),
    (0, swagger_1.ApiQuery)({ name: 'orgId', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'isRead', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'isResolved', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'severity', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false }),
    __param(0, (0, common_1.Query)('orgId')),
    __param(1, (0, common_1.Query)('isRead')),
    __param(2, (0, common_1.Query)('isResolved')),
    __param(3, (0, common_1.Query)('severity')),
    __param(4, (0, common_1.Query)('page')),
    __param(5, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String, String, String]),
    __metadata("design:returntype", Promise)
], AlertsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('unread-count'),
    (0, roles_decorator_1.Roles)('ADMIN', 'LANH_DAO_TTVH', 'CHUYEN_VIEN_TTVH', 'TRUONG_BCVH'),
    (0, swagger_1.ApiOperation)({ summary: 'Đếm số cảnh báo chưa đọc' }),
    (0, swagger_1.ApiQuery)({ name: 'orgId', required: false }),
    __param(0, (0, common_1.Query)('orgId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AlertsController.prototype, "getUnreadCount", null);
__decorate([
    (0, common_1.Post)(),
    (0, roles_decorator_1.Roles)('ADMIN', 'LANH_DAO_TTVH'),
    (0, swagger_1.ApiOperation)({ summary: 'Tạo cảnh báo mới' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AlertsController.prototype, "create", null);
__decorate([
    (0, common_1.Put)(':id/read'),
    (0, roles_decorator_1.Roles)('ADMIN', 'LANH_DAO_TTVH', 'CHUYEN_VIEN_TTVH', 'TRUONG_BCVH'),
    (0, swagger_1.ApiOperation)({ summary: 'Đánh dấu đã đọc' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AlertsController.prototype, "markAsRead", null);
__decorate([
    (0, common_1.Put)('read-all'),
    (0, roles_decorator_1.Roles)('ADMIN', 'LANH_DAO_TTVH', 'CHUYEN_VIEN_TTVH'),
    (0, swagger_1.ApiOperation)({ summary: 'Đánh dấu tất cả đã đọc' }),
    (0, swagger_1.ApiQuery)({ name: 'orgId', required: false }),
    __param(0, (0, common_1.Query)('orgId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AlertsController.prototype, "markAllAsRead", null);
__decorate([
    (0, common_1.Put)(':id/resolve'),
    (0, roles_decorator_1.Roles)('ADMIN', 'LANH_DAO_TTVH', 'CHUYEN_VIEN_TTVH'),
    (0, swagger_1.ApiOperation)({ summary: 'Xử lý cảnh báo' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AlertsController.prototype, "resolve", null);
exports.AlertsController = AlertsController = __decorate([
    (0, swagger_1.ApiTags)('Alerts'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('alerts'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [alerts_service_1.AlertsService])
], AlertsController);
//# sourceMappingURL=alerts.controller.js.map