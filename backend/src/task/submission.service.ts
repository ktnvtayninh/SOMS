import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TaskReviewResult, KpiGrade } from '@prisma/client';

@Injectable()
export class SubmissionService {
    constructor(private prisma: PrismaService) { }

    // ==================== SUBMIT REPORT ====================

    async submitReport(taskId: string, userId: string, data: {
        actualValue?: number;
        report?: string;
        evidenceUrls?: string[];
        selfScore?: number;
    }) {
        const task = await this.prisma.task.findUnique({
            where: { id: taskId },
            include: { collaborators: true },
        });
        if (!task) throw new NotFoundException('Không tìm thấy công việc');

        // Check permission
        const isLeader = task.leaderId === userId;
        const isCollaborator = task.collaborators.some(c => c.userId === userId);
        if (!isLeader && !isCollaborator) {
            throw new ForbiddenException('Không có quyền nộp báo cáo');
        }

        if (!['ACCEPTED', 'IN_PROGRESS'].includes(task.status)) {
            throw new BadRequestException('Trạng thái không cho phép nộp báo cáo');
        }

        // Create submission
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

        // Update task status
        await this.prisma.task.update({
            where: { id: taskId },
            data: { status: 'SUBMITTED' },
        });

        return submission;
    }

    // ==================== REVIEW & SCORING ====================

    async reviewSubmission(submissionId: string, reviewerId: string, data: {
        completionRate: number; // 0-100
        reviewResult: 'APPROVED' | 'PARTIAL' | 'REJECTED';
        leaderComment?: string;
    }) {
        const submission = await this.prisma.taskSubmission.findUnique({
            where: { id: submissionId },
            include: { task: true },
        });
        if (!submission) throw new NotFoundException('Không tìm thấy báo cáo');

        // Check permission
        if (submission.task.assignedById !== reviewerId) {
            throw new ForbiddenException('Chỉ người giao việc mới có thể nghiệm thu');
        }

        // Calculate KPI score: weight × (completionRate / 100)
        const kpiScore = Number(submission.task.weight) * (data.completionRate / 100);

        // Update submission
        const updatedSubmission = await this.prisma.taskSubmission.update({
            where: { id: submissionId },
            data: {
                completionRate: data.completionRate,
                reviewResult: data.reviewResult as TaskReviewResult,
                leaderComment: data.leaderComment,
                reviewedById: reviewerId,
                reviewedAt: new Date(),
                kpiScore,
            },
        });

        // Update task status
        const newStatus = data.reviewResult === 'REJECTED' ? 'IN_PROGRESS' : 'REVIEWED';
        await this.prisma.task.update({
            where: { id: submission.taskId },
            data: { status: newStatus },
        });

        return updatedSubmission;
    }

    // ==================== GET PENDING REVIEWS ====================

    async getPendingReviews(reviewerId: string) {
        // Get tasks assigned by this user that have submissions pending review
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

    // ==================== MONTHLY SUMMARY ====================

    async calculateMonthlySummary(userId: string, month: number, year: number) {
        const startOfMonth = new Date(year, month - 1, 1);
        const endOfMonth = new Date(year, month, 0);

        // Get all reviewed submissions for this user in this month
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

        // Calculate grade
        let grade: KpiGrade | null = null;
        if (totalTasks > 0) {
            const scorePercent = (totalScore / totalWeight) * 100;
            if (scorePercent >= 90) grade = 'A';
            else if (scorePercent >= 75) grade = 'B';
            else if (scorePercent >= 60) grade = 'C';
            else grade = 'D';
        }

        // Get user's org
        const user = await this.prisma.user.findUnique({ where: { id: userId } });

        // Upsert summary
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
                orgId: user!.orgId,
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

    // ==================== UNIT SUMMARY ====================

    async getUnitSummary(orgId: string, month: number, year: number) {
        // Get or calculate summaries for all users in org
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

        // Sort by totalScore descending
        summaries.sort((a, b) => Number(b.totalScore) - Number(a.totalScore));

        // Calculate unit stats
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
}
