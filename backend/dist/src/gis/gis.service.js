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
exports.GisService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let GisService = class GisService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll(bcpId) {
        return this.prisma.gisZone.findMany({
            where: {
                isCurrent: true,
                bcpId: bcpId || undefined,
            },
            include: {
                bcp: { select: { id: true, name: true, code: true } },
                assignedUser: { select: { id: true, fullName: true, employeeCode: true } },
            },
            orderBy: { zoneName: 'asc' },
        });
    }
    async findOne(id) {
        const zone = await this.prisma.gisZone.findUnique({
            where: { id },
            include: {
                bcp: true,
                assignedUser: {
                    select: { id: true, fullName: true, employeeCode: true, phone: true },
                },
                approvedBy: { select: { id: true, fullName: true } },
                createdBy: { select: { id: true, fullName: true } },
            },
        });
        if (!zone) {
            throw new common_1.NotFoundException('Vùng không tồn tại');
        }
        return {
            ...zone,
            polygon: JSON.parse(zone.polygonGeoJson),
        };
    }
    async getGeoJsonFeatures(bcpId) {
        const zones = await this.prisma.gisZone.findMany({
            where: {
                isCurrent: true,
                bcpId: bcpId || undefined,
            },
            include: {
                assignedUser: { select: { id: true, fullName: true } },
            },
        });
        const features = zones.map((zone) => ({
            type: 'Feature',
            id: zone.id,
            properties: {
                id: zone.id,
                zoneCode: zone.zoneCode,
                zoneName: zone.zoneName,
                zoneType: zone.zoneType,
                complexityFactor: zone.complexityFactor,
                complexityStatus: zone.complexityStatus,
                assignedUserId: zone.assignedUserId,
                assignedUserName: zone.assignedUser?.fullName,
            },
            geometry: JSON.parse(zone.polygonGeoJson),
        }));
        return {
            type: 'FeatureCollection',
            features,
        };
    }
    async create(data, createdById) {
        this.validatePolygon(data.polygon);
        return this.prisma.gisZone.create({
            data: {
                zoneCode: data.zoneCode,
                zoneName: data.zoneName,
                zoneType: data.zoneType,
                polygonGeoJson: JSON.stringify(data.polygon),
                bcpId: data.bcpId,
                assignedUserId: data.assignedUserId,
                complexityFactor: data.complexityFactor || 1.0,
                complexityStatus: 'PENDING',
                createdById,
            },
            include: {
                bcp: { select: { id: true, name: true } },
                assignedUser: { select: { id: true, fullName: true } },
            },
        });
    }
    async update(id, data, updatedById) {
        const existingZone = await this.prisma.gisZone.findUnique({
            where: { id },
        });
        if (!existingZone) {
            throw new common_1.NotFoundException('Vùng không tồn tại');
        }
        if (data.polygon) {
            this.validatePolygon(data.polygon);
            await this.prisma.gisZone.update({
                where: { id },
                data: {
                    isCurrent: false,
                    validTo: new Date(),
                },
            });
            return this.prisma.gisZone.create({
                data: {
                    zoneCode: existingZone.zoneCode,
                    zoneName: data.zoneName || existingZone.zoneName,
                    zoneType: data.zoneType || existingZone.zoneType,
                    polygonGeoJson: JSON.stringify(data.polygon),
                    bcpId: existingZone.bcpId,
                    assignedUserId: data.assignedUserId ?? existingZone.assignedUserId,
                    complexityFactor: data.complexityFactor ?? existingZone.complexityFactor,
                    complexityStatus: 'PENDING',
                    versionNumber: existingZone.versionNumber + 1,
                    createdById: updatedById,
                },
                include: {
                    bcp: { select: { id: true, name: true } },
                    assignedUser: { select: { id: true, fullName: true } },
                },
            });
        }
        return this.prisma.gisZone.update({
            where: { id },
            data: {
                zoneName: data.zoneName,
                assignedUserId: data.assignedUserId,
                complexityFactor: data.complexityFactor,
                zoneType: data.zoneType,
            },
            include: {
                bcp: { select: { id: true, name: true } },
                assignedUser: { select: { id: true, fullName: true } },
            },
        });
    }
    async approveComplexity(id, approvedById, approved) {
        return this.prisma.gisZone.update({
            where: { id },
            data: {
                complexityStatus: approved ? 'APPROVED' : 'REJECTED',
                complexityApprovedById: approvedById,
                complexityApprovedAt: new Date(),
            },
        });
    }
    async assignShipper(zoneId, shipperId) {
        return this.prisma.gisZone.update({
            where: { id: zoneId },
            data: { assignedUserId: shipperId },
            include: {
                assignedUser: { select: { id: true, fullName: true, employeeCode: true } },
            },
        });
    }
    async findZoneContainingPoint(lat, lng) {
        const zones = await this.prisma.gisZone.findMany({
            where: { isCurrent: true },
            select: { id: true, polygonGeoJson: true, assignedUserId: true },
        });
        for (const zone of zones) {
            const polygon = JSON.parse(zone.polygonGeoJson);
            if (this.isPointInPolygon([lng, lat], polygon.coordinates[0])) {
                return zone.id;
            }
        }
        return null;
    }
    isPointInPolygon(point, polygon) {
        const [x, y] = point;
        let inside = false;
        for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
            const [xi, yi] = polygon[i];
            const [xj, yj] = polygon[j];
            if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) {
                inside = !inside;
            }
        }
        return inside;
    }
    validatePolygon(polygon) {
        if (polygon.type !== 'Polygon') {
            throw new common_1.BadRequestException('Geometry phải là Polygon');
        }
        if (!polygon.coordinates || !polygon.coordinates[0] || polygon.coordinates[0].length < 4) {
            throw new common_1.BadRequestException('Polygon phải có ít nhất 4 điểm');
        }
        const ring = polygon.coordinates[0];
        const first = ring[0];
        const last = ring[ring.length - 1];
        if (first[0] !== last[0] || first[1] !== last[1]) {
            throw new common_1.BadRequestException('Polygon phải được đóng (điểm đầu = điểm cuối)');
        }
    }
    async getVersionHistory(zoneCode) {
        return this.prisma.gisZone.findMany({
            where: { zoneCode },
            orderBy: { versionNumber: 'desc' },
            select: {
                id: true,
                versionNumber: true,
                validFrom: true,
                validTo: true,
                isCurrent: true,
                createdBy: { select: { fullName: true } },
                createdAt: true,
            },
        });
    }
};
exports.GisService = GisService;
exports.GisService = GisService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], GisService);
//# sourceMappingURL=gis.service.js.map