import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { UserRole } from '@prisma/client';

export interface JwtPayload {
    sub: string;        // User ID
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

@Injectable()
export class AuthService {
    constructor(
        private prisma: PrismaService,
        private jwtService: JwtService,
    ) { }

    /**
     * Đăng ký tài khoản mới (Chỉ Admin)
     */
    async register(dto: RegisterDto): Promise<AuthResponse> {
        // Kiểm tra email đã tồn tại
        const existingUser = await this.prisma.user.findUnique({
            where: { email: dto.email },
        });

        if (existingUser) {
            throw new ConflictException('Email đã được sử dụng');
        }

        // Kiểm tra mã nhân viên đã tồn tại
        const existingCode = await this.prisma.user.findUnique({
            where: { employeeCode: dto.employeeCode },
        });

        if (existingCode) {
            throw new ConflictException('Mã nhân viên đã tồn tại');
        }

        // Hash password
        const saltRounds = 10;
        const passwordHash = await bcrypt.hash(dto.password, saltRounds);

        // Tạo user mới
        const user = await this.prisma.user.create({
            data: {
                employeeCode: dto.employeeCode,
                fullName: dto.fullName,
                email: dto.email,
                phone: dto.phone,
                passwordHash,
                role: dto.role,
                orgId: dto.orgId,
            },
            include: {
                organization: true,
            },
        });

        // Tạo ví ảo nếu là Bưu tá
        if (user.role === 'BUU_TA') {
            await this.prisma.shipperWallet.create({
                data: { userId: user.id },
            });
        }

        // Tạo JWT token
        const payload: JwtPayload = {
            sub: user.id,
            email: user.email!,
            role: user.role,
            orgId: user.orgId,
            fullName: user.fullName,
        };

        return {
            accessToken: this.jwtService.sign(payload),
            user: {
                id: user.id,
                email: user.email!,
                fullName: user.fullName,
                role: user.role,
                orgId: user.orgId,
                orgName: user.organization.name,
            },
        };
    }

    /**
     * Đăng nhập bằng Email/Password
     */
    async login(dto: LoginDto): Promise<AuthResponse> {
        const user = await this.prisma.user.findUnique({
            where: { email: dto.email },
            include: {
                organization: true,
            },
        });

        if (!user || !user.passwordHash) {
            throw new UnauthorizedException('Email hoặc mật khẩu không đúng');
        }

        if (!user.isActive) {
            throw new UnauthorizedException('Tài khoản đã bị vô hiệu hóa');
        }

        // Verify password
        const isPasswordValid = await bcrypt.compare(dto.password, user.passwordHash);
        if (!isPasswordValid) {
            throw new UnauthorizedException('Email hoặc mật khẩu không đúng');
        }

        // Update last login
        await this.prisma.user.update({
            where: { id: user.id },
            data: { lastLoginAt: new Date() },
        });

        // Tạo JWT token
        const payload: JwtPayload = {
            sub: user.id,
            email: user.email!,
            role: user.role,
            orgId: user.orgId,
            fullName: user.fullName,
        };

        return {
            accessToken: this.jwtService.sign(payload),
            user: {
                id: user.id,
                email: user.email!,
                fullName: user.fullName,
                role: user.role,
                orgId: user.orgId,
                orgName: user.organization.name,
            },
        };
    }

    /**
     * Validate user từ JWT payload
     */
    async validateUser(payload: JwtPayload) {
        const user = await this.prisma.user.findUnique({
            where: { id: payload.sub },
            select: {
                id: true,
                email: true,
                fullName: true,
                role: true,
                orgId: true,
                isActive: true,
                organization: {
                    select: {
                        id: true,
                        name: true,
                        orgType: true,
                    },
                },
            },
        });

        if (!user || !user.isActive) {
            throw new UnauthorizedException('Tài khoản không hợp lệ');
        }

        return user;
    }

    /**
     * Đổi mật khẩu
     */
    async changePassword(userId: string, oldPassword: string, newPassword: string): Promise<void> {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });

        if (!user || !user.passwordHash) {
            throw new UnauthorizedException('Người dùng không tồn tại');
        }

        const isOldPasswordValid = await bcrypt.compare(oldPassword, user.passwordHash);
        if (!isOldPasswordValid) {
            throw new UnauthorizedException('Mật khẩu cũ không đúng');
        }

        const saltRounds = 10;
        const newPasswordHash = await bcrypt.hash(newPassword, saltRounds);

        await this.prisma.user.update({
            where: { id: userId },
            data: { passwordHash: newPasswordHash },
        });
    }

    /**
     * Lấy thông tin profile
     */
    async getProfile(userId: string) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                employeeCode: true,
                fullName: true,
                email: true,
                phone: true,
                role: true,
                avatarUrl: true,
                isActive: true,
                lastLoginAt: true,
                createdAt: true,
                organization: {
                    select: {
                        id: true,
                        name: true,
                        code: true,
                        orgType: true,
                    },
                },
            },
        });

        if (!user) {
            throw new UnauthorizedException('Người dùng không tồn tại');
        }

        return user;
    }
}
