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
exports.UpdateZoneDto = exports.CreateZoneDto = exports.GeoJsonPolygonDto = void 0;
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
const swagger_1 = require("@nestjs/swagger");
const client_1 = require("@prisma/client");
class GeoJsonPolygonDto {
    type;
    coordinates;
}
exports.GeoJsonPolygonDto = GeoJsonPolygonDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Polygon', description: 'Loại geometry' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GeoJsonPolygonDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: [[[106.1, 11.3], [106.2, 11.3], [106.2, 11.4], [106.1, 11.4], [106.1, 11.3]]],
        description: 'Mảng tọa độ polygon'
    }),
    (0, class_validator_1.IsArray)(),
    __metadata("design:type", Array)
], GeoJsonPolygonDto.prototype, "coordinates", void 0);
class CreateZoneDto {
    zoneCode;
    zoneName;
    zoneType;
    polygon;
    bcpId;
    assignedUserId;
    complexityFactor;
}
exports.CreateZoneDto = CreateZoneDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Z-001', description: 'Mã vùng' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)({ message: 'Mã vùng không được để trống' }),
    __metadata("design:type", String)
], CreateZoneDto.prototype, "zoneCode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Vùng Phường 1', description: 'Tên vùng' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)({ message: 'Tên vùng không được để trống' }),
    __metadata("design:type", String)
], CreateZoneDto.prototype, "zoneName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: client_1.ZoneType, example: 'URBAN', description: 'Loại vùng' }),
    (0, class_validator_1.IsEnum)(client_1.ZoneType, { message: 'Loại vùng không hợp lệ' }),
    __metadata("design:type", String)
], CreateZoneDto.prototype, "zoneType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: GeoJsonPolygonDto, description: 'Polygon GeoJSON' }),
    (0, class_validator_1.ValidateNested)(),
    (0, class_transformer_1.Type)(() => GeoJsonPolygonDto),
    __metadata("design:type", GeoJsonPolygonDto)
], CreateZoneDto.prototype, "polygon", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'ID BCP quản lý' }),
    (0, class_validator_1.IsUUID)('4', { message: 'ID BCP không hợp lệ' }),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateZoneDto.prototype, "bcpId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'ID Bưu tá được gán', required: false }),
    (0, class_validator_1.IsUUID)('4', { message: 'ID Bưu tá không hợp lệ' }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateZoneDto.prototype, "assignedUserId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 1.0, description: 'Hệ số độ khó (0.8-1.5)', required: false }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Min)(0.5),
    (0, class_validator_1.Max)(2.0),
    __metadata("design:type", Number)
], CreateZoneDto.prototype, "complexityFactor", void 0);
class UpdateZoneDto {
    zoneName;
    polygon;
    assignedUserId;
    complexityFactor;
    zoneType;
}
exports.UpdateZoneDto = UpdateZoneDto;
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateZoneDto.prototype, "zoneName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: GeoJsonPolygonDto, required: false }),
    (0, class_validator_1.ValidateNested)(),
    (0, class_transformer_1.Type)(() => GeoJsonPolygonDto),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", GeoJsonPolygonDto)
], UpdateZoneDto.prototype, "polygon", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    (0, class_validator_1.IsUUID)('4'),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateZoneDto.prototype, "assignedUserId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Min)(0.5),
    (0, class_validator_1.Max)(2.0),
    __metadata("design:type", Number)
], UpdateZoneDto.prototype, "complexityFactor", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: client_1.ZoneType, required: false }),
    (0, class_validator_1.IsEnum)(client_1.ZoneType),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateZoneDto.prototype, "zoneType", void 0);
//# sourceMappingURL=zone.dto.js.map