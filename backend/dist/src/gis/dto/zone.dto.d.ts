import { ZoneType } from '@prisma/client';
export declare class GeoJsonPolygonDto {
    type: 'Polygon';
    coordinates: number[][][];
}
export declare class CreateZoneDto {
    zoneCode: string;
    zoneName: string;
    zoneType: ZoneType;
    polygon: GeoJsonPolygonDto;
    bcpId: string;
    assignedUserId?: string;
    complexityFactor?: number;
}
export declare class UpdateZoneDto {
    zoneName?: string;
    polygon?: GeoJsonPolygonDto;
    assignedUserId?: string;
    complexityFactor?: number;
    zoneType?: ZoneType;
}
