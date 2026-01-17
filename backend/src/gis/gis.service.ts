import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ZoneType } from '@prisma/client';
import { CreateZoneDto, UpdateZoneDto, GeoJsonPolygonDto } from './dto/zone.dto';

export interface GeoJsonPolygon {
    type: 'Polygon';
    coordinates: number[][][];
}

@Injectable()
export class GisService {
    constructor(private prisma: PrismaService) { }

    /**
     * Lấy tất cả vùng hiện tại
     */
    async findAll(bcpId?: string) {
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

    /**
     * Lấy chi tiết vùng
     */
    async findOne(id: string) {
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
            throw new NotFoundException('Vùng không tồn tại');
        }

        return {
            ...zone,
            polygon: JSON.parse(zone.polygonGeoJson),
        };
    }

    /**
     * Lấy vùng dạng GeoJSON FeatureCollection (cho Leaflet)
     */
    async getGeoJsonFeatures(bcpId?: string) {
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
            type: 'Feature' as const,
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
            type: 'FeatureCollection' as const,
            features,
        };
    }

    /**
     * Tạo vùng mới
     */
    async create(data: CreateZoneDto, createdById: string) {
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

    /**
     * Cập nhật vùng (tạo phiên bản mới nếu thay đổi polygon)
     */
    async update(id: string, data: UpdateZoneDto, updatedById: string) {
        const existingZone = await this.prisma.gisZone.findUnique({
            where: { id },
        });

        if (!existingZone) {
            throw new NotFoundException('Vùng không tồn tại');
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

    /**
     * Phê duyệt hệ số độ khó
     */
    async approveComplexity(id: string, approvedById: string, approved: boolean) {
        return this.prisma.gisZone.update({
            where: { id },
            data: {
                complexityStatus: approved ? 'APPROVED' : 'REJECTED',
                complexityApprovedById: approvedById,
                complexityApprovedAt: new Date(),
            },
        });
    }

    /**
     * Gán Bưu tá cho vùng
     */
    async assignShipper(zoneId: string, shipperId: string) {
        return this.prisma.gisZone.update({
            where: { id: zoneId },
            data: { assignedUserId: shipperId },
            include: {
                assignedUser: { select: { id: true, fullName: true, employeeCode: true } },
            },
        });
    }

    /**
     * Tìm vùng chứa điểm (Point-in-Polygon)
     */
    async findZoneContainingPoint(lat: number, lng: number): Promise<string | null> {
        const zones = await this.prisma.gisZone.findMany({
            where: { isCurrent: true },
            select: { id: true, polygonGeoJson: true, assignedUserId: true },
        });

        for (const zone of zones) {
            const polygon = JSON.parse(zone.polygonGeoJson) as GeoJsonPolygon;
            if (this.isPointInPolygon([lng, lat], polygon.coordinates[0])) {
                return zone.id;
            }
        }

        return null;
    }

    private isPointInPolygon(point: number[], polygon: number[][]): boolean {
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

    private validatePolygon(polygon: GeoJsonPolygonDto): void {
        if (polygon.type !== 'Polygon') {
            throw new BadRequestException('Geometry phải là Polygon');
        }

        if (!polygon.coordinates || !polygon.coordinates[0] || polygon.coordinates[0].length < 4) {
            throw new BadRequestException('Polygon phải có ít nhất 4 điểm');
        }

        const ring = polygon.coordinates[0];
        const first = ring[0];
        const last = ring[ring.length - 1];
        if (first[0] !== last[0] || first[1] !== last[1]) {
            throw new BadRequestException('Polygon phải được đóng (điểm đầu = điểm cuối)');
        }
    }

    async getVersionHistory(zoneCode: string) {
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
}
