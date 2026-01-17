import {
    Controller,
    Post,
    Body,
    Get,
    UseGuards,
    Request,
    HttpCode,
    HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AuthService, AuthResponse } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { Roles } from './decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('Xác thực')
@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) { }

    @Post('login')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: 'Đăng nhập bằng Email/Password' })
    @ApiResponse({ status: 200, description: 'Đăng nhập thành công' })
    @ApiResponse({ status: 401, description: 'Thông tin đăng nhập không đúng' })
    async login(@Body() dto: LoginDto): Promise<AuthResponse> {
        return this.authService.login(dto);
    }

    @Post('register')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.LANH_DAO_TTVH, UserRole.CHUYEN_VIEN_TTVH)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Đăng ký tài khoản mới (Chỉ Admin)' })
    @ApiResponse({ status: 201, description: 'Đăng ký thành công' })
    @ApiResponse({ status: 409, description: 'Email hoặc mã nhân viên đã tồn tại' })
    async register(@Body() dto: RegisterDto): Promise<AuthResponse> {
        return this.authService.register(dto);
    }

    @Get('profile')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Lấy thông tin profile người dùng' })
    @ApiResponse({ status: 200, description: 'Thông tin profile' })
    async getProfile(@Request() req: any) {
        return this.authService.getProfile(req.user.id);
    }

    @Post('change-password')
    @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.OK)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Đổi mật khẩu' })
    @ApiResponse({ status: 200, description: 'Đổi mật khẩu thành công' })
    @ApiResponse({ status: 401, description: 'Mật khẩu cũ không đúng' })
    async changePassword(
        @Request() req: any,
        @Body() dto: ChangePasswordDto,
    ): Promise<{ message: string }> {
        await this.authService.changePassword(req.user.id, dto.oldPassword, dto.newPassword);
        return { message: 'Đổi mật khẩu thành công' };
    }
}
