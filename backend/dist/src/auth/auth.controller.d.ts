import { AuthService, AuthResponse } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
export declare class AuthController {
    private authService;
    constructor(authService: AuthService);
    login(dto: LoginDto): Promise<AuthResponse>;
    register(dto: RegisterDto): Promise<AuthResponse>;
    getProfile(req: any): Promise<{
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
    changePassword(req: any, dto: ChangePasswordDto): Promise<{
        message: string;
    }>;
}
