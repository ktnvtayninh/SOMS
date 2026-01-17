import {
    Controller,
    Get,
    Post,
    Put,
    Delete,
    Param,
    Body,
    Query,
    UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '@prisma/client';
import { WorkCategoryService } from './work-category.service';
import { TaskService } from './task.service';
import { SubmissionService } from './submission.service';

@ApiTags('Quản lý Công việc')
@Controller('tasks')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class TaskController {
    constructor(
        private categoryService: WorkCategoryService,
        private taskService: TaskService,
        private submissionService: SubmissionService,
    ) { }

    // ==================== WORK CATEGORIES ====================

    @Get('categories')
    @ApiOperation({ summary: 'Lấy danh sách loại công việc' })
    @ApiQuery({ name: 'orgId', required: false })
    async getCategories(@Query('orgId') orgId?: string) {
        return this.categoryService.getCategories(orgId);
    }

    @Get('categories/stats')
    @UseGuards(RolesGuard)
    @Roles(UserRole.LANH_DAO_TTVH, UserRole.CHUYEN_VIEN_TTVH, UserRole.TRUONG_BCVH)
    @ApiOperation({ summary: 'Thống kê danh mục công việc' })
    async getCategoryStats(@CurrentUser('orgId') orgId: string) {
        return this.categoryService.getCategoryStats(orgId);
    }

    @Get('categories/:id')
    @ApiOperation({ summary: 'Chi tiết loại công việc' })
    async getCategory(@Param('id') id: string) {
        return this.categoryService.getCategory(id);
    }

    @Post('categories')
    @UseGuards(RolesGuard)
    @Roles(UserRole.LANH_DAO_TTVH, UserRole.CHUYEN_VIEN_TTVH)
    @ApiOperation({ summary: 'Tạo loại công việc mới' })
    async createCategory(
        @CurrentUser('orgId') orgId: string,
        @Body() body: {
            name: string;
            description?: string;
            weight?: number;
            color?: string;
            scoreRule?: string;
        },
    ) {
        return this.categoryService.createCategory({ ...body, orgId });
    }

    @Put('categories/:id')
    @UseGuards(RolesGuard)
    @Roles(UserRole.LANH_DAO_TTVH, UserRole.CHUYEN_VIEN_TTVH)
    @ApiOperation({ summary: 'Cập nhật loại công việc' })
    async updateCategory(
        @Param('id') id: string,
        @Body() body: {
            name?: string;
            description?: string;
            weight?: number;
            color?: string;
            scoreRule?: string;
            sortOrder?: number;
        },
    ) {
        return this.categoryService.updateCategory(id, body);
    }

    @Delete('categories/:id')
    @UseGuards(RolesGuard)
    @Roles(UserRole.LANH_DAO_TTVH)
    @ApiOperation({ summary: 'Xóa loại công việc' })
    async deleteCategory(@Param('id') id: string) {
        return this.categoryService.deleteCategory(id);
    }

    // ==================== TASKS ====================

    @Get()
    @ApiOperation({ summary: 'Lấy danh sách công việc' })
    @ApiQuery({ name: 'status', required: false })
    @ApiQuery({ name: 'categoryId', required: false })
    @ApiQuery({ name: 'leaderId', required: false })
    async getTasks(
        @CurrentUser('orgId') orgId: string,
        @Query('status') status?: string,
        @Query('categoryId') categoryId?: string,
        @Query('leaderId') leaderId?: string,
    ) {
        return this.taskService.getTasks({
            orgId,
            status,
            categoryId,
            leaderId,
            parentId: null, // Only root tasks
        });
    }

    @Get('my')
    @ApiOperation({ summary: 'Việc của tôi' })
    @ApiQuery({ name: 'status', required: false })
    @ApiQuery({ name: 'month', required: false })
    @ApiQuery({ name: 'year', required: false })
    async getMyTasks(
        @CurrentUser('id') userId: string,
        @Query('status') status?: string,
        @Query('month') month?: string,
        @Query('year') year?: string,
    ) {
        return this.taskService.getMyTasks(userId, {
            status,
            month: month ? parseInt(month, 10) : undefined,
            year: year ? parseInt(year, 10) : undefined,
        });
    }

    @Get('stats')
    @UseGuards(RolesGuard)
    @Roles(UserRole.LANH_DAO_TTVH, UserRole.CHUYEN_VIEN_TTVH, UserRole.TRUONG_BCVH)
    @ApiOperation({ summary: 'Thống kê công việc' })
    @ApiQuery({ name: 'month', required: false })
    @ApiQuery({ name: 'year', required: false })
    async getTaskStats(
        @CurrentUser('orgId') orgId: string,
        @Query('month') month?: string,
        @Query('year') year?: string,
    ) {
        return this.taskService.getTaskStats(
            orgId,
            month ? parseInt(month, 10) : undefined,
            year ? parseInt(year, 10) : undefined,
        );
    }

    @Get(':id')
    @ApiOperation({ summary: 'Chi tiết công việc' })
    async getTask(@Param('id') id: string) {
        return this.taskService.getTask(id);
    }

    @Post()
    @UseGuards(RolesGuard)
    @Roles(UserRole.LANH_DAO_TTVH, UserRole.CHUYEN_VIEN_TTVH, UserRole.TRUONG_BCVH, UserRole.PHO_BCVH)
    @ApiOperation({ summary: 'Tạo công việc mới' })
    async createTask(
        @CurrentUser('id') userId: string,
        @CurrentUser('orgId') orgId: string,
        @Body() body: {
            title: string;
            description?: string;
            categoryId: string;
            weight: number;
            targetValue?: number;
            targetUnit?: string;
            targetDesc?: string;
            startDate: string;
            deadline: string;
            cycleType?: string;
            leaderId: string;
            priority?: number;
        },
    ) {
        return this.taskService.createTask({
            ...body,
            startDate: new Date(body.startDate),
            deadline: new Date(body.deadline),
            assignedById: userId,
            orgId,
        });
    }

    @Put(':id')
    @ApiOperation({ summary: 'Cập nhật công việc' })
    async updateTask(
        @Param('id') id: string,
        @CurrentUser('id') userId: string,
        @Body() body: {
            title?: string;
            description?: string;
            weight?: number;
            targetValue?: number;
            targetUnit?: string;
            targetDesc?: string;
            deadline?: string;
            priority?: number;
        },
    ) {
        return this.taskService.updateTask(id, userId, {
            ...body,
            deadline: body.deadline ? new Date(body.deadline) : undefined,
        });
    }

    @Post(':id/accept')
    @ApiOperation({ summary: 'Chấp nhận công việc' })
    async acceptTask(
        @Param('id') id: string,
        @CurrentUser('id') userId: string,
    ) {
        return this.taskService.acceptTask(id, userId);
    }

    @Post(':id/start')
    @ApiOperation({ summary: 'Bắt đầu công việc' })
    async startTask(
        @Param('id') id: string,
        @CurrentUser('id') userId: string,
    ) {
        return this.taskService.startTask(id, userId);
    }

    // ==================== SUBTASKS ====================

    @Post(':id/subtasks')
    @ApiOperation({ summary: 'Tạo việc con' })
    async createSubTask(
        @Param('id') parentId: string,
        @CurrentUser('id') userId: string,
        @Body() body: {
            title: string;
            description?: string;
            weight: number;
            targetValue?: number;
            targetUnit?: string;
            leaderId: string;
            deadline: string;
        },
    ) {
        return this.taskService.createSubTask(parentId, userId, {
            ...body,
            deadline: new Date(body.deadline),
        });
    }

    // ==================== COLLABORATORS ====================

    @Post(':id/collaborators')
    @ApiOperation({ summary: 'Thêm người phối hợp' })
    async addCollaborator(
        @Param('id') taskId: string,
        @CurrentUser('id') userId: string,
        @Body() body: {
            collaboratorId: string;
            weight: number;
            note?: string;
        },
    ) {
        return this.taskService.addCollaborator(taskId, userId, body);
    }

    @Delete(':id/collaborators/:collaboratorId')
    @ApiOperation({ summary: 'Xóa người phối hợp' })
    async removeCollaborator(
        @Param('id') taskId: string,
        @Param('collaboratorId') collaboratorId: string,
        @CurrentUser('id') userId: string,
    ) {
        return this.taskService.removeCollaborator(taskId, collaboratorId, userId);
    }

    // ==================== SUBMISSIONS ====================

    @Post(':id/submit')
    @ApiOperation({ summary: 'Nộp báo cáo công việc' })
    async submitReport(
        @Param('id') taskId: string,
        @CurrentUser('id') userId: string,
        @Body() body: {
            actualValue?: number;
            report?: string;
            evidenceUrls?: string[];
            selfScore?: number;
        },
    ) {
        return this.submissionService.submitReport(taskId, userId, body);
    }

    @Get('reviews/pending')
    @UseGuards(RolesGuard)
    @Roles(UserRole.LANH_DAO_TTVH, UserRole.CHUYEN_VIEN_TTVH, UserRole.TRUONG_BCVH, UserRole.PHO_BCVH)
    @ApiOperation({ summary: 'Danh sách chờ nghiệm thu' })
    async getPendingReviews(@CurrentUser('id') userId: string) {
        return this.submissionService.getPendingReviews(userId);
    }

    @Post('submissions/:submissionId/review')
    @UseGuards(RolesGuard)
    @Roles(UserRole.LANH_DAO_TTVH, UserRole.CHUYEN_VIEN_TTVH, UserRole.TRUONG_BCVH, UserRole.PHO_BCVH)
    @ApiOperation({ summary: 'Nghiệm thu & Chấm điểm' })
    async reviewSubmission(
        @Param('submissionId') submissionId: string,
        @CurrentUser('id') userId: string,
        @Body() body: {
            completionRate: number;
            reviewResult: 'APPROVED' | 'PARTIAL' | 'REJECTED';
            leaderComment?: string;
        },
    ) {
        return this.submissionService.reviewSubmission(submissionId, userId, body);
    }

    // ==================== REPORTS ====================

    @Get('reports/monthly')
    @ApiOperation({ summary: 'Báo cáo KPI cá nhân tháng' })
    @ApiQuery({ name: 'month', required: true })
    @ApiQuery({ name: 'year', required: true })
    async getMonthlyReport(
        @CurrentUser('id') userId: string,
        @Query('month') month: string,
        @Query('year') year: string,
    ) {
        return this.submissionService.calculateMonthlySummary(
            userId,
            parseInt(month, 10),
            parseInt(year, 10),
        );
    }

    @Get('reports/unit')
    @UseGuards(RolesGuard)
    @Roles(UserRole.LANH_DAO_TTVH, UserRole.CHUYEN_VIEN_TTVH, UserRole.TRUONG_BCVH)
    @ApiOperation({ summary: 'Tổng hợp KPI đơn vị' })
    @ApiQuery({ name: 'month', required: true })
    @ApiQuery({ name: 'year', required: true })
    async getUnitReport(
        @CurrentUser('orgId') orgId: string,
        @Query('month') month: string,
        @Query('year') year: string,
    ) {
        return this.submissionService.getUnitSummary(
            orgId,
            parseInt(month, 10),
            parseInt(year, 10),
        );
    }
}
