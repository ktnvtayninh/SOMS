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
exports.GisController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const gis_service_1 = require("./gis.service");
const zone_dto_1 = require("./dto/zone.dto");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const roles_guard_1 = require("../auth/guards/roles.guard");
const roles_decorator_1 = require("../auth/decorators/roles.decorator");
const current_user_decorator_1 = require("../auth/decorators/current-user.decorator");
const client_1 = require("@prisma/client");
let GisController = class GisController {
    gisService;
    constructor(gisService) {
        this.gisService = gisService;
    }
    async findAll(bcpId) {
        return this.gisService.findAll(bcpId);
    }
    async getGeoJson(bcpId) {
        return this.gisService.getGeoJsonFeatures(bcpId);
    }
    async findOne(id) {
        return this.gisService.findOne(id);
    }
    async getVersionHistory(code) {
        return this.gisService.getVersionHistory(code);
    }
    async create(data, userId) {
        return this.gisService.create(data, userId);
    }
    async update(id, data, userId) {
        return this.gisService.update(id, data, userId);
    }
    async assignShipper(id, body) {
        return this.gisService.assignShipper(id, body.shipperId);
    }
    async approveComplexity(id, body, userId) {
        return this.gisService.approveComplexity(id, userId, body.approved);
    }
    async lookupZone(lat, lng) {
        const zoneId = await this.gisService.findZoneContainingPoint(lat, lng);
        if (zoneId) {
            return this.gisService.findOne(zoneId);
        }
        return { found: false, message: 'Tọa độ không thuộc vùng nào' };
    }
};
exports.GisController = GisController;
__decorate([
    (0, common_1.Get)('zones'),
    (0, swagger_1.ApiOperation)({ summary: 'Lấy danh sách vùng' }),
    (0, swagger_1.ApiQuery)({ name: 'bcpId', required: false }),
    __param(0, (0, common_1.Query)('bcpId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], GisController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('zones/geojson'),
    (0, swagger_1.ApiOperation)({ summary: 'Lấy vùng dạng GeoJSON cho Leaflet' }),
    (0, swagger_1.ApiQuery)({ name: 'bcpId', required: false }),
    __param(0, (0, common_1.Query)('bcpId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], GisController.prototype, "getGeoJson", null);
__decorate([
    (0, common_1.Get)('zones/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Lấy chi tiết vùng' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], GisController.prototype, "findOne", null);
__decorate([
    (0, common_1.Get)('zones/:code/history'),
    (0, swagger_1.ApiOperation)({ summary: 'Lấy lịch sử phiên bản vùng' }),
    __param(0, (0, common_1.Param)('code')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], GisController.prototype, "getVersionHistory", null);
__decorate([
    (0, common_1.Post)('zones'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.LANH_DAO_TTVH, client_1.UserRole.CHUYEN_VIEN_TTVH, client_1.UserRole.TRUONG_BCVH, client_1.UserRole.PHO_BCVH),
    (0, swagger_1.ApiOperation)({ summary: 'Tạo vùng mới' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [zone_dto_1.CreateZoneDto, String]),
    __metadata("design:returntype", Promise)
], GisController.prototype, "create", null);
__decorate([
    (0, common_1.Put)('zones/:id'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.LANH_DAO_TTVH, client_1.UserRole.CHUYEN_VIEN_TTVH, client_1.UserRole.TRUONG_BCVH, client_1.UserRole.PHO_BCVH),
    (0, swagger_1.ApiOperation)({ summary: 'Cập nhật vùng (tạo phiên bản mới nếu thay đổi polygon)' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, zone_dto_1.UpdateZoneDto, String]),
    __metadata("design:returntype", Promise)
], GisController.prototype, "update", null);
__decorate([
    (0, common_1.Put)('zones/:id/assign'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.LANH_DAO_TTVH, client_1.UserRole.CHUYEN_VIEN_TTVH, client_1.UserRole.TRUONG_BCVH, client_1.UserRole.PHO_BCVH, client_1.UserRole.NVNV_BCP),
    (0, swagger_1.ApiOperation)({ summary: 'Gán Bưu tá cho vùng' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], GisController.prototype, "assignShipper", null);
__decorate([
    (0, common_1.Put)('zones/:id/approve-complexity'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.LANH_DAO_TTVH, client_1.UserRole.CHUYEN_VIEN_TTVH),
    (0, swagger_1.ApiOperation)({ summary: 'Phê duyệt hệ số độ khó (TTVH)' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String]),
    __metadata("design:returntype", Promise)
], GisController.prototype, "approveComplexity", null);
__decorate([
    (0, common_1.Get)('lookup'),
    (0, swagger_1.ApiOperation)({ summary: 'Tìm vùng chứa tọa độ' }),
    (0, swagger_1.ApiQuery)({ name: 'lat', required: true, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'lng', required: true, type: Number }),
    __param(0, (0, common_1.Query)('lat')),
    __param(1, (0, common_1.Query)('lng')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number]),
    __metadata("design:returntype", Promise)
], GisController.prototype, "lookupZone", null);
exports.GisController = GisController = __decorate([
    (0, swagger_1.ApiTags)('GIS'),
    (0, common_1.Controller)('gis'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    __metadata("design:paramtypes", [gis_service_1.GisService])
], GisController);
//# sourceMappingURL=gis.controller.js.map