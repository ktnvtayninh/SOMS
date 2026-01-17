import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ExplanationStatus } from '@prisma/client';

@Injectable()
export class KpiService {
    constructor(private prisma: PrismaService) { }

    async getPendingExplanations(uniqueOrgId: string) {
        return this.prisma.monthlyKpi.findMany({
            where: {
                explanationStatus: 'PENDING',
                // Trong thực tế cần filter theo orgId của user. 
                // Tạm thời giả định Admin/Manager thấy hết hoặc cần join bảng User -> Organization
                user: {
                    orgId: uniqueOrgId // Lọc theo Org của manager
                }
            },
            include: {
                user: {
                    select: {
                        id: true,
                        fullName: true,
                        employeeCode: true,
                        organization: { select: { name: true } }
                    }
                }
            },
            orderBy: { createdAt: 'desc' }
        });
    }

    // Lấy KPI hiện tại của user check xem có bị lock không
    async getCurrentKpiStatus(userId: string) {
        const now = new Date();
        const month = now.getMonth() + 1;
        const year = now.getFullYear();

        const kpi = await this.prisma.monthlyKpi.findUnique({
            where: {
                userId_month_year: {
                    userId,
                    month,
                    year,
                },
            },
        });

        if (!kpi) {
            // Nếu chưa có KPI tháng này, có thể coi là chưa được giao -> Không lock
            return { status: 'NOT_ASSIGNED' };
        }

        // Check lock logic
        // Nếu đã confirm -> OK
        if (kpi.isConfirmed) {
            return { status: 'CONFIRMED', kpi };
        }

        // Nếu chưa confirm, check xem đã quá 24h từ lúc tạo chưa (giả sử createdAt là lúc giao)
        // Trong thực tế có thể cần field assignedAt riêng, tạm dùng createdAt
        const assignedAt = new Date(kpi.createdAt);
        const diffHours = (now.getTime() - assignedAt.getTime()) / (1000 * 60 * 60);

        if (diffHours > 24 && !kpi.isLocked) {
            // Auto lock nếu quá 24h
            await this.prisma.monthlyKpi.update({
                where: { id: kpi.id },
                data: {
                    isLocked: true,
                    lockedAt: new Date(),
                },
            });
            return { status: 'LOCKED', kpi: { ...kpi, isLocked: true } };
        }

        if (kpi.isLocked) {
            return { status: 'LOCKED', kpi };
        }

        return { status: 'PENDING_CONFIRMATION', kpi };
    }

    async confirmKpi(userId: string, kpiId: string) {
        const kpi = await this.prisma.monthlyKpi.findUnique({ where: { id: kpiId } });
        if (!kpi) throw new NotFoundException('KPI not found');
        if (kpi.userId !== userId) throw new BadRequestException('Not your KPI');

        if (kpi.isLocked) throw new BadRequestException('KPI is locked. Please submit explanation.');

        return this.prisma.monthlyKpi.update({
            where: { id: kpiId },
            data: {
                isConfirmed: true,
                confirmedAt: new Date(),
            },
        });
    }

    async submitExplanation(userId: string, kpiId: string, content: string) {
        const kpi = await this.prisma.monthlyKpi.findUnique({ where: { id: kpiId } });
        if (!kpi) throw new NotFoundException('KPI not found');
        if (kpi.userId !== userId) throw new BadRequestException('Not your KPI');

        // Chỉ cho phép giải trình khi đang bị lock hoặc bị từ chối trước đó
        if (!kpi.isLocked && kpi.explanationStatus !== 'REJECTED') {
            // throw new BadRequestException('KPI is not locked');
        }

        return this.prisma.monthlyKpi.update({
            where: { id: kpiId },
            data: {
                explanation: content,
                explanationStatus: 'PENDING',
            },
        });
    }

    // Admin/Manager action
    async approveExplanation(managerId: string, kpiId: string, approved: boolean) {
        const kpi = await this.prisma.monthlyKpi.findUnique({ where: { id: kpiId } });
        if (!kpi) throw new NotFoundException('KPI not found');

        if (approved) {
            return this.prisma.monthlyKpi.update({
                where: { id: kpiId },
                data: {
                    explanationStatus: 'APPROVED',
                    isLocked: false,
                    isConfirmed: true, // Auto confirm khi được mở khóa? Hoặc mở ra để user confirm. Tạm để auto confirm cho tiện.
                    confirmedAt: new Date(),
                    approvedById: managerId,
                    approvedAt: new Date(),
                },
            });
        } else {
            return this.prisma.monthlyKpi.update({
                where: { id: kpiId },
                data: {
                    explanationStatus: 'REJECTED',
                    approvedById: managerId,
                    approvedAt: new Date(),
                },
            });
        }
    }

