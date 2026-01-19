import { IsEmail, IsNotEmpty, IsString, MinLength, IsOptional, IsEnum, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';

export class CreateUserDto {
    @ApiProperty({ example: 'NV001', description: 'Mã nhân viên' })
    @IsString()
    @IsNotEmpty({ message: 'Mã nhân viên không được để trống' })
    employeeCode: string;

    @ApiProperty({ example: 'Nguyễn Văn A', description: 'Họ tên đầy đủ' })
    @IsString()
    @IsNotEmpty({ message: 'Họ tên không được để trống' })
    fullName: string;

    @ApiProperty({ example: 'user@tayninh.post.vn', description: 'Email' })
    @IsEmail({}, { message: 'Email không hợp lệ' })
    @IsNotEmpty({ message: 'Email không được để trống' })
    email: string;

    @ApiProperty({ example: '0901234567', description: 'Số điện thoại', required: false })
    @IsString()
    @IsOptional()
    phone?: string;

    @ApiProperty({ example: 'password123', description: 'Mật khẩu' })
    @IsString()
    @IsNotEmpty({ message: 'Mật khẩu không được để trống' })
    @MinLength(6, { message: 'Mật khẩu phải có ít nhất 6 ký tự' })
    password: string;

    @ApiProperty({ enum: UserRole, example: 'BUU_TA', description: 'Vai trò' })
    @IsEnum(UserRole, { message: 'Vai trò không hợp lệ' })
    @IsNotEmpty({ message: 'Vai trò không được để trống' })
    role: UserRole;

    @ApiProperty({ example: 'uuid-org-id', description: 'ID đơn vị' })
    @IsUUID('4', { message: 'ID đơn vị không hợp lệ' })
    @IsNotEmpty({ message: 'Đơn vị không được để trống' })
    orgId: string;

    @ApiProperty({ example: 'Chuyên viên', description: 'Chức danh', required: false })
    @IsString()
    @IsOptional()
    jobTitle?: string;
}
