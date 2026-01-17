import { PrismaService } from '../prisma/prisma.service';
export declare class TaskService {
    private prisma;
    constructor(prisma: PrismaService);
    createTask(data: {
        title: string;
        description?: string;
        categoryId: string;
        weight: number;
        targetValue?: number;
        targetUnit?: string;
        targetDesc?: string;
        startDate: Date;
        deadline: Date;
        cycleType?: string;
        leaderId: string;
        assignedById: string;
        orgId: string;
        priority?: number;
        parentId?: string;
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
    getTasks(filters: {
        orgId?: string;
        status?: string;
        leaderId?: string;
        assignedById?: string;
        categoryId?: string;
        startDate?: Date;
        endDate?: Date;
        parentId?: string | null;
    }): Promise<({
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
    updateTask(id: string, userId: string, data: {
        title?: string;
        description?: string;
        weight?: number;
        targetValue?: number;
        targetUnit?: string;
        targetDesc?: string;
        deadline?: Date;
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
    acceptTask(taskId: string, userId: string): Promise<{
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
    startTask(taskId: string, userId: string): Promise<{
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
    addCollaborator(taskId: string, userId: string, data: {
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
    removeCollaborator(taskId: string, collaboratorUserId: string, requesterId: string): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        weight: import("@prisma/client/runtime/library").Decimal;
        note: string | null;
        taskId: string;
    }>;
    createSubTask(parentId: string, userId: string, data: {
        title: string;
        description?: string;
        weight: number;
        targetValue?: number;
        targetUnit?: string;
        leaderId: string;
        deadline: Date;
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
    getMyTasks(userId: string, filters?: {
        status?: string;
        month?: number;
        year?: number;
    }): Promise<({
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
    getTaskStats(orgId: string, month?: number, year?: number): Promise<{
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
}