    // Test helper to assign KPI
    // Lấy danh sách KPI của nhân viên trong Org theo tháng
    async getOrgKpis(orgId: string, month: number, year: number) {
        // Lấy danh sách user trong org
        const users = await this.prisma.user.findMany({
            where: {
                orgId: orgId,
                isActive: true, // Chỉ lấy user đang hoạt động
                // Có thể filter thêm role nếu chỉ muốn giao cho 'BUU_TA'
                // role: 'BUU_TA' 
            },
            select: {
                id: true,
                fullName: true,
                employeeCode: true,
                role: true,
                avatarUrl: true,
                // Include KPI của tháng đó nếu có
                monthlyKpis: {
                    where: {
                        month: month,
                        year: year
                    },
                    take: 1
                }
            },
            orderBy: {
                fullName: 'asc'
            }
        });

        // Map data để frontend dễ hiển thị
        return users.map(user => {
            const kpi = user.monthlyKpis[0] || null;
            return {
                user: {
                    id: user.id,
                    fullName: user.fullName,
                    employeeCode: user.employeeCode,
                    role: user.role,
                    avatar: user.avatarUrl
                },
                kpi: kpi ? {
                    id: kpi.id,
                    targetVolume: kpi.targetVolume,
                    targetRevenue: kpi.targetRevenue,
                    isConfirmed: kpi.isConfirmed,
                    isLocked: kpi.isLocked,
                    explanationStatus: kpi.explanationStatus
                } : null
            };
        });
    }

    // Giao hoặc Cập nhật KPI
    async assignKpi(userId: string, month: number, year: number, volume: number, revenue: number) {
        // Check user existence
        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        if (!user) throw new NotFoundException('User not found');

        return this.prisma.monthlyKpi.upsert({
            where: {
                userId_month_year: {
                    userId,
                    month,
                    year
                }
            },
            update: {
                targetVolume: volume,
                targetRevenue: revenue,
                isConfirmed: false,
                confirmedAt: null
            },
            create: {
                userId,
                month,
                year,
                targetVolume: volume,
                targetRevenue: revenue,
                isConfirmed: false
            }
        });
    }

    // =====================================================
    // ENTERPRISE KPI SYSTEM - KPI CYCLES
    // =====================================================

    async createCycle(data: {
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
    }) {
        return this.prisma.kpiCycle.create({
            data: {
                name: data.name,
                cycleType: data.cycleType,
                startDate: data.startDate,
                endDate: data.endDate,
                assignmentDeadline: data.assignmentDeadline,
                acceptanceDeadline: data.acceptanceDeadline,
                evaluationDeadline: data.evaluationDeadline,
                reviewDeadline: data.reviewDeadline,
                orgId: data.orgId,
                createdById: data.createdById,
                description: data.description,
                status: 'DRAFT'
            }
        });
    }

    async getCycles(orgId: string, status?: 'DRAFT' | 'ACTIVE' | 'CLOSED') {
        return this.prisma.kpiCycle.findMany({
            where: {
                orgId,
                ...(status ? { status } : {})
            },
            include: {
                _count: { select: { assignments: true } },
                createdBy: { select: { fullName: true } }
            },
            orderBy: { startDate: 'desc' }
        });
    }

    async getCycleById(id: string) {
        const cycle = await this.prisma.kpiCycle.findUnique({
            where: { id },
            include: {
                organization: { select: { name: true } },
                createdBy: { select: { fullName: true } },
                assignments: {
                    include: {
                        user: { select: { id: true, fullName: true, employeeCode: true, role: true } },
                        targets: true,
                        _count: { select: { targets: true } }
                    }
                }
            }
        });
        if (!cycle) throw new NotFoundException('Cycle not found');
        return cycle;
    }

    async updateCycleStatus(id: string, status: 'DRAFT' | 'ACTIVE' | 'CLOSED') {
        return this.prisma.kpiCycle.update({
            where: { id },
            data: { status }
        });
    }

    // =====================================================
    // ENTERPRISE KPI SYSTEM - ASSIGNMENTS
    // =====================================================

    async createAssignment(data: {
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
    }) {
        // Validate weights sum to 100
        const totalWeight = data.targets.reduce((sum, t) => sum + t.weight, 0);
        if (Math.abs(totalWeight - 100) > 0.01) {
            throw new BadRequestException('Tổng tỷ trọng các mục tiêu phải bằng 100%');
        }

        return this.prisma.kpiAssignment.create({
            data: {
                cycleId: data.cycleId,
                userId: data.userId,
                assignedById: data.assignedById,
                status: 'PENDING_ACCEPTANCE',
                targets: {
                    create: data.targets.map(t => ({
                        name: t.name,
                        description: t.description,
                        targetValue: t.targetValue,
                        unit: t.unit,
                        weight: t.weight
                    }))
                }
            },
            include: { targets: true }
        });
    }

    async getMyAssignments(userId: string, cycleId?: string) {
        return this.prisma.kpiAssignment.findMany({
            where: {
                userId,
                ...(cycleId ? { cycleId } : {})
            },
            include: {
                cycle: true,
                targets: true,
                assignedBy: { select: { fullName: true } }
            },
            orderBy: { createdAt: 'desc' }
        });
    }

