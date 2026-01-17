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
exports.KpiService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let KpiService = class KpiService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getPendingExplanations(uniqueOrgId) {
        return this.prisma.monthlyKpi.findMany({
            where: {
                explanationStatus: 'PENDING',
                user: {
                    orgId: uniqueOrgId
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
    async getCurrentKpiStatus(userId) {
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
            return { status: 'NOT_ASSIGNED' };
        }
        if (kpi.isConfirmed) {
            return { status: 'CONFIRMED', kpi };
        }
        const assignedAt = new Date(kpi.createdAt);
        const diffHours = (now.getTime() - assignedAt.getTime()) / (1000 * 60 * 60);
        if (diffHours > 24 && !kpi.isLocked) {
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
    async confirmKpi(userId, kpiId) {
        const kpi = await this.prisma.monthlyKpi.findUnique({ where: { id: kpiId } });
        if (!kpi)
            throw new common_1.NotFoundException('KPI not found');
        if (kpi.userId !== userId)
            throw new common_1.BadRequestException('Not your KPI');
        if (kpi.isLocked)
            throw new common_1.BadRequestException('KPI is locked. Please submit explanation.');
        return this.prisma.monthlyKpi.update({
            where: { id: kpiId },
            data: {
                isConfirmed: true,
                confirmedAt: new Date(),
            },
        });
    }
    async submitExplanation(userId, kpiId, content) {
        const kpi = await this.prisma.monthlyKpi.findUnique({ where: { id: kpiId } });
        if (!kpi)
            throw new common_1.NotFoundException('KPI not found');
        if (kpi.userId !== userId)
            throw new common_1.BadRequestException('Not your KPI');
        if (!kpi.isLocked && kpi.explanationStatus !== 'REJECTED') {
        }
        return this.prisma.monthlyKpi.update({
            where: { id: kpiId },
            data: {
                explanation: content,
                explanationStatus: 'PENDING',
            },
        });
    }
    async approveExplanation(managerId, kpiId, approved) {
        const kpi = await this.prisma.monthlyKpi.findUnique({ where: { id: kpiId } });
        if (!kpi)
            throw new common_1.NotFoundException('KPI not found');
        if (approved) {
            return this.prisma.monthlyKpi.update({
                where: { id: kpiId },
                data: {
                    explanationStatus: 'APPROVED',
                    isLocked: false,
                    isConfirmed: true,
                    confirmedAt: new Date(),
                    approvedById: managerId,
                    approvedAt: new Date(),
                },
            });
        }
        else {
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
    async getOrgKpis(orgId, month, year) {
        const users = await this.prisma.user.findMany({
            where: {
                orgId: orgId,
                isActive: true,
            },
            select: {
                id: true,
                fullName: true,
                employeeCode: true,
                role: true,
                avatarUrl: true,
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
    async assignKpi(userId, month, year, volume, revenue) {
        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        if (!user)
            throw new common_1.NotFoundException('User not found');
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
    async createCycle(data) {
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
    async getCycles(orgId, status) {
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
    async getCycleById(id) {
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
        if (!cycle)
            throw new common_1.NotFoundException('Cycle not found');
        return cycle;
    }
    async updateCycleStatus(id, status) {
        return this.prisma.kpiCycle.update({
            where: { id },
            data: { status }
        });
    }
    async createAssignment(data) {
        const totalWeight = data.targets.reduce((sum, t) => sum + t.weight, 0);
        if (Math.abs(totalWeight - 100) > 0.01) {
            throw new common_1.BadRequestException('Tổng tỷ trọng các mục tiêu phải bằng 100%');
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
    async getMyAssignments(userId, cycleId) {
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
    async getAssignmentById(id) {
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
        if (!assignment)
            throw new common_1.NotFoundException('Assignment not found');
        return assignment;
    }
    async acceptAssignment(id, userId) {
        const assignment = await this.prisma.kpiAssignment.findUnique({ where: { id } });
        if (!assignment)
            throw new common_1.NotFoundException('Assignment not found');
        if (assignment.userId !== userId)
            throw new common_1.BadRequestException('Not your assignment');
        if (assignment.status !== 'PENDING_ACCEPTANCE') {
            throw new common_1.BadRequestException('Assignment is not pending acceptance');
        }
        return this.prisma.kpiAssignment.update({
            where: { id },
            data: {
                status: 'ACCEPTED',
                acceptedAt: new Date()
            }
        });
    }
    async rejectAssignment(id, userId, reason) {
        const assignment = await this.prisma.kpiAssignment.findUnique({ where: { id } });
        if (!assignment)
            throw new common_1.NotFoundException('Assignment not found');
        if (assignment.userId !== userId)
            throw new common_1.BadRequestException('Not your assignment');
        if (assignment.status !== 'PENDING_ACCEPTANCE') {
            throw new common_1.BadRequestException('Assignment is not pending acceptance');
        }
        return this.prisma.kpiAssignment.update({
            where: { id },
            data: {
                status: 'REJECTED',
                rejectionReason: reason
            }
        });
    }
    async startProgress(id, userId) {
        const assignment = await this.prisma.kpiAssignment.findUnique({ where: { id } });
        if (!assignment)
            throw new common_1.NotFoundException('Assignment not found');
        if (assignment.userId !== userId)
            throw new common_1.BadRequestException('Not your assignment');
        if (assignment.status !== 'ACCEPTED') {
            throw new common_1.BadRequestException('Assignment must be accepted first');
        }
        return this.prisma.kpiAssignment.update({
            where: { id },
            data: { status: 'IN_PROGRESS' }
        });
    }
    async updateTargetProgress(targetId, userId, actualValue) {
        const target = await this.prisma.kpiTarget.findUnique({
            where: { id: targetId },
            include: { assignment: true }
        });
        if (!target)
            throw new common_1.NotFoundException('Target not found');
        if (target.assignment.userId !== userId) {
            throw new common_1.BadRequestException('Not your target');
        }
        return this.prisma.kpiTarget.update({
            where: { id: targetId },
            data: { actualValue }
        });
    }
    async selfEvaluate(assignmentId, userId, data) {
        const assignment = await this.prisma.kpiAssignment.findUnique({
            where: { id: assignmentId },
            include: { targets: true }
        });
        if (!assignment)
            throw new common_1.NotFoundException('Assignment not found');
        if (assignment.userId !== userId)
            throw new common_1.BadRequestException('Not your assignment');
        for (const ts of data.targetScores) {
            await this.prisma.kpiTarget.update({
                where: { id: ts.targetId },
                data: {
                    score: ts.score,
                    evaluationNote: ts.note
                }
            });
        }
        return this.prisma.kpiAssignment.update({
            where: { id: assignmentId },
            data: {
                status: 'SELF_EVALUATED',
                selfEvaluationNote: data.note,
                selfEvaluatedAt: new Date()
            }
        });
    }
    async reviewAssignment(assignmentId, reviewerId, data) {
        const assignment = await this.prisma.kpiAssignment.findUnique({
            where: { id: assignmentId },
            include: { targets: true }
        });
        if (!assignment)
            throw new common_1.NotFoundException('Assignment not found');
        for (const ts of data.targetScores) {
            await this.prisma.kpiTarget.update({
                where: { id: ts.targetId },
                data: {
                    score: ts.score,
                    evaluationNote: ts.note
                }
            });
        }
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
    async closeAssignment(assignmentId) {
        return this.prisma.kpiAssignment.update({
            where: { id: assignmentId },
            data: { status: 'CLOSED' }
        });
    }
};
exports.KpiService = KpiService;
exports.KpiService = KpiService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], KpiService);
//# sourceMappingURL=kpi.service.js.map