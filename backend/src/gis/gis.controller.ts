import {
    Controller,
    Get,
    Post,
    Put,
    Param,
    Body,
    Query,
    UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { GisService } from './gis.service';
import { CreateZoneDto, UpdateZoneDto } from './dto/zone.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('GIS')
@Controller('gis')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class GisController {
    constructor(private gisService: GisService) { }

    @Get('zones')
    @ApiOperation({ summary: 'Lấy danh sách vùng' })
    @ApiQuery({ name: 'bcpId', required: false })
    async findAll(@Query('bcpId') bcpId?: string) {
        return this.gisService.findAll(bcpId);
    }

    @Get('zones/geojson')
    @ApiOperation({ summary: 'Lấy vùng dạng GeoJSON cho Leaflet' })
    @ApiQuery({ name: 'bcpId', required: false })
    async getGeoJson(@Query('bcpId') bcpId?: string) {
        return this.gisService.getGeoJsonFeatures(bcpId);
    }

    @Get('zones/:id')
    @ApiOperation({ summary: 'Lấy chi tiết vùng' })
    async findOne(@Param('id') id: string) {
        return this.gisService.findOne(id);
    }

    @Get('zones/:code/history')
    @ApiOperation({ summary: 'Lấy lịch sử phiên bản vùng' })
    async getVersionHistory(@Param('code') code: string) {
        return this.gisService.getVersionHistory(code);
    }

    @Post('zones')
    @UseGuards(RolesGuard)
    @Roles(UserRole.LANH_DAO_TTVH, UserRole.CHUYEN_VIEN_TTVH, UserRole.TRUONG_BCVH, UserRole.PHO_BCVH)
    @ApiOperation({ summary: 'Tạo vùng mới' })
    async create(
        @Body() data: CreateZoneDto,
        @CurrentUser('id') userId: string,
    ) {
        return this.gisService.create(data, userId);
    }

    @Put('zones/:id')
    @UseGuards(RolesGuard)
    @Roles(UserRole.LANH_DAO_TTVH, UserRole.CHUYEN_VIEN_TTVH, UserRole.TRUONG_BCVH, UserRole.PHO_BCVH)
    @ApiOperation({ summary: 'Cập nhật vùng (tạo phiên bản mới nếu thay đổi polygon)' })
    async update(
        @Param('id') id: string,
        @Body() data: UpdateZoneDto,
        @CurrentUser('id') userId: string,
    ) {
        return this.gisService.update(id, data, userId);
    }

    @Put('zones/:id/assign')
    @UseGuards(RolesGuard)
    @Roles(UserRole.LANH_DAO_TTVH, UserRole.CHUYEN_VIEN_TTVH, UserRole.TRUONG_BCVH, UserRole.PHO_BCVH, UserRole.NVNV_BCP)
    @ApiOperation({ summary: 'Gán Bưu tá cho vùng' })
    async assignShipper(
        @Param('id') id: string,
        @Body() body: { shipperId: string },
    ) {
        return this.gisService.assignShipper(id, body.shipperId);
    }

    @Put('zones/:id/approve-complexity')
    @UseGuards(RolesGuard)
    @Roles(UserRole.LANH_DAO_TTVH, UserRole.CHUYEN_VIEN_TTVH)
    @ApiOperation({ summary: 'Phê duyệt hệ số độ khó (TTVH)' })
    async approveComplexity(
        @Param('id') id: string,
        @Body() body: { approved: boolean },
        @CurrentUser('id') userId: string,
    ) {
        return this.gisService.approveComplexity(id, userId, body.approved);
    }

    @Get('lookup')
    @ApiOperation({ summary: 'Tìm vùng chứa tọa độ' })
    @ApiQuery({ name: 'lat', required: true, type: Number })
    @ApiQuery({ name: 'lng', required: true, type: Number })
    async lookupZone(
        @Query('lat') lat: number,
        @Query('lng') lng: number,
    ) {
        const zoneId = await this.gisService.findZoneContainingPoint(lat, lng);
        if (zoneId) {
            return this.gisService.findOne(zoneId);
        }
        return { found: false, message: 'Tọa độ không thuộc vùng nào' };
    }
}