    async getAssignmentById(id: string) {
        const assignment = await this.prisma.kpiAssignment.findUnique({
            where: { id },
            include: {
                cycle: true,
                user: { select: { id: true, fullName: true, employeeCode: true } },
                assignedBy: { select: { fullName: true } },
                reviewedBy: { select: { fullName: true } },
                targets: true
            }
        });
        if (!assignment) throw new NotFoundException('Assignment not found');
        return assignment;
    }

    async acceptAssignment(id: string, userId: string) {
        const assignment = await this.prisma.kpiAssignment.findUnique({ where: { id } });
        if (!assignment) throw new NotFoundException('Assignment not found');
        if (assignment.userId !== userId) throw new BadRequestException('Not your assignment');
        if (assignment.status !== 'PENDING_ACCEPTANCE') {
            throw new BadRequestException('Assignment is not pending acceptance');
        }

        return this.prisma.kpiAssignment.update({
            where: { id },
            data: {
                status: 'ACCEPTED',
                acceptedAt: new Date()
            }
        });
    }

    async rejectAssignment(id: string, userId: string, reason: string) {
        const assignment = await this.prisma.kpiAssignment.findUnique({ where: { id } });
        if (!assignment) throw new NotFoundException('Assignment not found');
        if (assignment.userId !== userId) throw new BadRequestException('Not your assignment');
        if (assignment.status !== 'PENDING_ACCEPTANCE') {
            throw new BadRequestException('Assignment is not pending acceptance');
        }

        return this.prisma.kpiAssignment.update({
            where: { id },
            data: {
                status: 'REJECTED',
                rejectionReason: reason
            }
        });
    }

    async startProgress(id: string, userId: string) {
        const assignment = await this.prisma.kpiAssignment.findUnique({ where: { id } });
        if (!assignment) throw new NotFoundException('Assignment not found');
        if (assignment.userId !== userId) throw new BadRequestException('Not your assignment');
        if (assignment.status !== 'ACCEPTED') {
            throw new BadRequestException('Assignment must be accepted first');
        }

        return this.prisma.kpiAssignment.update({
            where: { id },
            data: { status: 'IN_PROGRESS' }
        });
    }

    // =====================================================
    // ENTERPRISE KPI SYSTEM - TARGETS & EVALUATION
    // =====================================================

    async updateTargetProgress(targetId: string, userId: string, actualValue: number) {
        const target = await this.prisma.kpiTarget.findUnique({
            where: { id: targetId },
            include: { assignment: true }
        });
        if (!target) throw new NotFoundException('Target not found');
        if (target.assignment.userId !== userId) {
            throw new BadRequestException('Not your target');
        }

        return this.prisma.kpiTarget.update({
            where: { id: targetId },
            data: { actualValue }
        });
    }

    async selfEvaluate(assignmentId: string, userId: string, data: {
        note: string;
        targetScores: Array<{ targetId: string; score: number; note?: string }>;
    }) {
        const assignment = await this.prisma.kpiAssignment.findUnique({
            where: { id: assignmentId },
            include: { targets: true }
        });
        if (!assignment) throw new NotFoundException('Assignment not found');
        if (assignment.userId !== userId) throw new BadRequestException('Not your assignment');

        // Update each target score
        for (const ts of data.targetScores) {
            await this.prisma.kpiTarget.update({
                where: { id: ts.targetId },
                data: {
                    score: ts.score,
                    evaluationNote: ts.note
                }
            });
        }

        // Update assignment status
        return this.prisma.kpiAssignment.update({
            where: { id: assignmentId },
            data: {
                status: 'SELF_EVALUATED',
                selfEvaluationNote: data.note,
                selfEvaluatedAt: new Date()
            }
        });
    }

    async reviewAssignment(assignmentId: string, reviewerId: string, data: {
        note: string;
        targetScores: Array<{ targetId: string; score: number; note?: string }>;
    }) {
        const assignment = await this.prisma.kpiAssignment.findUnique({
            where: { id: assignmentId },
            include: { targets: true }
        });
        if (!assignment) throw new NotFoundException('Assignment not found');

        // Update each target score (leader can override)
        for (const ts of data.targetScores) {
            await this.prisma.kpiTarget.update({
                where: { id: ts.targetId },
                data: {
                    score: ts.score,
                    evaluationNote: ts.note
                }
            });
        }

        // Calculate overall score based on weights
        const targets = await this.prisma.kpiTarget.findMany({
            where: { assignmentId }
        });
        let overallScore = 0;
        for (const t of targets) {
            if (t.score !== null) {
                overallScore += (Number(t.score) * Number(t.weight)) / 100;
            }
        }

        return this.prisma.kpiAssignment.update({
            where: { id: assignmentId },
            data: {
                status: 'REVIEWED',
                reviewNote: data.note,
                reviewedById: reviewerId,
                reviewedAt: new Date(),
                overallScore
            }
        });
    }

    async closeAssignment(assignmentId: string) {
        return this.prisma.kpiAssignment.update({
            where: { id: assignmentId },
            data: { status: 'CLOSED' }
        });
    }
}
