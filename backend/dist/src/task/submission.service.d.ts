import { PrismaService } from '../prisma/prisma.service';
export declare class SubmissionService {
    private prisma;
    constructor(prisma: PrismaService);
    submitReport(taskId: string, userId: string, data: {
        actualValue?: number;
        report?: string;
        evidenceUrls?: string[];
        selfScore?: number;
    }): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        reviewedAt: Date | null;
        reviewedById: string | null;
        actualValue: import("@prisma/client/runtime/library").Decimal | null;
        submittedAt: Date;
        taskId: string;
        report: string | null;
        evidenceUrls: string[];
        selfScore: import("@prisma/client/runtime/library").Decimal | null;
        completionRate: import("@prisma/client/runtime/library").Decimal | null;
        leaderComment: string | null;
        reviewResult: import(".prisma/client").$Enums.TaskReviewResult | null;
        kpiScore: import("@prisma/client/runtime/library").Decimal | null;
        submittedById: string;
    }>;
    reviewSubmission(submissionId: string, reviewerId: string, data: {
        completionRate: number;
        reviewResult: 'APPROVED' | 'PARTIAL' | 'REJECTED';
        leaderComment?: string;
    }): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        reviewedAt: Date | null;
        reviewedById: string | null;
        actualValue: import("@prisma/client/runtime/library").Decimal | null;
        submittedAt: Date;
        taskId: string;
        report: string | null;
        evidenceUrls: string[];
        selfScore: import("@prisma/client/runtime/library").Decimal | null;
        completionRate: import("@prisma/client/runtime/library").Decimal | null;
        leaderComment: string | null;
        reviewResult: import(".prisma/client").$Enums.TaskReviewResult | null;
        kpiScore: import("@prisma/client/runtime/library").Decimal | null;
        submittedById: string;
    }>;
    getPendingReviews(reviewerId: string): Promise<({
        task: {
            category: {
                id: string;
                description: string | null;
                isActive: boolean;
                createdAt: Date;
                name: string;
                updatedAt: Date;
                orgId: string;
                targetValue: import("@prisma/client/runtime/library").Decimal | null;
                weight: import("@prisma/client/runtime/library").Decimal;
                targetWeight: import("@prisma/client/runtime/library").Decimal;
                targetUnit: string | null;
                frequency: string;
                execWeight: import("@prisma/client/runtime/library").Decimal;
                scoreRule: import(".prisma/client").$Enums.ScoreRule;
                maxScore: import("@prisma/client/runtime/library").Decimal;
                color: string;
                applicableOrgTypes: string[];
                sortOrder: number;
            };
            leader: {
                id: string;
                fullName: string;
                avatarUrl: string | null;
            };
        } & {
            id: string;
            description: string | null;
            createdAt: Date;
            code: string;
            updatedAt: Date;
            parentId: string | null;
            orgId: string;
            status: import(".prisma/client").$Enums.TaskStatus;
            title: string;
            priority: number;
            deadline: Date;
            startDate: Date;
            cycleType: import(".prisma/client").$Enums.TaskCycleType;
            assignedById: string;
            targetValue: import("@prisma/client/runtime/library").Decimal | null;
            weight: import("@prisma/client/runtime/library").Decimal;
            targetUnit: string | null;
            categoryId: string;
            targetDesc: string | null;
            leaderId: string;
        };
        submittedBy: {
            id: string;
            fullName: string;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        reviewedAt: Date | null;
        reviewedById: string | null;
        actualValue: import("@prisma/client/runtime/library").Decimal | null;
        submittedAt: Date;
        taskId: string;
        report: string | null;
        evidenceUrls: string[];
        selfScore: import("@prisma/client/runtime/library").Decimal | null;
        completionRate: import("@prisma/client/runtime/library").Decimal | null;
        leaderComment: string | null;
        reviewResult: import(".prisma/client").$Enums.TaskReviewResult | null;
        kpiScore: import("@prisma/client/runtime/library").Decimal | null;
        submittedById: string;
    })[]>;
    calculateMonthlySummary(userId: string, month: number, year: number): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        orgId: string;
        userId: string;
        year: number;
        month: number;
        approvedById: string | null;
        approvedAt: Date | null;
        totalTasks: number;
        completedTasks: number;
        totalWeight: import("@prisma/client/runtime/library").Decimal;
        totalScore: import("@prisma/client/runtime/library").Decimal;
        avgCompletion: import("@prisma/client/runtime/library").Decimal;
        grade: import(".prisma/client").$Enums.KpiGrade | null;
        bonusPercent: import("@prisma/client/runtime/library").Decimal | null;
        calculatedAt: Date;
    }>;
    getUnitSummary(orgId: string, month: number, year: number): Promise<{
        month: number;
        year: number;
        totalUsers: number;
        gradeAB: number;
        avgScore: number;
        totalTasks: number;
        avgCompletion: number;
        users: {
            user: {
                id: string;
                employeeCode: string;
                fullName: string;
            };
            id: string;
            createdAt: Date;
            updatedAt: Date;
            orgId: string;
            userId: string;
            year: number;
            month: number;
            approvedById: string | null;
            approvedAt: Date | null;
            totalTasks: number;
            completedTasks: number;
            totalWeight: import("@prisma/client/runtime/library").Decimal;
            totalScore: import("@prisma/client/runtime/library").Decimal;
            avgCompletion: import("@prisma/client/runtime/library").Decimal;
            grade: import(".prisma/client").$Enums.KpiGrade | null;
            bonusPercent: import("@prisma/client/runtime/library").Decimal | null;
            calculatedAt: Date;
        }[];
    }>;
}
