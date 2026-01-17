import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class WorkCategoryService {
    constructor(private prisma: PrismaService) { }

    // ==================== WORK CATEGORY ====================

    async createCategory(data: {
        name: string;
        description?: string;
        // Target Group
        targetWeight?: number;
        targetValue?: number;
        targetUnit?: string;
        frequency?: string;
        // Execution Group
        execWeight?: number;
        scoreRule?: string;
        maxScore?: number;
        // Organization
        color?: string;
        applicableOrgTypes?: string[];
        weight?: number;
        orgId: string;
    }) {
        return this.prisma.workCategory.create({
            data: {
                name: data.name,
                description: data.description,
                // Target Group
                targetWeight: data.targetWeight || 10,
                targetValue: data.targetValue,
                targetUnit: data.targetUnit,
                frequency: data.frequency || 'MONTHLY',
                // Execution Group
                execWeight: data.execWeight || 10,
                scoreRule: (data.scoreRule as any) || 'LINEAR',
                maxScore: data.maxScore || 100,
                // Display
                color: data.color || '#3B82F6',
                applicableOrgTypes: data.applicableOrgTypes || ['ALL'],
                weight: data.weight || ((data.targetWeight || 10) + (data.execWeight || 10)),
                orgId: data.orgId,
            },
        });
    }

    async getCategories(orgId?: string) {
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

    async getCategory(id: string) {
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
        if (!category) throw new NotFoundException('Không tìm thấy danh mục');
        return category;
    }

    async updateCategory(id: string, data: {
        name?: string;
        description?: string;
        // Target Group
        targetWeight?: number;
        targetValue?: number;
        targetUnit?: string;
        frequency?: string;
        // Execution Group
        execWeight?: number;
        scoreRule?: string;
        maxScore?: number;
        // Display
        color?: string;
        applicableOrgTypes?: string[];
        weight?: number;
        sortOrder?: number;
    }) {
        return this.prisma.workCategory.update({
            where: { id },
            data: {
                ...(data.name && { name: data.name }),
                ...(data.description !== undefined && { description: data.description }),
                // Target Group
                ...(data.targetWeight !== undefined && { targetWeight: data.targetWeight }),
                ...(data.targetValue !== undefined && { targetValue: data.targetValue }),
                ...(data.targetUnit !== undefined && { targetUnit: data.targetUnit }),
                ...(data.frequency && { frequency: data.frequency }),
                // Execution Group
                ...(data.execWeight !== undefined && { execWeight: data.execWeight }),
                ...(data.scoreRule && { scoreRule: data.scoreRule as any }),
                ...(data.maxScore !== undefined && { maxScore: data.maxScore }),
                // Display
                ...(data.color && { color: data.color }),
                ...(data.applicableOrgTypes && { applicableOrgTypes: data.applicableOrgTypes }),
                ...(data.weight !== undefined && { weight: data.weight }),
                ...(data.sortOrder !== undefined && { sortOrder: data.sortOrder }),
            },
        });
    }

    async deleteCategory(id: string) {
        // Check if has tasks
        const taskCount = await this.prisma.task.count({ where: { categoryId: id } });
        if (taskCount > 0) {
            throw new BadRequestException('Không thể xóa danh mục đang có công việc');
        }
        return this.prisma.workCategory.update({
            where: { id },
            data: { isActive: false },
        });
    }

    // ==================== STATISTICS ====================

    async getCategoryStats(orgId: string) {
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
}
