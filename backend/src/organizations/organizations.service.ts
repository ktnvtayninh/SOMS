import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { OrgType } from '@prisma/client';

@Injectable()
export class OrganizationsService {
    constructor(private prisma: PrismaService) { }

    /**
     * Lấy tất cả đơn vị
     */
    async findAll(orgType?: OrgType) {
        return this.prisma.organization.findMany({
            where: orgType ? { orgType } : undefined,
            include: {
                parent: {
                    select: { id: true, name: true, code: true },
                },
                _count: {
                    select: { users: true, children: true },
                },
            },
            orderBy: [{ orgType: 'asc' }, { name: 'asc' }],
        });
    }

    /**
     * Lấy cây đơn vị (TTVH -> BCVH -> BCP)
     */
    async getHierarchy() {
        const ttvh = await this.prisma.organization.findMany({
            where: { orgType: 'TTVH' },
            include: {
                children: {
                    where: { orgType: 'BCVH' },
                    include: {
                        children: {
                            where: { orgType: 'BCP' },
                            orderBy: { name: 'asc' },
                        },
                    },
                    orderBy: { name: 'asc' },
                },
            },
        });
        return ttvh;
    }

    /**
     * Lấy chi tiết đơn vị
     */
    async findOne(id: string) {
        const org = await this.prisma.organization.findUnique({
            where: { id },
            include: {
                parent: true,
                children: true,
                users: {
                    select: {
                        id: true,
                        fullName: true,
                        employeeCode: true,
                        role: true,
                        isActive: true,
                    },
                },
            },
        });

        if (!org) {
            throw new NotFoundException('Đơn vị không tồn tại');
        }

        return org;
    }

    /**
     * Tạo đơn vị mới
     */
    async create(data: {
        code: string;
        name: string;
        orgType: OrgType;
        parentId?: string;
        address?: string;
        phone?: string;
        latitude?: number;
        longitude?: number;
    }) {
        return this.prisma.organization.create({
            data,
            include: {
                parent: true,
            },
        });
    }

    /**
     * Cập nhật đơn vị
     */
    async update(id: string, data: Partial<{
        name: string;
        address: string;
        phone: string;
        latitude: number;
        longitude: number;
        isActive: boolean;
    }>) {
        return this.prisma.organization.update({
            where: { id },
            data,
        });
    }

    /**
     * Lấy danh sách BCP theo BCVH
     */
    async findBCPsByBCVH(bcvhId: string) {
        return this.prisma.organization.findMany({
            where: {
                parentId: bcvhId,
                orgType: 'BCP',
            },
            orderBy: { name: 'asc' },
        });
    }

    /**
     * Lấy thống kê đơn vị
     */
    async getStats(orgId: string) {
        const [org, userCount, deliveryStats] = await Promise.all([
            this.prisma.organization.findUnique({ where: { id: orgId } }),
            this.prisma.user.count({ where: { orgId } }),
            this.prisma.delivery.groupBy({
                by: ['status'],
                where: { bcpId: orgId },
                _count: { id: true },
            }),
        ]);

        if (!org) {
            throw new NotFoundException('Đơn vị không tồn tại');
        }

        return {
            organization: org,
            totalUsers: userCount,
            deliveryStats: deliveryStats.reduce((acc, stat) => {
                acc[stat.status] = stat._count.id;
                return acc;
            }, {} as Record<string, number>),
        };
    }

    /**
     * Xóa đơn vị
     */
    async delete(id: string) {
        const org = await this.prisma.organization.findUnique({
            where: { id },
            include: { _count: { select: { users: true, children: true } } },
        });

        if (!org) {
            throw new NotFoundException('Đơn vị không tồn tại');
        }

        if (org._count.users > 0) {
            throw new Error('Không thể xóa đơn vị có nhân viên');
        }

        if (org._count.children > 0) {
            throw new Error('Không thể xóa đơn vị có đơn vị con');
        }

        return this.prisma.organization.delete({ where: { id } });
    }
}

