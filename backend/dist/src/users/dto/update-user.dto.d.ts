import { UserRole } from '@prisma/client';
export declare class UpdateUserDto {
    fullName?: string;
    email?: string;
    phone?: string;
    role?: UserRole;
    orgId?: string;
    isActive?: boolean;
    jobTitle?: string;
    password?: string;
}
