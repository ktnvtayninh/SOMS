"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubmissionService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let SubmissionService = class SubmissionService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async submitReport(taskId, userId, data) {
        const task = await this.prisma.task.findUnique({
            where: { id: taskId },
            include: { collaborators: true },
        });
        if (!task)
            throw new common_1.NotFoundException('Không tìm thấy công việc');
        const isLeader = task.leaderId === userId;
        const isCollaborator = task.collaborators.some(c => c.userId === userId);
        if (!isLeader && !isCollaborator) {
            throw new common_1.ForbiddenException('Không có quyền nộp báo cáo');
        }
        if (!['ACCEPTED', 'IN_PROGRESS'].includes(task.status)) {
            throw new common_1.BadRequestException('Trạng thái không cho phép nộp báo cáo');
        }
        const submission = await this.prisma.taskSubmission.create({
            data: {
                taskId,
                submittedById: userId,
                actualValue: data.actualValue,
                report: data.report,
                evidenceUrls: data.evidenceUrls || [],
                selfScore: data.selfScore,
            },
        });
        await this.prisma.task.update({
            where: { id: taskId },
            data: { status: 'SUBMITTED' },
        });
        return submission;
    }
    async reviewSubmission(submissionId, reviewerId, data) {
        const submission = await this.prisma.taskSubmission.findUnique({
            where: { id: submissionId },
            include: { task: true },
        });
        if (!submission)
            throw new common_1.NotFoundException('Không tìm thấy báo cáo');
        if (submission.task.assignedById !== reviewerId) {
            throw new common_1.ForbiddenException('Chỉ người giao việc mới có thể nghiệm thu');
        }
        const kpiScore = Number(submission.task.weight) * (data.completionRate / 100);
        const updatedSubmission = await this.prisma.taskSubmission.update({
            where: { id: submissionId },
            data: {
                completionRate: data.completionRate,
                reviewResult: data.reviewResult,
                leaderComment: data.leaderComment,
                reviewedById: reviewerId,
                reviewedAt: new Date(),
                kpiScore,
            },
        });
        const newStatus = data.reviewResult === 'REJECTED' ? 'IN_PROGRESS' : 'REVIEWED';
        await this.prisma.task.update({
            where: { id: submission.taskId },
            data: { status: newStatus },
        });
        return updatedSubmission;
    }
    async getPendingReviews(reviewerId) {
        return this.prisma.taskSubmission.findMany({
            where: {
                reviewedAt: null,
                task: { assignedById: reviewerId },
            },
            include: {
                task: {
                    include: {
                        category: true,
                        leader: { select: { id: true, fullName: true, avatarUrl: true } },
                    },
                },
                submittedBy: { select: { id: true, fullName: true } },
            },
            orderBy: { submittedAt: 'asc' },
        });
    }
    async calculateMonthlySummary(userId, month, year) {
        const startOfMonth = new Date(year, month - 1, 1);
        const endOfMonth = new Date(year, month, 0);
        const submissions = await this.prisma.taskSubmission.findMany({
            where: {
                submittedById: userId,
                reviewedAt: { gte: startOfMonth, lte: endOfMonth },
                reviewResult: { not: null },
            },
            include: { task: true },
        });
        const totalTasks = submissions.length;
        const completedTasks = submissions.filter(s => s.reviewResult === 'APPROVED').length;
        const totalWeight = submissions.reduce((sum, s) => sum + Number(s.task.weight), 0);
        const totalScore = submissions.reduce((sum, s) => sum + Number(s.kpiScore || 0), 0);
        const avgCompletion = totalTasks > 0
            ? submissions.reduce((sum, s) => sum + Number(s.completionRate || 0), 0) / totalTasks
            : 0;
        let grade = null;
        if (totalTasks > 0) {
            const scorePercent = (totalScore / totalWeight) * 100;
            if (scorePercent >= 90)
                grade = 'A';
            else if (scorePercent >= 75)
                grade = 'B';
            else if (scorePercent >= 60)
                grade = 'C';
            else
                grade = 'D';
        }
        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        return this.prisma.monthlyKpiSummary.upsert({
            where: {
                userId_month_year: { userId, month, year },
            },
            update: {
                totalTasks,
                completedTasks,
                totalWeight,
                totalScore,
                avgCompletion,
                grade,
                calculatedAt: new Date(),
            },
            create: {
                userId,
                orgId: user.orgId,
                month,
                year,
                totalTasks,
                completedTasks,
                totalWeight,
                totalScore,
                avgCompletion,
                grade,
            },
        });
    }
    async getUnitSummary(orgId, month, year) {
        const users = await this.prisma.user.findMany({
            where: { orgId, isActive: true },
            select: { id: true, fullName: true, employeeCode: true },
        });
        const summaries = [];
        for (const user of users) {
            let summary = await this.prisma.monthlyKpiSummary.findUnique({
                where: { userId_month_year: { userId: user.id, month, year } },
            });
            if (!summary) {
                summary = await this.calculateMonthlySummary(user.id, month, year);
            }
            summaries.push({
                ...summary,
                user,
            });
        }
        summaries.sort((a, b) => Number(b.totalScore) - Number(a.totalScore));
        const totalUsers = summaries.length;
        const gradeAB = summaries.filter(s => s.grade === 'A' || s.grade === 'B').length;
        const avgScore = totalUsers > 0
            ? summaries.reduce((sum, s) => sum + Number(s.totalScore), 0) / totalUsers
            : 0;
        const totalTasks = summaries.reduce((sum, s) => sum + s.totalTasks, 0);
        const avgCompletion = totalUsers > 0
            ? summaries.reduce((sum, s) => sum + Number(s.avgCompletion), 0) / totalUsers
            : 0;
        return {
            month,
            year,
            totalUsers,
            gradeAB,
            avgScore,
            totalTasks,
            avgCompletion,
            users: summaries,
        };
    }
};
exports.SubmissionService = SubmissionService;
exports.SubmissionService = SubmissionService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], SubmissionService);
//# sourceMappingURL=submission.service.js.map