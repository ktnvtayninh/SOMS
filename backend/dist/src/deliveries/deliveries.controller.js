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
exports.DeliveriesController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const swagger_1 = require("@nestjs/swagger");
const deliveries_service_1 = require("./deliveries.service");
const excel_import_service_1 = require("./excel-import.service");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const roles_guard_1 = require("../auth/guards/roles.guard");
const roles_decorator_1 = require("../auth/decorators/roles.decorator");
const current_user_decorator_1 = require("../auth/decorators/current-user.decorator");
const client_1 = require("@prisma/client");
let DeliveriesController = class DeliveriesController {
    deliveriesService;
    excelImportService;
    constructor(deliveriesService, excelImportService) {
        this.deliveriesService = deliveriesService;
        this.excelImportService = excelImportService;
    }
    async findAll(bcpId, assignedUserId, status, dateFrom, dateTo, page, limit) {
        return this.deliveriesService.findAll({
            bcpId,
            assignedUserId,
            status,
            dateFrom: dateFrom ? new Date(dateFrom) : undefined,
            dateTo: dateTo ? new Date(dateTo) : undefined,
            page,
            limit,
        });
    }
    async getMyDeliveries(userId, status) {
        return this.deliveriesService.getMyDeliveries(userId, status);
    }
    async getStatsByBCP(bcpId, dateFrom, dateTo) {
        return this.deliveriesService.getStatsByBCP(bcpId, dateFrom ? new Date(dateFrom) : undefined, dateTo ? new Date(dateTo) : undefined);
    }
    async findOne(id) {
        return this.deliveriesService.findOne(id);
    }
    async importExcel(file, userId) {
        return this.excelImportService.importDeliveries(file.buffer, file.originalname, userId);
    }
    async updateStatus(id, body) {
        return this.deliveriesService.updateStatus(id, body.status, {
            failureReason: body.failureReason,
            timestampDelivered: body.timestampDelivered
                ? new Date(body.timestampDelivered)
                : undefined,
        });
    }
    async assignToShipper(id, body) {
        return this.deliveriesService.assignToShipper(id, body.shipperId);
    }
};
exports.DeliveriesController = DeliveriesController;
__decorate([
    (0, common_1.Get)(),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.LANH_DAO_TTVH, client_1.UserRole.CHUYEN_VIEN_TTVH, client_1.UserRole.TRUONG_BCVH, client_1.UserRole.PHO_BCVH, client_1.UserRole.NVNV_BCP),
    (0, swagger_1.ApiOperation)({ summary: 'Lấy danh sách đơn hàng' }),
    (0, swagger_1.ApiQuery)({ name: 'bcpId', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'assignedUserId', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'status', enum: client_1.DeliveryStatus, required: false }),
    (0, swagger_1.ApiQuery)({ name: 'dateFrom', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'dateTo', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false, type: Number }),
    __param(0, (0, common_1.Query)('bcpId')),
    __param(1, (0, common_1.Query)('assignedUserId')),
    __param(2, (0, common_1.Query)('status')),
    __param(3, (0, common_1.Query)('dateFrom')),
    __param(4, (0, common_1.Query)('dateTo')),
    __param(5, (0, common_1.Query)('page')),
    __param(6, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String, String, Number, Number]),
    __metadata("design:returntype", Promise)
], DeliveriesController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('my'),
    (0, swagger_1.ApiOperation)({ summary: 'Lấy danh sách đơn của tôi (Bưu tá)' }),
    (0, swagger_1.ApiQuery)({ name: 'status', enum: client_1.DeliveryStatus, required: false }),
    __param(0, (0, current_user_decorator_1.CurrentUser)('id')),
    __param(1, (0, common_1.Query)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], DeliveriesController.prototype, "getMyDeliveries", null);
__decorate([
    (0, common_1.Get)('stats/:bcpId'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.LANH_DAO_TTVH, client_1.UserRole.CHUYEN_VIEN_TTVH, client_1.UserRole.TRUONG_BCVH, client_1.UserRole.PHO_BCVH, client_1.UserRole.NVNV_BCP),
    (0, swagger_1.ApiOperation)({ summary: 'Lấy thống kê theo BCP' }),
    __param(0, (0, common_1.Param)('bcpId')),
    __param(1, (0, common_1.Query)('dateFrom')),
    __param(2, (0, common_1.Query)('dateTo')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], DeliveriesController.prototype, "getStatsByBCP", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Lấy chi tiết đơn hàng' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], DeliveriesController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)('import'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.LANH_DAO_TTVH, client_1.UserRole.CHUYEN_VIEN_TTVH, client_1.UserRole.NVNV_BCP),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file')),
    (0, swagger_1.ApiOperation)({ summary: 'Import đơn hàng từ Excel' }),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            properties: {
                file: {
                    type: 'string',
                    format: 'binary',
                },
            },
        },
    }),
    __param(0, (0, common_1.UploadedFile)(new common_1.ParseFilePipe({
        validators: [
            new common_1.MaxFileSizeValidator({ maxSize: 10 * 1024 * 1024 }),
            new common_1.FileTypeValidator({ fileType: /(xlsx|xls)$/ }),
        ],
    }))),
    __param(1, (0, current_user_decorator_1.CurrentUser)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], DeliveriesController.prototype, "importExcel", null);
__decorate([
    (0, common_1.Put)(':id/status'),
    (0, swagger_1.ApiOperation)({ summary: 'Cập nhật trạng thái đơn hàng' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], DeliveriesController.prototype, "updateStatus", null);
__decorate([
    (0, common_1.Put)(':id/assign'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.LANH_DAO_TTVH, client_1.UserRole.CHUYEN_VIEN_TTVH, client_1.UserRole.TRUONG_BCVH, client_1.UserRole.PHO_BCVH, client_1.UserRole.NVNV_BCP),
    (0, swagger_1.ApiOperation)({ summary: 'Phân công Bưu tá' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], DeliveriesController.prototype, "assignToShipper", null);
exports.DeliveriesController = DeliveriesController = __decorate([
    (0, swagger_1.ApiTags)('Giao hàng'),
    (0, common_1.Controller)('deliveries'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    __metadata("design:paramtypes", [deliveries_service_1.DeliveriesService,
        excel_import_service_1.ExcelImportService])
], DeliveriesController);
//# sourceMappingURL=deliveries.controller.js.map