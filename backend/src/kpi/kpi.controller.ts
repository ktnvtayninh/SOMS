import { Controller, Get, Post, Body, Param, UseGuards, Request, Put, Query } from '@nestjs/common';
import { KpiService } from './kpi.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('KPI - Digital Governance')
@Controller('kpi')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class KpiController {
    constructor(private readonly kpiService: KpiService) { }

    @Get('pending-explanations')
    @Roles('ADMIN', 'TRUONG_BCVH', 'LANH_DAO_TTVH')
    @ApiOperation({ summary: 'Lấy danh sách giải trình chờ duyệt' })
    async getPendingExplanations(@Request() req: any) {
        // Giả sử user có orgId trong token hoặc lấy từ DB. 
        // Đơn giản hóa: lấy pending của Org user đang thuộc về.
        // Cần lấy user full info để biết OrgId nếu trong req.user không đủ.
        return this.kpiService.getPendingExplanations(req.user.orgId);
    }

    @Get('my-status')
    @ApiOperation({ summary: 'Lấy trạng thái KPI hiện tại của user' })
    async getMyStatus(@Request() req: any) {
        return this.kpiService.getCurrentKpiStatus(req.user.id);
    }

    @Post('confirm')
    @ApiOperation({ summary: 'Xác nhận KPI' })
    async confirm(@Request() req: any, @Body() body: { kpiId: string }) {
        return this.kpiService.confirmKpi(req.user.id, body.kpiId);
    }

    @Post('explain')
    @ApiOperation({ summary: 'Gửi giải trình khi bị khóa' })
    async explain(@Request() req: any, @Body() body: { kpiId: string; content: string }) {
        return this.kpiService.submitExplanation(req.user.id, body.kpiId, body.content);
    }

    @Put('approve/:id')
    @Roles('ADMIN', 'TRUONG_BCVH', 'LANH_DAO_TTVH')
    @ApiOperation({ summary: 'Duyệt giải trình (Mở khóa)' })
    async approve(@Request() req: any, @Param('id') id: string, @Body() body: { approved: boolean }) {
        return this.kpiService.approveExplanation(req.user.id, id, body.approved);
    }

    // Endpoint test để giao KPI nhanh
    @Get('org-kpis')
    @Roles('ADMIN', 'TRUONG_BCVH', 'LANH_DAO_TTVH', 'PHO_BCVH') // Managers
    @ApiOperation({ summary: 'Lấy danh sách KPI của nhân viên trong đơn vị' })
    async getOrgKpis(
        @Request() req: any,
        @Query('month') month?: number,
        @Query('year') year?: number
    ) {
        const m = month ? Number(month) : new Date().getMonth() + 1;
        const y = year ? Number(year) : new Date().getFullYear();

        // Với Admin có thể truyền orgId qua query, nhưng ở đây ta care theo org của user login
        // Nếu req.user.orgId không có (VD admin ko thuộc org nào??), cần xử lý thêm.
        // Giả sử logic authorization đảm bảo user manager luôn có orgId.
        return this.kpiService.getOrgKpis(req.user.orgId, m, y);
    }

    @Post('assign')
    @Roles('ADMIN', 'TRUONG_BCVH', 'LANH_DAO_TTVH', 'PHO_BCVH')
    @ApiOperation({ summary: 'Giao hoặc cập nhật KPI cho nhân viên' })
    async assignKpi(@Body() body: { userId: string; month: number; year: number; volume: number; revenue: number }) {
        return this.kpiService.assignKpi(body.userId, body.month, body.year, body.volume, body.revenue);
    }

    // =====================================================
    // ENTERPRISE KPI SYSTEM - CYCLES
    // =====================================================

    @Post('cycles')
    @Roles('ADMIN', 'LANH_DAO_TTVH', 'TRUONG_BCVH')
    @ApiOperation({ summary: 'Tạo chu kỳ KPI mới' })
    async createCycle(@Request() req: any, @Body() body: {
        name: string;
        cycleType: 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY';
        startDate: string;
        endDate: string;
        assignmentDeadline: string;
        acceptanceDeadline: string;
        evaluationDeadline: string;
        reviewDeadline: string;
        description?: string;
    }) {
        return this.kpiService.createCycle({
            ...body,
            startDate: new Date(body.startDate),
            endDate: new Date(body.endDate),
            assignmentDeadline: new Date(body.assignmentDeadline),
            acceptanceDeadline: new Date(body.acceptanceDeadline),
            evaluationDeadline: new Date(body.evaluationDeadline),
            reviewDeadline: new Date(body.reviewDeadline),
            orgId: req.user.orgId,
            createdById: req.user.id
        });
    }

    @Get('cycles')
    @Roles('ADMIN', 'LANH_DAO_TTVH', 'TRUONG_BCVH', 'PHO_BCVH')
    @ApiOperation({ summary: 'Lấy danh sách chu kỳ KPI' })
    async getCycles(@Request() req: any, @Query('status') status?: 'DRAFT' | 'ACTIVE' | 'CLOSED') {
        return this.kpiService.getCycles(req.user.orgId, status);
    }

    @Get('cycles/:id')
    @ApiOperation({ summary: 'Lấy chi tiết chu kỳ KPI' })
    async getCycleById(@Param('id') id: string) {
        return this.kpiService.getCycleById(id);
    }

    @Put('cycles/:id/status')
    @Roles('ADMIN', 'LANH_DAO_TTVH', 'TRUONG_BCVH')
    @ApiOperation({ summary: 'Cập nhật trạng thái chu kỳ' })
    async updateCycleStatus(@Param('id') id: string, @Body() body: { status: 'DRAFT' | 'ACTIVE' | 'CLOSED' }) {
        return this.kpiService.updateCycleStatus(id, body.status);
    }

    // =====================================================
    // ENTERPRISE KPI SYSTEM - ASSIGNMENTS
    // =====================================================

    @Post('assignments')
    @Roles('ADMIN', 'LANH_DAO_TTVH', 'TRUONG_BCVH', 'PHO_BCVH')
    @ApiOperation({ summary: 'Giao KPI cho nhân viên trong chu kỳ' })
    async createAssignment(@Request() req: any, @Body() body: {
        cycleId: string;
        userId: string;
        targets: Array<{
            name: string;
            description?: string;
            targetValue: number;
            unit: string;
            weight: number;
        }>;
    }) {
        return this.kpiService.createAssignment({
            ...body,
            assignedById: req.user.id
        });
    }

    @Get('assignments/my')
    @ApiOperation({ summary: 'Lấy danh sách KPI của tôi' })
    async getMyAssignments(@Request() req: any, @Query('cycleId') cycleId?: string) {
        return this.kpiService.getMyAssignments(req.user.id, cycleId);
    }

    @Get('assignments/:id')
    @ApiOperation({ summary: 'Lấy chi tiết KPI assignment' })
    async getAssignmentById(@Param('id') id: string) {
        return this.kpiService.getAssignmentById(id);
    }

    @Post('assignments/:id/accept')
    @ApiOperation({ summary: 'Chấp nhận KPI được giao' })
    async acceptAssignment(@Request() req: any, @Param('id') id: string) {
        return this.kpiService.acceptAssignment(id, req.user.id);
    }

    @Post('assignments/:id/reject')
    @ApiOperation({ summary: 'Từ chối KPI được giao (cần lý do)' })
    async rejectAssignment(@Request() req: any, @Param('id') id: string, @Body() body: { reason: string }) {
        return this.kpiService.rejectAssignment(id, req.user.id, body.reason);
    }

    @Post('assignments/:id/start')
    @ApiOperation({ summary: 'Bắt đầu thực hiện KPI' })
    async startProgress(@Request() req: any, @Param('id') id: string) {
        return this.kpiService.startProgress(id, req.user.id);
    }

    // =====================================================
    // ENTERPRISE KPI SYSTEM - TARGETS & EVALUATION
    // =====================================================

    @Put('targets/:id/progress')
    @ApiOperation({ summary: 'Cập nhật tiến độ mục tiêu' })
    async updateTargetProgress(@Request() req: any, @Param('id') id: string, @Body() body: { actualValue: number }) {
        return this.kpiService.updateTargetProgress(id, req.user.id, body.actualValue);
    }

    @Post('assignments/:id/self-evaluate')
    @ApiOperation({ summary: 'Tự đánh giá KPI' })
    async selfEvaluate(@Request() req: any, @Param('id') id: string, @Body() body: {
        note: string;
        targetScores: Array<{ targetId: string; score: number; note?: string }>;
    }) {
        return this.kpiService.selfEvaluate(id, req.user.id, body);
    }

    @Post('assignments/:id/review')
    @Roles('ADMIN', 'LANH_DAO_TTVH', 'TRUONG_BCVH', 'PHO_BCVH')
    @ApiOperation({ summary: 'Lãnh đạo review và chấm điểm KPI' })
    async reviewAssignment(@Request() req: any, @Param('id') id: string, @Body() body: {
        note: string;
        targetScores: Array<{ targetId: string; score: number; note?: string }>;
    }) {
        return this.kpiService.reviewAssignment(id, req.user.id, body);
    }

    @Post('assignments/:id/close')
    @Roles('ADMIN', 'LANH_DAO_TTVH', 'TRUONG_BCVH')
    @ApiOperation({ summary: 'Đóng KPI assignment' })
    async closeAssignment(@Param('id') id: string) {
        return this.kpiService.closeAssignment(id);
    }
}
