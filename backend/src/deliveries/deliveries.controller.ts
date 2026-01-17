import {
    Controller,
    Get,
    Post,
    Put,
    Param,
    Body,
    Query,
    UseGuards,
    UseInterceptors,
    UploadedFile,
    ParseFilePipe,
    MaxFileSizeValidator,
    FileTypeValidator,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { DeliveriesService } from './deliveries.service';
import { ExcelImportService } from './excel-import.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole, DeliveryStatus } from '@prisma/client';

@ApiTags('Giao hàng')
@Controller('deliveries')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class DeliveriesController {
    constructor(
        private deliveriesService: DeliveriesService,
        private excelImportService: ExcelImportService,
    ) { }

    @Get()
    @UseGuards(RolesGuard)
    @Roles(
        UserRole.LANH_DAO_TTVH,
        UserRole.CHUYEN_VIEN_TTVH,
        UserRole.TRUONG_BCVH,
        UserRole.PHO_BCVH,
        UserRole.NVNV_BCP
    )
    @ApiOperation({ summary: 'Lấy danh sách đơn hàng' })
    @ApiQuery({ name: 'bcpId', required: false })
    @ApiQuery({ name: 'assignedUserId', required: false })
    @ApiQuery({ name: 'status', enum: DeliveryStatus, required: false })
    @ApiQuery({ name: 'dateFrom', required: false })
    @ApiQuery({ name: 'dateTo', required: false })
    @ApiQuery({ name: 'page', required: false, type: Number })
    @ApiQuery({ name: 'limit', required: false, type: Number })
    async findAll(
        @Query('bcpId') bcpId?: string,
        @Query('assignedUserId') assignedUserId?: string,
        @Query('status') status?: DeliveryStatus,
        @Query('dateFrom') dateFrom?: string,
        @Query('dateTo') dateTo?: string,
        @Query('page') page?: number,
        @Query('limit') limit?: number,
    ) {
        return this.deliveriesService.findAll({
            bcpId,
            assignedUserId,
            status,
            dateFrom: dateFrom ? new Date(dateFrom) : undefined,
            dateTo: dateTo ? new Date(dateTo) : undefined,
            page,
            limit,
        });
    }

    @Get('my')
    @ApiOperation({ summary: 'Lấy danh sách đơn của tôi (Bưu tá)' })
    @ApiQuery({ name: 'status', enum: DeliveryStatus, required: false })
    async getMyDeliveries(
        @CurrentUser('id') userId: string,
        @Query('status') status?: DeliveryStatus,
    ) {
        return this.deliveriesService.getMyDeliveries(userId, status);
    }

    @Get('stats/:bcpId')
    @UseGuards(RolesGuard)
    @Roles(
        UserRole.LANH_DAO_TTVH,
        UserRole.CHUYEN_VIEN_TTVH,
        UserRole.TRUONG_BCVH,
        UserRole.PHO_BCVH,
        UserRole.NVNV_BCP
    )
    @ApiOperation({ summary: 'Lấy thống kê theo BCP' })
    async getStatsByBCP(
        @Param('bcpId') bcpId: string,
        @Query('dateFrom') dateFrom?: string,
        @Query('dateTo') dateTo?: string,
    ) {
        return this.deliveriesService.getStatsByBCP(
            bcpId,
            dateFrom ? new Date(dateFrom) : undefined,
            dateTo ? new Date(dateTo) : undefined,
        );
    }

    @Get(':id')
    @ApiOperation({ summary: 'Lấy chi tiết đơn hàng' })
    async findOne(@Param('id') id: string) {
        return this.deliveriesService.findOne(id);
    }

    @Post('import')
    @UseGuards(RolesGuard)
    @Roles(UserRole.LANH_DAO_TTVH, UserRole.CHUYEN_VIEN_TTVH, UserRole.NVNV_BCP)
    @UseInterceptors(FileInterceptor('file'))
    @ApiOperation({ summary: 'Import đơn hàng từ Excel' })
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                file: {
                    type: 'string',
                    format: 'binary',
                },
            },
        },
    })
    async importExcel(
        @UploadedFile(
            new ParseFilePipe({
                validators: [
                    new MaxFileSizeValidator({ maxSize: 10 * 1024 * 1024 }), // 10MB
                    new FileTypeValidator({ fileType: /(xlsx|xls)$/ }),
                ],
            }),
        )
        file: Express.Multer.File,
        @CurrentUser('id') userId: string,
    ) {
        return this.excelImportService.importDeliveries(
            file.buffer,
            file.originalname,
            userId,
        );
    }

    @Put(':id/status')
    @ApiOperation({ summary: 'Cập nhật trạng thái đơn hàng' })
    async updateStatus(
        @Param('id') id: string,
        @Body() body: {
            status: DeliveryStatus;
            failureReason?: string;
            timestampDelivered?: string;
        },
    ) {
        return this.deliveriesService.updateStatus(id, body.status, {
            failureReason: body.failureReason,
            timestampDelivered: body.timestampDelivered
                ? new Date(body.timestampDelivered)
                : undefined,
        });
    }

    @Put(':id/assign')
    @UseGuards(RolesGuard)
    @Roles(
        UserRole.LANH_DAO_TTVH,
        UserRole.CHUYEN_VIEN_TTVH,
        UserRole.TRUONG_BCVH,
        UserRole.PHO_BCVH,
        UserRole.NVNV_BCP
    )
    @ApiOperation({ summary: 'Phân công Bưu tá' })
    async assignToShipper(
        @Param('id') id: string,
        @Body() body: { shipperId: string },
    ) {
        return this.deliveriesService.assignToShipper(id, body.shipperId);
    }
}
