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
exports.WorkCategoryService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let WorkCategoryService = class WorkCategoryService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createCategory(data) {
        return this.prisma.workCategory.create({
            data: {
                name: data.name,
                description: data.description,
                targetWeight: data.targetWeight || 10,
                targetValue: data.targetValue,
                targetUnit: data.targetUnit,
                frequency: data.frequency || 'MONTHLY',
                execWeight: data.execWeight || 10,
                scoreRule: data.scoreRule || 'LINEAR',
                maxScore: data.maxScore || 100,
                color: data.color || '#3B82F6',
                applicableOrgTypes: data.applicableOrgTypes || ['ALL'],
                weight: data.weight || ((data.targetWeight || 10) + (data.execWeight || 10)),
                orgId: data.orgId,
            },
        });
    }
    async getCategories(orgId) {
        return this.prisma.workCategory.findMany({
            where: {
                isActive: true,
                ...(orgId ? { orgId } : {}),
            },
            include: {
                organization: true,
                _count: { select: { tasks: true } },
            },
            orderBy: { sortOrder: 'asc' },
        });
    }
    async getCategory(id) {
        const category = await this.prisma.workCategory.findUnique({
            where: { id },
            include: {
                organization: true,
                tasks: {
                    take: 10,
                    orderBy: { createdAt: 'desc' },
                },
            },
        });
        if (!category)
            throw new common_1.NotFoundException('Không tìm thấy danh mục');
        return category;
    }
    async updateCategory(id, data) {
        return this.prisma.workCategory.update({
            where: { id },
            data: {
                ...(data.name && { name: data.name }),
                ...(data.description !== undefined && { description: data.description }),
                ...(data.targetWeight !== undefined && { targetWeight: data.targetWeight }),
                ...(data.targetValue !== undefined && { targetValue: data.targetValue }),
                ...(data.targetUnit !== undefined && { targetUnit: data.targetUnit }),
                ...(data.frequency && { frequency: data.frequency }),
                ...(data.execWeight !== undefined && { execWeight: data.execWeight }),
                ...(data.scoreRule && { scoreRule: data.scoreRule }),
                ...(data.maxScore !== undefined && { maxScore: data.maxScore }),
                ...(data.color && { color: data.color }),
                ...(data.applicableOrgTypes && { applicableOrgTypes: data.applicableOrgTypes }),
                ...(data.weight !== undefined && { weight: data.weight }),
                ...(data.sortOrder !== undefined && { sortOrder: data.sortOrder }),
            },
        });
    }
    async deleteCategory(id) {
        const taskCount = await this.prisma.task.count({ where: { categoryId: id } });
        if (taskCount > 0) {
            throw new common_1.BadRequestException('Không thể xóa danh mục đang có công việc');
        }
        return this.prisma.workCategory.update({
            where: { id },
            data: { isActive: false },
        });
    }
    async getCategoryStats(orgId) {
        const categories = await this.prisma.workCategory.findMany({
            where: { orgId, isActive: true },
            include: {
                _count: { select: { tasks: true } },
            },
        });
        const totalWeight = categories.reduce((sum, c) => sum + Number(c.weight), 0);
        const linearCount = categories.filter(c => c.scoreRule === 'LINEAR').length;
        const stepCount = categories.filter(c => c.scoreRule === 'STEP').length;
        return {
            totalCategories: categories.length,
            totalWeight,
            linearRuleCount: linearCount,
            stepRuleCount: stepCount,
            categories,
        };
    }
};
exports.WorkCategoryService = WorkCategoryService;
exports.WorkCategoryService = WorkCategoryService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], WorkCategoryService);
//# sourceMappingURL=work-category.service.js.map