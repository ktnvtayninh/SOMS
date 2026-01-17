import { Controller, Get, Post, Put, Param, Body, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { AlertsService } from './alerts.service';

@ApiTags('Alerts')
@ApiBearerAuth()
@Controller('alerts')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AlertsController {
    constructor(private alertsService: AlertsService) { }

    @Get()
    @Roles('ADMIN', 'LANH_DAO_TTVH', 'CHUYEN_VIEN_TTVH', 'TRUONG_BCVH')
    @ApiOperation({ summary: 'Danh sách cảnh báo' })
    @ApiQuery({ name: 'orgId', required: false })
    @ApiQuery({ name: 'isRead', required: false })
    @ApiQuery({ name: 'isResolved', required: false })
    @ApiQuery({ name: 'severity', required: false })
    @ApiQuery({ name: 'page', required: false })
    @ApiQuery({ name: 'limit', required: false })
    async findAll(
        @Query('orgId') orgId?: string,
        @Query('isRead') isRead?: string,
        @Query('isResolved') isResolved?: string,
        @Query('severity') severity?: string,
        @Query('page') page?: string,
        @Query('limit') limit?: string,
    ) {
        return this.alertsService.findAll({
            orgId,
            isRead: isRead ? isRead === 'true' : undefined,
            isResolved: isResolved ? isResolved === 'true' : undefined,
            severity,
            page: page ? parseInt(page, 10) : undefined,
            limit: limit ? parseInt(limit, 10) : undefined,
        });
    }

    @Get('unread-count')
    @Roles('ADMIN', 'LANH_DAO_TTVH', 'CHUYEN_VIEN_TTVH', 'TRUONG_BCVH')
    @ApiOperation({ summary: 'Đếm số cảnh báo chưa đọc' })
    @ApiQuery({ name: 'orgId', required: false })
    async getUnreadCount(@Query('orgId') orgId?: string) {
        return this.alertsService.getUnreadCount(orgId);
    }

    @Post()
    @Roles('ADMIN', 'LANH_DAO_TTVH')
    @ApiOperation({ summary: 'Tạo cảnh báo mới' })
    async create(@Body() body: {
        alertType: string;
        severity?: string;
        title: string;
        message?: string;
        orgId?: string;
        relatedUserId?: string;
    }) {
        return this.alertsService.create(body);
    }

    @Put(':id/read')
    @Roles('ADMIN', 'LANH_DAO_TTVH', 'CHUYEN_VIEN_TTVH', 'TRUONG_BCVH')
    @ApiOperation({ summary: 'Đánh dấu đã đọc' })
    async markAsRead(@Param('id') id: string) {
        return this.alertsService.markAsRead(id);
    }

    @Put('read-all')
    @Roles('ADMIN', 'LANH_DAO_TTVH', 'CHUYEN_VIEN_TTVH')
    @ApiOperation({ summary: 'Đánh dấu tất cả đã đọc' })
    @ApiQuery({ name: 'orgId', required: false })
    async markAllAsRead(@Query('orgId') orgId?: string) {
        return this.alertsService.markAllAsRead(orgId);
    }

    @Put(':id/resolve')
    @Roles('ADMIN', 'LANH_DAO_TTVH', 'CHUYEN_VIEN_TTVH')
    @ApiOperation({ summary: 'Xử lý cảnh báo' })
    async resolve(@Param('id') id: string, @Request() req: any) {
        return this.alertsService.resolve(id, req.user.id);
    }
}
