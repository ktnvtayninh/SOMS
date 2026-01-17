import { IsString, IsNotEmpty, IsOptional, IsNumber, IsEnum, IsUUID, ValidateNested, IsArray, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { ZoneType } from '@prisma/client';

export class GeoJsonPolygonDto {
    @ApiProperty({ example: 'Polygon', description: 'Loại geometry' })
    @IsString()
    type: 'Polygon';

    @ApiProperty({
        example: [[[106.1, 11.3], [106.2, 11.3], [106.2, 11.4], [106.1, 11.4], [106.1, 11.3]]],
        description: 'Mảng tọa độ polygon'
    })
    @IsArray()
    coordinates: number[][][];
}

export class CreateZoneDto {
    @ApiProperty({ example: 'Z-001', description: 'Mã vùng' })
    @IsString()
    @IsNotEmpty({ message: 'Mã vùng không được để trống' })
    zoneCode: string;

    @ApiProperty({ example: 'Vùng Phường 1', description: 'Tên vùng' })
    @IsString()
    @IsNotEmpty({ message: 'Tên vùng không được để trống' })
    zoneName: string;

    @ApiProperty({ enum: ZoneType, example: 'URBAN', description: 'Loại vùng' })
    @IsEnum(ZoneType, { message: 'Loại vùng không hợp lệ' })
    zoneType: ZoneType;

    @ApiProperty({ type: GeoJsonPolygonDto, description: 'Polygon GeoJSON' })
    @ValidateNested()
    @Type(() => GeoJsonPolygonDto)
    polygon: GeoJsonPolygonDto;

    @ApiProperty({ description: 'ID BCP quản lý' })
    @IsUUID('4', { message: 'ID BCP không hợp lệ' })
    @IsNotEmpty()
    bcpId: string;

    @ApiProperty({ description: 'ID Bưu tá được gán', required: false })
    @IsUUID('4', { message: 'ID Bưu tá không hợp lệ' })
    @IsOptional()
    assignedUserId?: string;

    @ApiProperty({ example: 1.0, description: 'Hệ số độ khó (0.8-1.5)', required: false })
    @IsNumber()
    @IsOptional()
    @Min(0.5)
    @Max(2.0)
    complexityFactor?: number;
}

export class UpdateZoneDto {
    @ApiProperty({ required: false })
    @IsString()
    @IsOptional()
    zoneName?: string;

    @ApiProperty({ type: GeoJsonPolygonDto, required: false })
    @ValidateNested()
    @Type(() => GeoJsonPolygonDto)
    @IsOptional()
    polygon?: GeoJsonPolygonDto;

    @ApiProperty({ required: false })
    @IsUUID('4')
    @IsOptional()
    assignedUserId?: string;

    @ApiProperty({ required: false })
    @IsNumber()
    @IsOptional()
    @Min(0.5)
    @Max(2.0)
    complexityFactor?: number;

    @ApiProperty({ enum: ZoneType, required: false })
    @IsEnum(ZoneType)
    @IsOptional()
    zoneType?: ZoneType;
}
