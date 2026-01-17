import { PrismaService } from '../prisma/prisma.service';
import { TicketStatus, TicketPriority, TicketSource } from '@prisma/client';
export declare class TicketsService {
    private prisma;
    constructor(prisma: PrismaService);
    getTypes(): Promise<{
        id: string;
        description: string | null;
        isActive: boolean;
        createdAt: Date;
        name: string;
        code: string;
        updatedAt: Date;
    }[]>;
    createType(data: {
        name: string;
        description?: string;
    }): Promise<{
        id: string;
        description: string | null;
        isActive: boolean;
        createdAt: Date;
        name: string;
        code: string;
        updatedAt: Date;
    }>;
    findAll(filters?: {
        status?: TicketStatus;
        priority?: TicketPriority;
        orgId?: string;
        assignedToId?: string;
        typeId?: string;
        page?: number;
        limit?: number;
    }): Promise<{
        items: ({
            organization: {
                id: string;
                name: string;
            } | null;
            createdBy: {
                id: string;
                fullName: string;
            } | null;
            delivery: {
                id: string;
                trackingId: string;
            } | null;
            type: {
                id: string;
                name: string;
                code: string;
            } | null;
            relatedUser: {
                id: string;
                fullName: string;
            } | null;
            assignedTo: {
                id: string;
                fullName: string;
            } | null;
            _count: {
                comments: number;
            };
        } & {
            id: string;
            description: string | null;
            createdAt: Date;
            updatedAt: Date;
            orgId: string | null;
            createdById: string | null;
            status: import(".prisma/client").$Enums.TicketStatus;
            ticketCode: string;
            title: string;
            source: import(".prisma/client").$Enums.TicketSource;
            priority: import(".prisma/client").$Enums.TicketPriority;
            assignedAt: Date | null;
            deadline: Date | null;
            resolvedAt: Date | null;
            typeId: string | null;
            deliveryId: string | null;
            relatedUserId: string | null;
            assignedToId: string | null;
        })[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    findOne(id: string): Promise<{
        organization: {
            id: string;
            name: string;
            code: string;
        } | null;
        createdBy: {
            id: string;
            fullName: string;
            email: string | null;
        } | null;
        delivery: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            latitude: import("@prisma/client/runtime/library").Decimal | null;
            longitude: import("@prisma/client/runtime/library").Decimal | null;
            bcpId: string | null;
            assignedUserId: string | null;
            trackingId: string;
            deliveryType: import(".prisma/client").$Enums.DeliveryType;
            recipientName: string | null;
            recipientPhone: string | null;
            recipientAddress: string | null;
            recipientWard: string | null;
            recipientDistrict: string | null;
            isAutoAssigned: boolean;
            timestampReceived: Date | null;
            timestampOutForDelivery: Date | null;
            timestampDelivered: Date | null;
            timestampOutOfProvince: Date | null;
            status: import(".prisma/client").$Enums.DeliveryStatus;
            failureReason: string | null;
            declaredValue: import("@prisma/client/runtime/library").Decimal;
            codAmount: import("@prisma/client/runtime/library").Decimal;
            unitPrice: import("@prisma/client/runtime/library").Decimal;
            latencyHours: import("@prisma/client/runtime/library").Decimal | null;
            qualityMultiplier: import("@prisma/client/runtime/library").Decimal;
            qualityColor: string | null;
            calculatedIncome: import("@prisma/client/runtime/library").Decimal | null;
            importedAt: Date | null;
            importSource: string | null;
            zoneId: string | null;
            importBatchId: string | null;
        } | null;
        relatedUser: {
            id: string;
            fullName: string;
            email: string | null;
        } | null;
        assignedTo: {
            id: string;
            fullName: string;
            email: string | null;
        } | null;
        comments: ({
            user: {
                id: string;
                fullName: string;
            };
        } & {
            id: string;
            createdAt: Date;
            userId: string;
            content: string;
            isInternal: boolean;
            ticketId: string;
        })[];
    } & {
        id: string;
        description: string | null;
        createdAt: Date;
        updatedAt: Date;
        orgId: string | null;
        createdById: string | null;
        status: import(".prisma/client").$Enums.TicketStatus;
        ticketCode: string;
        title: string;
        source: import(".prisma/client").$Enums.TicketSource;
        priority: import(".prisma/client").$Enums.TicketPriority;
        assignedAt: Date | null;
        deadline: Date | null;
        resolvedAt: Date | null;
        typeId: string | null;
        deliveryId: string | null;
        relatedUserId: string | null;
        assignedToId: string | null;
    }>;
    create(data: {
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
    }): Promise<{
        createdBy: {
            id: string;
            fullName: string;
        } | null;
        type: {
            id: string;
            name: string;
            code: string;
        } | null;
        assignedTo: {
            id: string;
            fullName: string;
        } | null;
    } & {
        id: string;
        description: string | null;
        createdAt: Date;
        updatedAt: Date;
        orgId: string | null;
        createdById: string | null;
        status: import(".prisma/client").$Enums.TicketStatus;
        ticketCode: string;
        title: string;
        source: import(".prisma/client").$Enums.TicketSource;
        priority: import(".prisma/client").$Enums.TicketPriority;
        assignedAt: Date | null;
        deadline: Date | null;
        resolvedAt: Date | null;
        typeId: string | null;
        deliveryId: string | null;
        relatedUserId: string | null;
        assignedToId: string | null;
    }>;
    update(id: string, data: {
        title?: string;
        description?: string;
        priority?: TicketPriority;
        status?: TicketStatus;
        assignedToId?: string;
        deadline?: Date;
    }): Promise<{
        createdBy: {
            id: string;
            fullName: string;
        } | null;
        assignedTo: {
            id: string;
            fullName: string;
        } | null;
    } & {
        id: string;
        description: string | null;
        createdAt: Date;
        updatedAt: Date;
        orgId: string | null;
        createdById: string | null;
        status: import(".prisma/client").$Enums.TicketStatus;
        ticketCode: string;
        title: string;
        source: import(".prisma/client").$Enums.TicketSource;
        priority: import(".prisma/client").$Enums.TicketPriority;
        assignedAt: Date | null;
        deadline: Date | null;
        resolvedAt: Date | null;
        typeId: string | null;
        deliveryId: string | null;
        relatedUserId: string | null;
        assignedToId: string | null;
    }>;
    addComment(ticketId: string, userId: string, content: string, isInternal?: boolean): Promise<{
        user: {
            id: string;
            fullName: string;
        };
    } & {
        id: string;
        createdAt: Date;
        userId: string;
        content: string;
        isInternal: boolean;
        ticketId: string;
    }>;
    getStats(orgId?: string): Promise<{
        total: number;
        open: number;
        inProgress: number;
        resolved: number;
        urgent: number;
    }>;
}
