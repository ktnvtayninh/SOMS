import {
    Controller,
    Get,
    Put,
    Post,
    Param,
    Body,
    Query,
    UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '@prisma/client';

import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@ApiTags('Người dùng')
@Controller('users')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class UsersController {
    constructor(private usersService: UsersService) { }

    @Post()
    @UseGuards(RolesGuard)
    @Roles(UserRole.LANH_DAO_TTVH, UserRole.CHUYEN_VIEN_TTVH, UserRole.ADMIN)
    @ApiOperation({ summary: 'Tạo người dùng mới' })
    async create(@Body() dto: CreateUserDto) {
        return this.usersService.create(dto);
    }

    @Get()
    @UseGuards(RolesGuard)
    @Roles(UserRole.LANH_DAO_TTVH, UserRole.CHUYEN_VIEN_TTVH, UserRole.TRUONG_BCVH, UserRole.PHO_BCVH)
    @ApiOperation({ summary: 'Lấy danh sách người dùng' })
    @ApiQuery({ name: 'orgId', required: false })
    @ApiQuery({ name: 'role', enum: UserRole, required: false })
    @ApiQuery({ name: 'isActive', type: Boolean, required: false })
    async findAll(
        @Query('orgId') orgId?: string,
        @Query('role') role?: UserRole,
        @Query('isActive') isActive?: boolean,
    ) {
        return this.usersService.findAll({ orgId, role, isActive });
    }

    @Get('shippers')
    @UseGuards(RolesGuard)
    @Roles(UserRole.LANH_DAO_TTVH, UserRole.CHUYEN_VIEN_TTVH, UserRole.TRUONG_BCVH, UserRole.PHO_BCVH, UserRole.NVNV_BCP)
    @ApiOperation({ summary: 'Lấy danh sách Bưu tá' })
    @ApiQuery({ name: 'orgId', required: false })
    async findShippers(@Query('orgId') orgId?: string) {
        return this.usersService.findShippers(orgId);
    }

    @Get('me/stats')
    @ApiOperation({ summary: 'Lấy thống kê cá nhân (Bưu tá)' })
    async getMyStats(@CurrentUser('id') userId: string) {
        return this.usersService.getShipperStats(userId);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Lấy chi tiết người dùng' })
    async findOne(@Param('id') id: string) {
        return this.usersService.findOne(id);
    }

    @Get(':id/stats')
    @UseGuards(RolesGuard)
    @Roles(UserRole.LANH_DAO_TTVH, UserRole.CHUYEN_VIEN_TTVH, UserRole.TRUONG_BCVH)
    @ApiOperation({ summary: 'Lấy thống kê Bưu tá' })
    async getShipperStats(@Param('id') id: string) {
        return this.usersService.getShipperStats(id);
    }

    @Put(':id')
    @UseGuards(RolesGuard)
    @Roles(UserRole.LANH_DAO_TTVH, UserRole.CHUYEN_VIEN_TTVH)
    @ApiOperation({ summary: 'Cập nhật người dùng' })
    async update(
        @Param('id') id: string,
        @Body() dto: UpdateUserDto,
    ) {
        return this.usersService.update(id, dto);
    }

    @Put(':id/deactivate')
    @UseGuards(RolesGuard)
    @Roles(UserRole.LANH_DAO_TTVH, UserRole.CHUYEN_VIEN_TTVH)
    @ApiOperation({ summary: 'Vô hiệu hóa người dùng' })
    async deactivate(@Param('id') id: string) {
        return this.usersService.deactivate(id);
    }

    @Put(':id/activate')
    @UseGuards(RolesGuard)
    @Roles(UserRole.LANH_DAO_TTVH, UserRole.CHUYEN_VIEN_TTVH)
    @ApiOperation({ summary: 'Kích hoạt lại người dùng' })
    async activate(@Param('id') id: string) {
        return this.usersService.activate(id);
    }

    @Get(':id/shipper-stats')
    @ApiOperation({ summary: 'Lấy thống kê Bưu tá theo ngày/tháng' })
    async getShipperDailyStats(@Param('id') id: string) {
        return this.usersService.getShipperDailyStats(id);
    }

    @Get(':id/wallet')
    @ApiOperation({ summary: 'Lấy thông tin ví Bưu tá' })
    async getWallet(@Param('id') id: string) {
        return this.usersService.getWallet(id);
    }

    @Get(':id/transactions')
    @ApiOperation({ summary: 'Lấy lịch sử giao dịch' })
    @ApiQuery({ name: 'limit', required: false })
    async getTransactions(
        @Param('id') id: string,
        @Query('limit') limit?: string,
    ) {
        return this.usersService.getTransactions(id, limit ? parseInt(limit, 10) : 20);
    }

    @Get('job-titles/all')
    @ApiOperation({ summary: 'Lấy danh sách chức danh' })
    async getJobTitles() {
        return this.usersService.getJobTitles();
    }
}

