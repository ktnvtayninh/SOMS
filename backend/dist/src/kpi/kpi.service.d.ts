import { PrismaService } from '../prisma/prisma.service';
export declare class KpiService {
    private prisma;
    constructor(prisma: PrismaService);
    getPendingExplanations(uniqueOrgId: string): Promise<({
        user: {
            id: string;
            organization: {
                name: string;
            };
            employeeCode: string;
            fullName: string;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        year: number;
        isConfirmed: boolean;
        confirmedAt: Date | null;
        month: number;
        targetVolume: number;
        targetRevenue: import("@prisma/client/runtime/library").Decimal;
        isLocked: boolean;
        lockedAt: Date | null;
        explanation: string | null;
        explanationStatus: import(".prisma/client").$Enums.ExplanationStatus;
        approvedById: string | null;
        approvedAt: Date | null;
    })[]>;
    getCurrentKpiStatus(userId: string): Promise<{
        status: string;
        kpi?: undefined;
    } | {
        status: string;
        kpi: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            year: number;
            isConfirmed: boolean;
            confirmedAt: Date | null;
            month: number;
            targetVolume: number;
            targetRevenue: import("@prisma/client/runtime/library").Decimal;
            isLocked: boolean;
            lockedAt: Date | null;
            explanation: string | null;
            explanationStatus: import(".prisma/client").$Enums.ExplanationStatus;
            approvedById: string | null;
            approvedAt: Date | null;
        };
    }>;
    confirmKpi(userId: string, kpiId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        year: number;
        isConfirmed: boolean;
        confirmedAt: Date | null;
        month: number;
        targetVolume: number;
        targetRevenue: import("@prisma/client/runtime/library").Decimal;
        isLocked: boolean;
        lockedAt: Date | null;
        explanation: string | null;
        explanationStatus: import(".prisma/client").$Enums.ExplanationStatus;
        approvedById: string | null;
        approvedAt: Date | null;
    }>;
    submitExplanation(userId: string, kpiId: string, content: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        year: number;
        isConfirmed: boolean;
        confirmedAt: Date | null;
        month: number;
        targetVolume: number;
        targetRevenue: import("@prisma/client/runtime/library").Decimal;
        isLocked: boolean;
        lockedAt: Date | null;
        explanation: string | null;
        explanationStatus: import(".prisma/client").$Enums.ExplanationStatus;
        approvedById: string | null;
        approvedAt: Date | null;
    }>;
    approveExplanation(managerId: string, kpiId: string, approved: boolean): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        year: number;
        isConfirmed: boolean;
        confirmedAt: Date | null;
        month: number;
        targetVolume: number;
        targetRevenue: import("@prisma/client/runtime/library").Decimal;
        isLocked: boolean;
        lockedAt: Date | null;
        explanation: string | null;
        explanationStatus: import(".prisma/client").$Enums.ExplanationStatus;
        approvedById: string | null;
        approvedAt: Date | null;
    }>;
    getOrgKpis(orgId: string, month: number, year: number): Promise<{
        user: {
            id: string;
            fullName: string;
            employeeCode: string;
            role: import(".prisma/client").$Enums.UserRole;
            avatar: string | null;
        };
        kpi: {
            id: string;
            targetVolume: number;
            targetRevenue: import("@prisma/client/runtime/library").Decimal;
            isConfirmed: boolean;
            isLocked: boolean;
            explanationStatus: import(".prisma/client").$Enums.ExplanationStatus;
        } | null;
    }[]>;
    assignKpi(userId: string, month: number, year: number, volume: number, revenue: number): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        year: number;
        isConfirmed: boolean;
        confirmedAt: Date | null;
        month: number;
        targetVolume: number;
        targetRevenue: import("@prisma/client/runtime/library").Decimal;
        isLocked: boolean;
        lockedAt: Date | null;
        explanation: string | null;
        explanationStatus: import(".prisma/client").$Enums.ExplanationStatus;
        approvedById: string | null;
        approvedAt: Date | null;
    }>;
    createCycle(data: {
        name: string;
        cycleType: 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY';
        startDate: Date;
        endDate: Date;
        assignmentDeadline: Date;
        acceptanceDeadline: Date;
        evaluationDeadline: Date;
        reviewDeadline: Date;
        orgId: string;
        createdById: string;
        description?: string;
    }): Promise<{
        id: string;
        description: string | null;
        createdAt: Date;
        name: string;
        updatedAt: Date;
        orgId: string;
        createdById: string | null;
        status: import(".prisma/client").$Enums.KpiCycleStatus;
        startDate: Date;
        endDate: Date;
        cycleType: import(".prisma/client").$Enums.KpiCycleType;
        assignmentDeadline: Date;
        acceptanceDeadline: Date;
        evaluationDeadline: Date;
        reviewDeadline: Date;
    }>;
    getCycles(orgId: string, status?: 'DRAFT' | 'ACTIVE' | 'CLOSED'): Promise<({
        createdBy: {
            fullName: string;
        } | null;
        _count: {
            assignments: number;
        };
    } & {
        id: string;
        description: string | null;
        createdAt: Date;
        name: string;
        updatedAt: Date;
        orgId: string;
        createdById: string | null;
        status: import(".prisma/client").$Enums.KpiCycleStatus;
        startDate: Date;
        endDate: Date;
        cycleType: import(".prisma/client").$Enums.KpiCycleType;
        assignmentDeadline: Date;
        acceptanceDeadline: Date;
        evaluationDeadline: Date;
        reviewDeadline: Date;
    })[]>;
    getCycleById(id: string): Promise<{
        organization: {
            name: string;
        };
        createdBy: {
            fullName: string;
        } | null;
        assignments: ({
            user: {
                id: string;
                employeeCode: string;
                fullName: string;
                role: import(".prisma/client").$Enums.UserRole;
            };
            _count: {
                targets: number;
            };
            targets: {
                id: string;
                description: string | null;
                createdAt: Date;
                name: string;
                updatedAt: Date;
                targetValue: import("@prisma/client/runtime/library").Decimal;
                unit: string;
                weight: import("@prisma/client/runtime/library").Decimal;
                actualValue: import("@prisma/client/runtime/library").Decimal | null;
                score: import("@prisma/client/runtime/library").Decimal | null;
                evaluationNote: string | null;
                assignmentId: string;
            }[];
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: import(".prisma/client").$Enums.KpiAssignmentStatus;
            userId: string;
            assignedAt: Date;
            acceptedAt: Date | null;
            rejectionReason: string | null;
            selfEvaluationNote: string | null;
            selfEvaluatedAt: Date | null;
            reviewNote: string | null;
            reviewedAt: Date | null;
            overallScore: import("@prisma/client/runtime/library").Decimal | null;
            cycleId: string;
            assignedById: string;
            reviewedById: string | null;
        })[];
    } & {
        id: string;
        description: string | null;
        createdAt: Date;
        name: string;
        updatedAt: Date;
        orgId: string;
        createdById: string | null;
        status: import(".prisma/client").$Enums.KpiCycleStatus;
        startDate: Date;
        endDate: Date;
        cycleType: import(".prisma/client").$Enums.KpiCycleType;
        assignmentDeadline: Date;
        acceptanceDeadline: Date;
        evaluationDeadline: Date;
        reviewDeadline: Date;
    }>;
    updateCycleStatus(id: string, status: 'DRAFT' | 'ACTIVE' | 'CLOSED'): Promise<{
        id: string;
        description: string | null;
        createdAt: Date;
        name: string;
        updatedAt: Date;
        orgId: string;
        createdById: string | null;
        status: import(".prisma/client").$Enums.KpiCycleStatus;
        startDate: Date;
        endDate: Date;
        cycleType: import(".prisma/client").$Enums.KpiCycleType;
        assignmentDeadline: Date;
        acceptanceDeadline: Date;
        evaluationDeadline: Date;
        reviewDeadline: Date;
    }>;
    createAssignment(data: {
        cycleId: string;
        userId: string;
        assignedById: string;
        targets: Array<{
            name: string;
            description?: string;
            targetValue: number;
            unit: string;
            weight: number;
        }>;
    }): Promise<{
        targets: {
            id: string;
            description: string | null;
            createdAt: Date;
            name: string;
            updatedAt: Date;
            targetValue: import("@prisma/client/runtime/library").Decimal;
            unit: string;
            weight: import("@prisma/client/runtime/library").Decimal;
            actualValue: import("@prisma/client/runtime/library").Decimal | null;
            score: import("@prisma/client/runtime/library").Decimal | null;
            evaluationNote: string | null;
            assignmentId: string;
        }[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.KpiAssignmentStatus;
        userId: string;
        assignedAt: Date;
        acceptedAt: Date | null;
        rejectionReason: string | null;
        selfEvaluationNote: string | null;
        selfEvaluatedAt: Date | null;
        reviewNote: string | null;
        reviewedAt: Date | null;
        overallScore: import("@prisma/client/runtime/library").Decimal | null;
        cycleId: string;
        assignedById: string;
        reviewedById: string | null;
    }>;
    getMyAssignments(userId: string, cycleId?: string): Promise<({
        targets: {
            id: string;
            description: string | null;
            createdAt: Date;
            name: string;
            updatedAt: Date;
            targetValue: import("@prisma/client/runtime/library").Decimal;
            unit: string;
            weight: import("@prisma/client/runtime/library").Decimal;
            actualValue: import("@prisma/client/runtime/library").Decimal | null;
            score: import("@prisma/client/runtime/library").Decimal | null;
            evaluationNote: string | null;
            assignmentId: string;
        }[];
        cycle: {
            id: string;
            description: string | null;
            createdAt: Date;
            name: string;
            updatedAt: Date;
            orgId: string;
            createdById: string | null;
            status: import(".prisma/client").$Enums.KpiCycleStatus;
            startDate: Date;
            endDate: Date;
            cycleType: import(".prisma/client").$Enums.KpiCycleType;
            assignmentDeadline: Date;
            acceptanceDeadline: Date;
            evaluationDeadline: Date;
            reviewDeadline: Date;
        };
        assignedBy: {
            fullName: string;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.KpiAssignmentStatus;
        userId: string;
        assignedAt: Date;
        acceptedAt: Date | null;
        rejectionReason: string | null;
        selfEvaluationNote: string | null;
        selfEvaluatedAt: Date | null;
        reviewNote: string | null;
        reviewedAt: Date | null;
        overallScore: import("@prisma/client/runtime/library").Decimal | null;
        cycleId: string;
        assignedById: string;
        reviewedById: string | null;
    })[]>;
    getAssignmentById(id: string): Promise<{
        user: {
            id: string;
            employeeCode: string;
            fullName: string;
        };
        targets: {
            id: string;
            description: string | null;
            createdAt: Date;
            name: string;
            updatedAt: Date;
            targetValue: import("@prisma/client/runtime/library").Decimal;
            unit: string;
            weight: import("@prisma/client/runtime/library").Decimal;
            actualValue: import("@prisma/client/runtime/library").Decimal | null;
            score: import("@prisma/client/runtime/library").Decimal | null;
            evaluationNote: string | null;
            assignmentId: string;
        }[];
        cycle: {
            id: string;
            description: string | null;
            createdAt: Date;
            name: string;
            updatedAt: Date;
            orgId: string;
            createdById: string | null;
            status: import(".prisma/client").$Enums.KpiCycleStatus;
            startDate: Date;
            endDate: Date;
            cycleType: import(".prisma/client").$Enums.KpiCycleType;
            assignmentDeadline: Date;
            acceptanceDeadline: Date;
            evaluationDeadline: Date;
            reviewDeadline: Date;
        };
        assignedBy: {
            fullName: string;
        };
        reviewedBy: {
            fullName: string;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.KpiAssignmentStatus;
        userId: string;
        assignedAt: Date;
        acceptedAt: Date | null;
        rejectionReason: string | null;
        selfEvaluationNote: string | null;
        selfEvaluatedAt: Date | null;
        reviewNote: string | null;
        reviewedAt: Date | null;
        overallScore: import("@prisma/client/runtime/library").Decimal | null;
        cycleId: string;
        assignedById: string;
        reviewedById: string | null;
    }>;
    acceptAssignment(id: string, userId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.KpiAssignmentStatus;
        userId: string;
        assignedAt: Date;
        acceptedAt: Date | null;
        rejectionReason: string | null;
        selfEvaluationNote: string | null;
        selfEvaluatedAt: Date | null;
        reviewNote: string | null;
        reviewedAt: Date | null;
        overallScore: import("@prisma/client/runtime/library").Decimal | null;
        cycleId: string;
        assignedById: string;
        reviewedById: string | null;
    }>;
    rejectAssignment(id: string, userId: string, reason: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.KpiAssignmentStatus;
        userId: string;
        assignedAt: Date;
        acceptedAt: Date | null;
        rejectionReason: string | null;
        selfEvaluationNote: string | null;
        selfEvaluatedAt: Date | null;
        reviewNote: string | null;
        reviewedAt: Date | null;
        overallScore: import("@prisma/client/runtime/library").Decimal | null;
        cycleId: string;
        assignedById: string;
        reviewedById: string | null;
    }>;
    startProgress(id: string, userId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.KpiAssignmentStatus;
        userId: string;
        assignedAt: Date;
        acceptedAt: Date | null;
        rejectionReason: string | null;
        selfEvaluationNote: string | null;
        selfEvaluatedAt: Date | null;
        reviewNote: string | null;
        reviewedAt: Date | null;
        overallScore: import("@prisma/client/runtime/library").Decimal | null;
        cycleId: string;
        assignedById: string;
        reviewedById: string | null;
    }>;
    updateTargetProgress(targetId: string, userId: string, actualValue: number): Promise<{
        id: string;
        description: string | null;
        createdAt: Date;
        name: string;
        updatedAt: Date;
        targetValue: import("@prisma/client/runtime/library").Decimal;
        unit: string;
        weight: import("@prisma/client/runtime/library").Decimal;
        actualValue: import("@prisma/client/runtime/library").Decimal | null;
        score: import("@prisma/client/runtime/library").Decimal | null;
        evaluationNote: string | null;
        assignmentId: string;
    }>;
    selfEvaluate(assignmentId: string, userId: string, data: {
        note: string;
        targetScores: Array<{
            targetId: string;
            score: number;
            note?: string;
        }>;
    }): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.KpiAssignmentStatus;
        userId: string;
        assignedAt: Date;
        acceptedAt: Date | null;
        rejectionReason: string | null;
        selfEvaluationNote: string | null;
        selfEvaluatedAt: Date | null;
        reviewNote: string | null;
        reviewedAt: Date | null;
        overallScore: import("@prisma/client/runtime/library").Decimal | null;
        cycleId: string;
        assignedById: string;
        reviewedById: string | null;
    }>;
    reviewAssignment(assignmentId: string, reviewerId: string, data: {
        note: string;
        targetScores: Array<{
            targetId: string;
            score: number;
            note?: string;
        }>;
    }): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.KpiAssignmentStatus;
        userId: string;
        assignedAt: Date;
        acceptedAt: Date | null;
        rejectionReason: string | null;
        selfEvaluationNote: string | null;
        selfEvaluatedAt: Date | null;
        reviewNote: string | null;
        reviewedAt: Date | null;
        overallScore: import("@prisma/client/runtime/library").Decimal | null;
        cycleId: string;
        assignedById: string;
        reviewedById: string | null;
    }>;
    closeAssignment(assignmentId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.KpiAssignmentStatus;
        userId: string;
        assignedAt: Date;
        acceptedAt: Date | null;
        rejectionReason: string | null;
        selfEvaluationNote: string | null;
        selfEvaluatedAt: Date | null;
        reviewNote: string | null;
        reviewedAt: Date | null;
        overallScore: import("@prisma/client/runtime/library").Decimal | null;
        cycleId: string;
        assignedById: string;
        reviewedById: string | null;
    }>;
}
