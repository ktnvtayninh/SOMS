import { WorkCategoryService } from './work-category.service';
import { TaskService } from './task.service';
import { SubmissionService } from './submission.service';
export declare class TaskController {
    private categoryService;
    private taskService;
    private submissionService;
    constructor(categoryService: WorkCategoryService, taskService: TaskService, submissionService: SubmissionService);
    getCategories(orgId?: string): Promise<({
        organization: {
            id: string;
            isActive: boolean;
            createdAt: Date;
            name: string;
            code: string;
            updatedAt: Date;
            orgType: import(".prisma/client").$Enums.OrgType;
            address: string | null;
            phone: string | null;
            latitude: import("@prisma/client/runtime/library").Decimal | null;
            longitude: import("@prisma/client/runtime/library").Decimal | null;
            parentId: string | null;
        };
        _count: {
            tasks: number;
        };
    } & {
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
    })[]>;
    getCategoryStats(orgId: string): Promise<{
        totalCategories: number;
        totalWeight: number;
        linearRuleCount: number;
        stepRuleCount: number;
        categories: ({
            _count: {
                tasks: number;
            };
        } & {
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
        })[];
    }>;
    getCategory(id: string): Promise<{
        tasks: {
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
        }[];
        organization: {
            id: string;
            isActive: boolean;
            createdAt: Date;
            name: string;
            code: string;
            updatedAt: Date;
            orgType: import(".prisma/client").$Enums.OrgType;
            address: string | null;
            phone: string | null;
            latitude: import("@prisma/client/runtime/library").Decimal | null;
            longitude: import("@prisma/client/runtime/library").Decimal | null;
            parentId: string | null;
        };
    } & {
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
    }>;
    createCategory(orgId: string, body: {
        name: string;
        description?: string;
        weight?: number;
        color?: string;
        scoreRule?: string;
    }): Promise<{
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
    }>;
    updateCategory(id: string, body: {
        name?: string;
        description?: string;
        weight?: number;
        color?: string;
        scoreRule?: string;
        sortOrder?: number;
    }): Promise<{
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
    }>;
    deleteCategory(id: string): Promise<{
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
    }>;
    getTasks(orgId: string, status?: string, categoryId?: string, leaderId?: string): Promise<({
        _count: {
            subTasks: number;
            collaborators: number;
            submissions: number;
        };
        assignedBy: {
            id: string;
            fullName: string;
        };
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
            email: string | null;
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
    })[]>;
    getMyTasks(userId: string, status?: string, month?: string, year?: string): Promise<({
        parent: {
            id: string;
            code: string;
            title: string;
        } | null;
        _count: {
            subTasks: number;
            submissions: number;
        };
        assignedBy: {
            id: string;
            fullName: string;
        };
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
    })[]>;
    getTaskStats(orgId: string, month?: string, year?: string): Promise<{
        total: number;
        byStatus: {
            draft: number;
            assigned: number;
            inProgress: number;
            submitted: number;
            reviewed: number;
            completed: number;
        };
        pendingReview: number;
        overdue: number;
    }>;
    getTask(id: string): Promise<{
        parent: {
            id: string;
            code: string;
            title: string;
        } | null;
        organization: {
            id: string;
            isActive: boolean;
            createdAt: Date;
            name: string;
            code: string;
            updatedAt: Date;
            orgType: import(".prisma/client").$Enums.OrgType;
            address: string | null;
            phone: string | null;
            latitude: import("@prisma/client/runtime/library").Decimal | null;
            longitude: import("@prisma/client/runtime/library").Decimal | null;
            parentId: string | null;
        };
        assignedBy: {
            id: string;
            fullName: string;
        };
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
            email: string | null;
            avatarUrl: string | null;
        };
        subTasks: ({
            _count: {
                submissions: number;
            };
            leader: {
                id: string;
                fullName: string;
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
        })[];
        collaborators: ({
            user: {
                id: string;
                fullName: string;
                email: string | null;
                avatarUrl: string | null;
            };
        } & {
            id: string;
            createdAt: Date;
            userId: string;
            weight: import("@prisma/client/runtime/library").Decimal;
            note: string | null;
            taskId: string;
        })[];
        submissions: ({
            reviewedBy: {
                id: string;
                fullName: string;
            } | null;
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
        })[];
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
    }>;
    createTask(userId: string, orgId: string, body: {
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
    }): Promise<{
        assignedBy: {
            id: string;
            fullName: string;
        };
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
            email: string | null;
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
    }>;
    updateTask(id: string, userId: string, body: {
        title?: string;
        description?: string;
        weight?: number;
        targetValue?: number;
        targetUnit?: string;
        targetDesc?: string;
        deadline?: string;
        priority?: number;
    }): Promise<{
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
    }>;
    acceptTask(id: string, userId: string): Promise<{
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
    }>;
    startTask(id: string, userId: string): Promise<{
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
    }>;
    createSubTask(parentId: string, userId: string, body: {
        title: string;
        description?: string;
        weight: number;
        targetValue?: number;
        targetUnit?: string;
        leaderId: string;
        deadline: string;
    }): Promise<{
        assignedBy: {
            id: string;
            fullName: string;
        };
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
            email: string | null;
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
    }>;
    addCollaborator(taskId: string, userId: string, body: {
        collaboratorId: string;
        weight: number;
        note?: string;
    }): Promise<{
        user: {
            id: string;
            fullName: string;
            email: string | null;
        };
    } & {
        id: string;
        createdAt: Date;
        userId: string;
        weight: import("@prisma/client/runtime/library").Decimal;
        note: string | null;
        taskId: string;
    }>;
    removeCollaborator(taskId: string, collaboratorId: string, userId: string): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        weight: import("@prisma/client/runtime/library").Decimal;
        note: string | null;
        taskId: string;
    }>;
    submitReport(taskId: string, userId: string, body: {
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
    getPendingReviews(userId: string): Promise<({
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
    reviewSubmission(submissionId: string, userId: string, body: {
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
    getMonthlyReport(userId: string, month: string, year: string): Promise<{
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
    getUnitReport(orgId: string, month: string, year: string): Promise<{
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
