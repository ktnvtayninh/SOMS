import { KpiService } from './kpi.service';
export declare class KpiController {
    private readonly kpiService;
    constructor(kpiService: KpiService);
    getPendingExplanations(req: any): Promise<({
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
    getMyStatus(req: any): Promise<{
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
    confirm(req: any, body: {
        kpiId: string;
    }): Promise<{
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
    explain(req: any, body: {
        kpiId: string;
        content: string;
    }): Promise<{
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
    approve(req: any, id: string, body: {
        approved: boolean;
    }): Promise<{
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
    getOrgKpis(req: any, month?: number, year?: number): Promise<{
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
    assignKpi(body: {
        userId: string;
        month: number;
        year: number;
        volume: number;
        revenue: number;
    }): Promise<{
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
    createCycle(req: any, body: {
        name: string;
        cycleType: 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY';
        startDate: string;
        endDate: string;
        assignmentDeadline: string;
        acceptanceDeadline: string;
        evaluationDeadline: string;
        reviewDeadline: string;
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
    getCycles(req: any, status?: 'DRAFT' | 'ACTIVE' | 'CLOSED'): Promise<({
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
    updateCycleStatus(id: string, body: {
        status: 'DRAFT' | 'ACTIVE' | 'CLOSED';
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
    createAssignment(req: any, body: {
        cycleId: string;
        userId: string;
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
    getMyAssignments(req: any, cycleId?: string): Promise<({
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
    acceptAssignment(req: any, id: string): Promise<{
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
    rejectAssignment(req: any, id: string, body: {
        reason: string;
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
    startProgress(req: any, id: string): Promise<{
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
    updateTargetProgress(req: any, id: string, body: {
        actualValue: number;
    }): Promise<{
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
    selfEvaluate(req: any, id: string, body: {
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
    reviewAssignment(req: any, id: string, body: {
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
    closeAssignment(id: string): Promise<{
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
