import { GisService } from './gis.service';
import { CreateZoneDto, UpdateZoneDto } from './dto/zone.dto';
export declare class GisController {
    private gisService;
    constructor(gisService: GisService);
    findAll(bcpId?: string): Promise<({
        bcp: {
            id: string;
            name: string;
            code: string;
        } | null;
        assignedUser: {
            id: string;
            employeeCode: string;
            fullName: string;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        zoneCode: string;
        zoneName: string;
        zoneType: import(".prisma/client").$Enums.ZoneType;
        polygonGeoJson: string;
        complexityFactor: import("@prisma/client/runtime/library").Decimal;
        complexityStatus: import(".prisma/client").$Enums.ComplexityStatus;
        complexityApprovedAt: Date | null;
        versionNumber: number;
        validFrom: Date;
        validTo: Date | null;
        isCurrent: boolean;
        bcpId: string | null;
        assignedUserId: string | null;
        complexityApprovedById: string | null;
        createdById: string | null;
    })[]>;
    getGeoJson(bcpId?: string): Promise<{
        type: "FeatureCollection";
        features: {
            type: "Feature";
            id: string;
            properties: {
                id: string;
                zoneCode: string;
                zoneName: string;
                zoneType: import(".prisma/client").$Enums.ZoneType;
                complexityFactor: import("@prisma/client/runtime/library").Decimal;
                complexityStatus: import(".prisma/client").$Enums.ComplexityStatus;
                assignedUserId: string | null;
                assignedUserName: string | undefined;
            };
            geometry: any;
        }[];
    }>;
    findOne(id: string): Promise<{
        polygon: any;
        bcp: {
            id: string;
            isActive: boolean;
            createdAt: Date;
            name: string;
            code: string;
            updatedAt: Date;
            orgType: import(".prisma/client").$Enums.OrgType;
            address: string | null;
            phone: string | null;
            latitude: import("@prisma/client/runtime/library").Decimal | null;
            longitude: import("@prisma/client/runtime/library").Decimal | null;
            parentId: string | null;
        } | null;
        assignedUser: {
            id: string;
            phone: string | null;
            employeeCode: string;
            fullName: string;
        } | null;
        approvedBy: {
            id: string;
            fullName: string;
        } | null;
        createdBy: {
            id: string;
            fullName: string;
        } | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        zoneCode: string;
        zoneName: string;
        zoneType: import(".prisma/client").$Enums.ZoneType;
        polygonGeoJson: string;
        complexityFactor: import("@prisma/client/runtime/library").Decimal;
        complexityStatus: import(".prisma/client").$Enums.ComplexityStatus;
        complexityApprovedAt: Date | null;
        versionNumber: number;
        validFrom: Date;
        validTo: Date | null;
        isCurrent: boolean;
        bcpId: string | null;
        assignedUserId: string | null;
        complexityApprovedById: string | null;
        createdById: string | null;
    }>;
    getVersionHistory(code: string): Promise<{
        id: string;
        createdAt: Date;
        versionNumber: number;
        validFrom: Date;
        validTo: Date | null;
        isCurrent: boolean;
        createdBy: {
            fullName: string;
        } | null;
    }[]>;
    create(data: CreateZoneDto, userId: string): Promise<{
        bcp: {
            id: string;
            name: string;
        } | null;
        assignedUser: {
            id: string;
            fullName: string;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        zoneCode: string;
        zoneName: string;
        zoneType: import(".prisma/client").$Enums.ZoneType;
        polygonGeoJson: string;
        complexityFactor: import("@prisma/client/runtime/library").Decimal;
        complexityStatus: import(".prisma/client").$Enums.ComplexityStatus;
        complexityApprovedAt: Date | null;
        versionNumber: number;
        validFrom: Date;
        validTo: Date | null;
        isCurrent: boolean;
        bcpId: string | null;
        assignedUserId: string | null;
        complexityApprovedById: string | null;
        createdById: string | null;
    }>;
    update(id: string, data: UpdateZoneDto, userId: string): Promise<{
        bcp: {
            id: string;
            name: string;
        } | null;
        assignedUser: {
            id: string;
            fullName: string;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        zoneCode: string;
        zoneName: string;
        zoneType: import(".prisma/client").$Enums.ZoneType;
        polygonGeoJson: string;
        complexityFactor: import("@prisma/client/runtime/library").Decimal;
        complexityStatus: import(".prisma/client").$Enums.ComplexityStatus;
        complexityApprovedAt: Date | null;
        versionNumber: number;
        validFrom: Date;
        validTo: Date | null;
        isCurrent: boolean;
        bcpId: string | null;
        assignedUserId: string | null;
        complexityApprovedById: string | null;
        createdById: string | null;
    }>;
    assignShipper(id: string, body: {
        shipperId: string;
    }): Promise<{
        assignedUser: {
            id: string;
            employeeCode: string;
            fullName: string;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        zoneCode: string;
        zoneName: string;
        zoneType: import(".prisma/client").$Enums.ZoneType;
        polygonGeoJson: string;
        complexityFactor: import("@prisma/client/runtime/library").Decimal;
        complexityStatus: import(".prisma/client").$Enums.ComplexityStatus;
        complexityApprovedAt: Date | null;
        versionNumber: number;
        validFrom: Date;
        validTo: Date | null;
        isCurrent: boolean;
        bcpId: string | null;
        assignedUserId: string | null;
        complexityApprovedById: string | null;
        createdById: string | null;
    }>;
    approveComplexity(id: string, body: {
        approved: boolean;
    }, userId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        zoneCode: string;
        zoneName: string;
        zoneType: import(".prisma/client").$Enums.ZoneType;
        polygonGeoJson: string;
        complexityFactor: import("@prisma/client/runtime/library").Decimal;
        complexityStatus: import(".prisma/client").$Enums.ComplexityStatus;
        complexityApprovedAt: Date | null;
        versionNumber: number;
        validFrom: Date;
        validTo: Date | null;
        isCurrent: boolean;
        bcpId: string | null;
        assignedUserId: string | null;
        complexityApprovedById: string | null;
        createdById: string | null;
    }>;
    lookupZone(lat: number, lng: number): Promise<{
        polygon: any;
        bcp: {
            id: string;
            isActive: boolean;
            createdAt: Date;
            name: string;
            code: string;
            updatedAt: Date;
            orgType: import(".prisma/client").$Enums.OrgType;
            address: string | null;
            phone: string | null;
            latitude: import("@prisma/client/runtime/library").Decimal | null;
            longitude: import("@prisma/client/runtime/library").Decimal | null;
            parentId: string | null;
        } | null;
        assignedUser: {
            id: string;
            phone: string | null;
            employeeCode: string;
            fullName: string;
        } | null;
        approvedBy: {
            id: string;
            fullName: string;
        } | null;
        createdBy: {
            id: string;
            fullName: string;
        } | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        zoneCode: string;
        zoneName: string;
        zoneType: import(".prisma/client").$Enums.ZoneType;
        polygonGeoJson: string;
        complexityFactor: import("@prisma/client/runtime/library").Decimal;
        complexityStatus: import(".prisma/client").$Enums.ComplexityStatus;
        complexityApprovedAt: Date | null;
        versionNumber: number;
        validFrom: Date;
        validTo: Date | null;
        isCurrent: boolean;
        bcpId: string | null;
        assignedUserId: string | null;
        complexityApprovedById: string | null;
        createdById: string | null;
    } | {
        found: boolean;
        message: string;
    }>;
}
