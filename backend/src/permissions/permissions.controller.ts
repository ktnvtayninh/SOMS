import { Controller, Get, Put, Param, Body, UseGuards, ForbiddenException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { PermissionsService } from './permissions.service';
import { UserRole } from '@prisma/client';

@ApiTags('Permissions')
@ApiBearerAuth()
@Controller('permissions')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PermissionsController {
    constructor(private permissionsService: PermissionsService) { }

    @Get()
    @Roles('ADMIN', 'LANH_DAO_TTVH')
    @ApiOperation({ summary: 'Lấy danh sách tất cả permissions' })
    async getAllPermissions() {
        return this.permissionsService.getAllPermissions();
    }

    @Get('roles')
    @Roles('ADMIN', 'LANH_DAO_TTVH')
    @ApiOperation({ summary: 'Lấy danh sách tất cả roles' })
    getAllRoles() {
        return this.permissionsService.getAllRoles();
    }

    @Get('resources')
    @Roles('ADMIN', 'LANH_DAO_TTVH')
    @ApiOperation({ summary: 'Lấy danh sách tất cả resources' })
    async getAllResources() {
        return this.permissionsService.getAllResources();
    }

    @Get('roles/:role')
    @Roles('ADMIN', 'LANH_DAO_TTVH')
    @ApiOperation({ summary: 'Lấy permissions của một role' })
    async getRolePermissions(@Param('role') role: UserRole) {
        return this.permissionsService.getRolePermissions(role);
    }

    @Get('roles/:role/grouped')
    @Roles('ADMIN', 'LANH_DAO_TTVH')
    @ApiOperation({ summary: 'Lấy permissions của một role (grouped by resource)' })
    async getRolePermissionsGrouped(@Param('role') role: UserRole) {
        return this.permissionsService.getRolePermissionsByResource(role);
    }

    @Put('roles/:role')
    @Roles('ADMIN')
    @ApiOperation({ summary: 'Cập nhật permissions cho role (Admin only)' })
    async updateRolePermissions(
        @Param('role') role: UserRole,
        @Body() body: { permissionIds: string[] },
    ) {
        if (role === 'ADMIN') {
            throw new ForbiddenException('Không thể thay đổi quyền của Admin');
        }
        return this.permissionsService.updateRolePermissions(role, body.permissionIds);
    }

    @Put('roles/:role/toggle')
    @Roles('ADMIN')
    @ApiOperation({ summary: 'Toggle một permission cho role (Admin only)' })
    async toggleRolePermission(
        @Param('role') role: UserRole,
        @Body() body: { permissionId: string; granted: boolean },
    ) {
        if (role === 'ADMIN') {
            throw new ForbiddenException('Không thể thay đổi quyền của Admin');
        }
        return this.permissionsService.toggleRolePermission(role, body.permissionId, body.granted);
    }
}
