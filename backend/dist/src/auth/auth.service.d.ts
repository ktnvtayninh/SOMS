import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { UserRole } from '@prisma/client';
export interface JwtPayload {
    sub: string;
    email: string;
    role: UserRole;
    orgId: string;
    fullName: string;
}
export interface AuthResponse {
    accessToken: string;
    user: {
        id: string;
        email: string;
        fullName: string;
        role: UserRole;
        orgId: string;
        orgName?: string;
    };
}
export declare class AuthService {
    private prisma;
    private jwtService;
    constructor(prisma: PrismaService, jwtService: JwtService);
    register(dto: RegisterDto): Promise<AuthResponse>;
    login(dto: LoginDto): Promise<AuthResponse>;
    validateUser(payload: JwtPayload): Promise<{
        id: string;
        isActive: boolean;
        organization: {
            id: string;
            name: string;
            orgType: import(".prisma/client").$Enums.OrgType;
        };
        fullName: string;
        email: string | null;
        role: import(".prisma/client").$Enums.UserRole;
        orgId: string;
    }>;
    changePassword(userId: string, oldPassword: string, newPassword: string): Promise<void>;
    getProfile(userId: string): Promise<{
        id: string;
        isActive: boolean;
        createdAt: Date;
        phone: string | null;
        organization: {
            id: string;
            name: string;
            code: string;
            orgType: import(".prisma/client").$Enums.OrgType;
        };
        employeeCode: string;
        fullName: string;
        email: string | null;
        role: import(".prisma/client").$Enums.UserRole;
        avatarUrl: string | null;
        lastLoginAt: Date | null;
    }>;
}
