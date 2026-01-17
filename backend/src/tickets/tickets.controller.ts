import { Controller, Get, Post, Put, Param, Body, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { TicketsService } from './tickets.service';
import { TicketStatus, TicketPriority, TicketSource } from '@prisma/client';

@ApiTags('Tickets')
@ApiBearerAuth()
@Controller('tickets')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TicketsController {
    constructor(private ticketsService: TicketsService) { }

    @Get()
    @Roles('ADMIN', 'LANH_DAO_TTVH', 'CHUYEN_VIEN_TTVH', 'TRUONG_BCVH')
    @ApiOperation({ summary: 'Lấy danh sách tickets' })
    @ApiQuery({ name: 'status', required: false })
    @ApiQuery({ name: 'priority', required: false })
    @ApiQuery({ name: 'orgId', required: false })
    @ApiQuery({ name: 'page', required: false })
    @ApiQuery({ name: 'limit', required: false })
    @ApiQuery({ name: 'typeId', required: false })
    async findAll(
        @Query('status') status?: TicketStatus,
        @Query('priority') priority?: TicketPriority,
        @Query('orgId') orgId?: string,
        @Query('assignedToId') assignedToId?: string,
        @Query('typeId') typeId?: string,
        @Query('page') page?: string,
        @Query('limit') limit?: string,
    ) {
        return this.ticketsService.findAll({
            status,
            priority,
            orgId,
            assignedToId,
            typeId,
            page: page ? parseInt(page, 10) : undefined,
            limit: limit ? parseInt(limit, 10) : undefined,
        });
    }

    @Get('stats')
    @Roles('ADMIN', 'LANH_DAO_TTVH', 'CHUYEN_VIEN_TTVH', 'TRUONG_BCVH')
    @ApiOperation({ summary: 'Thống kê tickets' })
    async getStats(@Query('orgId') orgId?: string) {
        return this.ticketsService.getStats(orgId);
    }

    @Get('types')
    @Roles('ADMIN', 'LANH_DAO_TTVH', 'CHUYEN_VIEN_TTVH', 'TRUONG_BCVH', 'PHO_BCVH', 'BUU_TA', 'NVNV_BCP')
    @ApiOperation({ summary: 'Lấy danh sách loại ticket' })
    async getTypes() {
        return this.ticketsService.getTypes();
    }

    @Post('types')
    @Roles('ADMIN', 'LANH_DAO_TTVH', 'CHUYEN_VIEN_TTVH', 'TRUONG_BCVH', 'PHO_BCVH')
    @ApiOperation({ summary: 'Tạo loại ticket mới' })
    async createType(@Body() body: { name: string; description?: string }) {
        return this.ticketsService.createType(body);
    }

    @Get(':id')
    @Roles('ADMIN', 'LANH_DAO_TTVH', 'CHUYEN_VIEN_TTVH', 'TRUONG_BCVH')
    @ApiOperation({ summary: 'Chi tiết ticket' })
    async findOne(@Param('id') id: string) {
        return this.ticketsService.findOne(id);
    }



    @Post()
    @Roles('ADMIN', 'LANH_DAO_TTVH', 'CHUYEN_VIEN_TTVH', 'TRUONG_BCVH', 'PHO_BCVH')
    @ApiOperation({ summary: 'Tạo ticket mới' })
    async create(
        @Request() req: any,
        @Body() body: {
            title: string;
            description?: string;
            priority?: TicketPriority;
            source?: TicketSource;
            typeId?: string;
            deliveryId?: string;
            relatedUserId?: string;
            orgId?: string;
            deadline?: string;
            assignedToId?: string;
        },
    ) {
        return this.ticketsService.create({
            ...body,
            deadline: body.deadline ? new Date(body.deadline) : undefined,
            createdById: req.user.id,
        });
    }

    @Put(':id')
    @Roles('ADMIN', 'LANH_DAO_TTVH', 'CHUYEN_VIEN_TTVH')
    @ApiOperation({ summary: 'Cập nhật ticket' })
    async update(
        @Param('id') id: string,
        @Body() body: {
            title?: string;
            description?: string;
            priority?: TicketPriority;
            status?: TicketStatus;
            typeId?: string;
            assignedToId?: string;
            deadline?: string;
        },
    ) {
        return this.ticketsService.update(id, {
            ...body,
            deadline: body.deadline ? new Date(body.deadline) : undefined,
        });
    }

    @Post(':id/comments')
    @Roles('ADMIN', 'LANH_DAO_TTVH', 'CHUYEN_VIEN_TTVH', 'TRUONG_BCVH', 'PHO_BCVH')
    @ApiOperation({ summary: 'Thêm comment vào ticket' })
    async addComment(
        @Request() req: any,
        @Param('id') id: string,
        @Body() body: { content: string; isInternal?: boolean },
    ) {
        return this.ticketsService.addComment(id, req.user.id, body.content, body.isInternal);
    }
}
