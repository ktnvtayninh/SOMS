import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TicketStatus, TicketPriority, TicketSource } from '@prisma/client';

@Injectable()
export class TicketsService {
    constructor(private prisma: PrismaService) { }

    async getTypes() {
        return this.prisma.ticketType.findMany({
            where: { isActive: true },
            orderBy: { name: 'asc' },
        });
    }

    async createType(data: { name: string; description?: string }) {
        // Generate code from name (simple slugify)
        const code = data.name
            .normalize('NFD') // decomposed normalization
            .replace(/[\u0300-\u036f]/g, '') // remove diacritics
            .replace(/[^a-zA-Z0-9 ]/g, '') // remove special chars
            .trim()
            .replace(/\s+/g, '_')
            .toUpperCase();

        // Check if exists
        const existing = await this.prisma.ticketType.findUnique({
            where: { code },
        });

        if (existing) {
            if (!existing.isActive) {
                return this.prisma.ticketType.update({
                    where: { id: existing.id },
                    data: { isActive: true, description: data.description },
                });
            }
            throw new Error('Loại ticket này đã tồn tại');
        }

        return this.prisma.ticketType.create({
            data: {
                code,
                name: data.name,
                description: data.description,
            },
        });
    }

    async findAll(filters?: {
        status?: TicketStatus;
        priority?: TicketPriority;
        orgId?: string;
        assignedToId?: string;
        typeId?: string;
        page?: number;
        limit?: number;
    }) {
        const page = filters?.page || 1;
        const limit = filters?.limit || 20;
        const skip = (page - 1) * limit;

        const where: any = {};
        if (filters?.status) where.status = filters.status;
        if (filters?.priority) where.priority = filters.priority;
        if (filters?.orgId) where.orgId = filters.orgId;
        if (filters?.assignedToId) where.assignedToId = filters.assignedToId;
        if (filters?.typeId) where.typeId = filters.typeId;

        const [items, total] = await Promise.all([
            this.prisma.ticket.findMany({
                where,
                include: {
                    createdBy: { select: { id: true, fullName: true } },
                    assignedTo: { select: { id: true, fullName: true } },
                    relatedUser: { select: { id: true, fullName: true } },
                    organization: { select: { id: true, name: true } },
                    delivery: { select: { id: true, trackingId: true } },
                    type: { select: { id: true, name: true, code: true } },
                    _count: { select: { comments: true } },
                },
                orderBy: [{ createdAt: 'desc' }],
                skip,
                take: limit,
            }),
            this.prisma.ticket.count({ where }),
        ]);

        return {
            items,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    async findOne(id: string) {
        const ticket = await this.prisma.ticket.findUnique({
            where: { id },
            include: {
                createdBy: { select: { id: true, fullName: true, email: true } },
                assignedTo: { select: { id: true, fullName: true, email: true } },
                relatedUser: { select: { id: true, fullName: true, email: true } },
                organization: { select: { id: true, name: true, code: true } },
                delivery: true,
                comments: {
                    include: {
                        user: { select: { id: true, fullName: true } },
                    },
                    orderBy: { createdAt: 'asc' },
                },
            },
        });

        if (!ticket) {
            throw new NotFoundException('Ticket không tồn tại');
        }

        return ticket;
    }

    async create(data: {
        title: string;
        description?: string;
        priority?: TicketPriority;
        source?: TicketSource;
        typeId?: string;
        deliveryId?: string;
        relatedUserId?: string;
        orgId?: string;
        deadline?: Date;
        createdById: string;
        assignedToId?: string;
    }) {
        // Validation: Verify assigned user role if provided
        if (data.assignedToId) {
            const assignee = await this.prisma.user.findUnique({
                where: { id: data.assignedToId },
                select: { role: true },
            });
            if (!assignee) {
                throw new NotFoundException('Người được giao việc không tồn tại');
            }
            const allowedRoles = ['TRUONG_BCVH', 'PHO_BCVH', 'BUU_TA'];
            if (!allowedRoles.includes(assignee.role)) {
                throw new Error('Chỉ được giao việc cho Trưởng/Phó BCVH hoặc Bưu tá');
            }
        }

        // Generate ticket code
        const count = await this.prisma.ticket.count();
        const ticketCode = `TK${String(count + 1).padStart(6, '0')}`;

        return this.prisma.ticket.create({
            data: {
                ticketCode,
                title: data.title,
                description: data.description,
                priority: data.priority || 'MEDIUM',
                source: data.source || 'MANUAL',
                typeId: data.typeId,
                deliveryId: data.deliveryId,
                relatedUserId: data.relatedUserId,
                orgId: data.orgId,
                deadline: data.deadline,
                createdById: data.createdById,
                assignedToId: data.assignedToId,
                assignedAt: data.assignedToId ? new Date() : undefined,
                status: data.assignedToId ? 'IN_PROGRESS' : 'OPEN',
            },
            include: {
                createdBy: { select: { id: true, fullName: true } },
                assignedTo: { select: { id: true, fullName: true } },
                type: { select: { id: true, name: true, code: true } },
            },
        });
    }

    async update(id: string, data: {
        title?: string;
        description?: string;
        priority?: TicketPriority;
        status?: TicketStatus;
        assignedToId?: string;
        deadline?: Date;
    }) {
        const ticket = await this.prisma.ticket.findUnique({ where: { id } });
        if (!ticket) {
            throw new NotFoundException('Ticket không tồn tại');
        }

        const updateData: any = { ...data };

        // If assigning, set assignedAt
        if (data.assignedToId && !ticket.assignedToId) {
            updateData.assignedAt = new Date();
        }

        // If resolving, set resolvedAt
        if (data.status === 'RESOLVED' && ticket.status !== 'RESOLVED') {
            updateData.resolvedAt = new Date();
        }

        return this.prisma.ticket.update({
            where: { id },
            data: updateData,
            include: {
                createdBy: { select: { id: true, fullName: true } },
                assignedTo: { select: { id: true, fullName: true } },
            },
        });
    }

    async addComment(ticketId: string, userId: string, content: string, isInternal: boolean = false) {
        const ticket = await this.prisma.ticket.findUnique({ where: { id: ticketId } });
        if (!ticket) {
            throw new NotFoundException('Ticket không tồn tại');
        }

        return this.prisma.ticketComment.create({
            data: {
                ticketId,
                userId,
                content,
                isInternal,
            },
            include: {
                user: { select: { id: true, fullName: true } },
            },
        });
    }

    async getStats(orgId?: string) {
        const where: any = orgId ? { orgId } : {};

        const [total, open, inProgress, resolved, urgent] = await Promise.all([
            this.prisma.ticket.count({ where }),
            this.prisma.ticket.count({ where: { ...where, status: 'OPEN' } }),
            this.prisma.ticket.count({ where: { ...where, status: 'IN_PROGRESS' } }),
            this.prisma.ticket.count({ where: { ...where, status: 'RESOLVED' } }),
            this.prisma.ticket.count({ where: { ...where, priority: 'URGENT' } }),
        ]);

        return { total, open, inProgress, resolved, urgent };
    }
}
