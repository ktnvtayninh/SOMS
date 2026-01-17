import { SetMetadata } from '@nestjs/common';
import { UserRole } from '@prisma/client';

export const ROLES_KEY = 'roles';

/**
 * Decorator để giới hạn quyền truy cập theo vai trò
 * Sử dụng: @Roles(UserRole.LANH_DAO_TTVH, UserRole.CHUYEN_VIEN_TTVH)
 */
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
