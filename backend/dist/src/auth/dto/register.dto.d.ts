import { UserRole } from '@prisma/client';
export declare class RegisterDto {
    employeeCode: string;
    fullName: string;
    email: string;
    phone?: string;
    password: string;
    role: UserRole;
    orgId: string;
}
