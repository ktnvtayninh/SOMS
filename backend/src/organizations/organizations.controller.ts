import {
    Controller,
    Get,
    Post,
    Put,
    Delete,
    Body,
    Param,
    Query,
    UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { OrganizationsService } from './organizations.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole, OrgType } from '@prisma/client';

@ApiTags('Đơn vị')
@Controller('organizations')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class OrganizationsController {
    constructor(private orgService: OrganizationsService) { }

    @Get()
    @ApiOperation({ summary: 'Lấy danh sách đơn vị' })
    @ApiQuery({ name: 'type', enum: OrgType, required: false })
    async findAll(@Query('type') type?: OrgType) {
        return this.orgService.findAll(type);
    }

    @Get('hierarchy')
    @ApiOperation({ summary: 'Lấy cây đơn vị (TTVH -> BCVH -> BCP)' })
    async getHierarchy() {
        return this.orgService.getHierarchy();
    }

    @Get(':id')
    @ApiOperation({ summary: 'Lấy chi tiết đơn vị' })
    async findOne(@Param('id') id: string) {
        return this.orgService.findOne(id);
    }

    @Get(':id/stats')
    @ApiOperation({ summary: 'Lấy thống kê đơn vị' })
    async getStats(@Param('id') id: string) {
        return this.orgService.getStats(id);
    }

    @Get(':id/bcps')
    @ApiOperation({ summary: 'Lấy danh sách BCP theo BCVH' })
    async findBCPs(@Param('id') bcvhId: string) {
        return this.orgService.findBCPsByBCVH(bcvhId);
    }

    @Post()
    @UseGuards(RolesGuard)
    @Roles('ADMIN', 'LANH_DAO_TTVH', 'CHUYEN_VIEN_TTVH')
    @ApiOperation({ summary: 'Tạo đơn vị mới (Admin)' })
    async create(@Body() data: {
        code: string;
        name: string;
        orgType: OrgType;
        parentId?: string;
        address?: string;
        phone?: string;
        latitude?: number;
        longitude?: number;
    }) {
        return this.orgService.create(data);
    }

    @Put(':id')
    @UseGuards(RolesGuard)
    @Roles('ADMIN', 'LANH_DAO_TTVH', 'CHUYEN_VIEN_TTVH', 'TRUONG_BCVH')
    @ApiOperation({ summary: 'Cập nhật đơn vị' })
    async update(
        @Param('id') id: string,
        @Body() data: {
            name?: string;
            address?: string;
            phone?: string;
            latitude?: number;
            longitude?: number;
            isActive?: boolean;
        },
    ) {
        return this.orgService.update(id, data);
    }

    @Delete(':id')
    @UseGuards(RolesGuard)
    @Roles('ADMIN', 'LANH_DAO_TTVH')
    @ApiOperation({ summary: 'Xóa đơn vị (Admin)' })
    async delete(@Param('id') id: string) {
        return this.orgService.delete(id);
    }
}

