import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { ReportsService } from './reports.service';

@ApiTags('Reports')
@ApiBearerAuth()
@Controller('reports')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ReportsController {
    constructor(private reportsService: ReportsService) { }

    @Get('dashboard')
    @Roles('ADMIN', 'LANH_DAO_TTVH', 'CHUYEN_VIEN_TTVH', 'TRUONG_BCVH', 'PHO_BCVH', 'NVNV_BCP')
    @ApiOperation({ summary: 'Thống kê tổng quan dashboard' })
    @ApiQuery({ name: 'orgId', required: false })
    async getDashboardStats(@Query('orgId') orgId?: string) {
        return this.reportsService.getDashboardStats(orgId);
    }

    @Get('deliveries')
    @Roles('ADMIN', 'LANH_DAO_TTVH', 'CHUYEN_VIEN_TTVH', 'TRUONG_BCVH')
    @ApiOperation({ summary: 'Báo cáo đơn hàng' })
    @ApiQuery({ name: 'startDate', required: false })
    @ApiQuery({ name: 'endDate', required: false })
    @ApiQuery({ name: 'orgId', required: false })
    async getDeliveryReport(
        @Query('startDate') startDate?: string,
        @Query('endDate') endDate?: string,
        @Query('orgId') orgId?: string,
    ) {
        return this.reportsService.getDeliveryReport({
            startDate: startDate ? new Date(startDate) : undefined,
            endDate: endDate ? new Date(endDate) : undefined,
            orgId,
        });
    }

    @Get('shippers')
    @Roles('ADMIN', 'LANH_DAO_TTVH', 'CHUYEN_VIEN_TTVH', 'TRUONG_BCVH')
    @ApiOperation({ summary: 'Báo cáo hiệu suất bưu tá' })
    @ApiQuery({ name: 'orgId', required: false })
    @ApiQuery({ name: 'limit', required: false })
    async getShipperReport(
        @Query('orgId') orgId?: string,
        @Query('limit') limit?: string,
    ) {
        return this.reportsService.getShipperReport({
            orgId,
            limit: limit ? parseInt(limit, 10) : undefined,
        });
    }

    @Get('organizations')
    @Roles('ADMIN', 'LANH_DAO_TTVH', 'CHUYEN_VIEN_TTVH')
    @ApiOperation({ summary: 'Báo cáo hiệu suất đơn vị' })
    async getOrganizationReport() {
        return this.reportsService.getOrganizationReport();
    }
}
