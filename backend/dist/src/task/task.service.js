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
exports.TaskService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let TaskService = class TaskService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createTask(data) {
        const year = new Date().getFullYear();
        const count = await this.prisma.task.count({
            where: {
                code: { startsWith: `CV-${year}` },
            },
        });
        const code = `CV-${year}-${String(count + 1).padStart(4, '0')}`;
        return this.prisma.task.create({
            data: {
                code,
                title: data.title,
                description: data.description,
                categoryId: data.categoryId,
                weight: data.weight,
                targetValue: data.targetValue,
                targetUnit: data.targetUnit,
                targetDesc: data.targetDesc,
                startDate: data.startDate,
                deadline: data.deadline,
                cycleType: data.cycleType || 'ONCE',
                leaderId: data.leaderId,
                assignedById: data.assignedById,
                orgId: data.orgId,
                priority: data.priority || 0,
                parentId: data.parentId,
                status: 'ASSIGNED',
            },
            include: {
                category: true,
                leader: { select: { id: true, fullName: true, email: true } },
                assignedBy: { select: { id: true, fullName: true } },
            },
        });
    }
    async getTasks(filters) {
        return this.prisma.task.findMany({
            where: {
                ...(filters.orgId && { orgId: filters.orgId }),
                ...(filters.status && { status: filters.status }),
                ...(filters.leaderId && { leaderId: filters.leaderId }),
                ...(filters.assignedById && { assignedById: filters.assignedById }),
                ...(filters.categoryId && { categoryId: filters.categoryId }),
                ...(filters.parentId !== undefined && { parentId: filters.parentId }),
                ...(filters.startDate && { startDate: { gte: filters.startDate } }),
                ...(filters.endDate && { deadline: { lte: filters.endDate } }),
            },
            include: {
                category: true,
                leader: { select: { id: true, fullName: true, email: true, avatarUrl: true } },
                assignedBy: { select: { id: true, fullName: true } },
                _count: { select: { subTasks: true, collaborators: true, submissions: true } },
            },
            orderBy: [{ priority: 'desc' }, { deadline: 'asc' }],
        });
    }
    async getTask(id) {
        const task = await this.prisma.task.findUnique({
            where: { id },
            include: {
                category: true,
                leader: { select: { id: true, fullName: true, email: true, avatarUrl: true } },
                assignedBy: { select: { id: true, fullName: true } },
                organization: true,
                parent: { select: { id: true, code: true, title: true } },
                subTasks: {
                    include: {
                        leader: { select: { id: true, fullName: true } },
                        _count: { select: { submissions: true } },
                    },
                },
                collaborators: {
                    include: {
                        user: { select: { id: true, fullName: true, email: true, avatarUrl: true } },
                    },
                },
                submissions: {
                    include: {
                        submittedBy: { select: { id: true, fullName: true } },
                        reviewedBy: { select: { id: true, fullName: true } },
                    },
                    orderBy: { submittedAt: 'desc' },
                },
            },
        });
        if (!task)
            throw new common_1.NotFoundException('Không tìm thấy công việc');
        return task;
    }
    async updateTask(id, userId, data) {
        const task = await this.prisma.task.findUnique({ where: { id } });
        if (!task)
            throw new common_1.NotFoundException('Không tìm thấy công việc');
        if (task.assignedById !== userId) {
            throw new common_1.ForbiddenException('Chỉ người giao mới có quyền sửa');
        }
        return this.prisma.task.update({
            where: { id },
            data,
        });
    }
    async acceptTask(taskId, userId) {
        const task = await this.prisma.task.findUnique({ where: { id: taskId } });
        if (!task)
            throw new common_1.NotFoundException('Không tìm thấy công việc');
        if (task.leaderId !== userId) {
            throw new common_1.ForbiddenException('Chỉ người chủ trì mới có thể chấp nhận');
        }
        if (task.status !== 'ASSIGNED' && task.status !== 'PENDING_ACCEPTANCE') {
            throw new common_1.BadRequestException('Trạng thái không hợp lệ');
        }
        return this.prisma.task.update({
            where: { id: taskId },
            data: { status: 'ACCEPTED' },
        });
    }
    async startTask(taskId, userId) {
        const task = await this.prisma.task.findUnique({ where: { id: taskId } });
        if (!task)
            throw new common_1.NotFoundException('Không tìm thấy công việc');
        if (task.leaderId !== userId) {
            throw new common_1.ForbiddenException('Chỉ người chủ trì mới có thể bắt đầu');
        }
        if (task.status !== 'ACCEPTED') {
            throw new common_1.BadRequestException('Cần chấp nhận trước khi bắt đầu');
        }
        return this.prisma.task.update({
            where: { id: taskId },
            data: { status: 'IN_PROGRESS' },
        });
    }
    async addCollaborator(taskId, userId, data) {
        const task = await this.prisma.task.findUnique({ where: { id: taskId } });
        if (!task)
            throw new common_1.NotFoundException('Không tìm thấy công việc');
        if (task.leaderId !== userId && task.assignedById !== userId) {
            throw new common_1.ForbiddenException('Không có quyền thêm người phối hợp');
        }
        return this.prisma.taskCollaborator.create({
            data: {
                taskId,
                userId: data.collaboratorId,
                weight: data.weight,
                note: data.note,
            },
            include: {
                user: { select: { id: true, fullName: true, email: true } },
            },
        });
    }
    async removeCollaborator(taskId, collaboratorUserId, requesterId) {
        const task = await this.prisma.task.findUnique({ where: { id: taskId } });
        if (!task)
            throw new common_1.NotFoundException('Không tìm thấy công việc');
        if (task.leaderId !== requesterId && task.assignedById !== requesterId) {
            throw new common_1.ForbiddenException('Không có quyền xóa người phối hợp');
        }
        return this.prisma.taskCollaborator.delete({
            where: {
                taskId_userId: {
                    taskId,
                    userId: collaboratorUserId,
                },
            },
        });
    }
    async createSubTask(parentId, userId, data) {
        const parent = await this.prisma.task.findUnique({
            where: { id: parentId },
            include: { category: true },
        });
        if (!parent)
            throw new common_1.NotFoundException('Không tìm thấy công việc cha');
        if (parent.leaderId !== userId && parent.assignedById !== userId) {
            throw new common_1.ForbiddenException('Không có quyền tạo việc con');
        }
        const existingSubTasks = await this.prisma.task.findMany({
            where: { parentId },
        });
        const totalWeight = existingSubTasks.reduce((sum, t) => sum + Number(t.weight), 0);
        if (totalWeight + data.weight > Number(parent.weight)) {
            throw new common_1.BadRequestException(`Tổng trọng số việc con không được vượt quá ${parent.weight}%`);
        }
        return this.createTask({
            ...data,
            categoryId: parent.categoryId,
            startDate: parent.startDate,
            assignedById: userId,
            orgId: parent.orgId,
            parentId,
        });
    }
    async getMyTasks(userId, filters) {
        const where = {
            OR: [
                { leaderId: userId },
                { collaborators: { some: { userId } } },
            ],
        };
        if (filters?.status) {
            where.status = filters.status;
        }
        if (filters?.month && filters?.year) {
            const startOfMonth = new Date(filters.year, filters.month - 1, 1);
            const endOfMonth = new Date(filters.year, filters.month, 0);
            where.deadline = { gte: startOfMonth, lte: endOfMonth };
        }
        return this.prisma.task.findMany({
            where,
            include: {
                category: true,
                assignedBy: { select: { id: true, fullName: true } },
                parent: { select: { id: true, code: true, title: true } },
                _count: { select: { subTasks: true, submissions: true } },
            },
            orderBy: [{ status: 'asc' }, { deadline: 'asc' }],
        });
    }
    async getTaskStats(orgId, month, year) {
        const where = { orgId };
        if (month && year) {
            const startOfMonth = new Date(year, month - 1, 1);
            const endOfMonth = new Date(year, month, 0);
            where.deadline = { gte: startOfMonth, lte: endOfMonth };
        }
        const tasks = await this.prisma.task.findMany({ where });
        const total = tasks.length;
        const byStatus = {
            draft: tasks.filter(t => t.status === 'DRAFT').length,
            assigned: tasks.filter(t => t.status === 'ASSIGNED').length,
            inProgress: tasks.filter(t => t.status === 'IN_PROGRESS').length,
            submitted: tasks.filter(t => t.status === 'SUBMITTED').length,
            reviewed: tasks.filter(t => t.status === 'REVIEWED').length,
            completed: tasks.filter(t => t.status === 'COMPLETED').length,
        };
        const pendingReview = tasks.filter(t => t.status === 'SUBMITTED').length;
        const overdue = tasks.filter(t => t.deadline < new Date() &&
            !['COMPLETED', 'REVIEWED', 'CANCELLED'].includes(t.status)).length;
        return {
            total,
            byStatus,
            pendingReview,
            overdue,
        };
    }
};
exports.TaskService = TaskService;
exports.TaskService = TaskService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], TaskService);
//# sourceMappingURL=task.service.js.map