import { IsEmail, IsString, IsOptional, IsEnum, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';

export class UpdateUserDto {
    @ApiProperty({ example: 'Nguyễn Văn A', description: 'Họ tên đầy đủ', required: false })
    @IsString()
    @IsOptional()
    fullName?: string;

    @ApiProperty({ example: 'user@tayninh.post.vn', description: 'Email', required: false })
    @IsEmail({}, { message: 'Email không hợp lệ' })
    @IsOptional()
    email?: string;

    @ApiProperty({ example: '0901234567', description: 'Số điện thoại', required: false })
    @IsString()
    @IsOptional()
    phone?: string;

    @ApiProperty({ enum: UserRole, example: 'BUU_TA', description: 'Vai trò', required: false })
    @IsEnum(UserRole, { message: 'Vai trò không hợp lệ' })
    @IsOptional()
    role?: UserRole;

    @ApiProperty({ example: 'uuid-org-id', description: 'ID đơn vị', required: false })
    @IsUUID('4', { message: 'ID đơn vị không hợp lệ' })
    @IsOptional()
    orgId?: string;

    @ApiProperty({ example: true, description: 'Trạng thái hoạt động', required: false })
    @IsOptional()
    isActive?: boolean;

    @ApiProperty({ example: 'Chuyên viên', description: 'Chức danh', required: false })
    @IsString()
    @IsOptional()
    jobTitle?: string;

    @ApiProperty({ example: 'password123', description: 'Mật khẩu mới', required: false })
    @IsString()
    @IsOptional()
    password?: string;
}
