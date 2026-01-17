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
exports.OrganizationsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let OrganizationsService = class OrganizationsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll(orgType) {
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
    async findOne(id) {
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
            throw new common_1.NotFoundException('Đơn vị không tồn tại');
        }
        return org;
    }
    async create(data) {
        return this.prisma.organization.create({
            data,
            include: {
                parent: true,
            },
        });
    }
    async update(id, data) {
        return this.prisma.organization.update({
            where: { id },
            data,
        });
    }
    async findBCPsByBCVH(bcvhId) {
        return this.prisma.organization.findMany({
            where: {
                parentId: bcvhId,
                orgType: 'BCP',
            },
            orderBy: { name: 'asc' },
        });
    }
    async getStats(orgId) {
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
            throw new common_1.NotFoundException('Đơn vị không tồn tại');
        }
        return {
            organization: org,
            totalUsers: userCount,
            deliveryStats: deliveryStats.reduce((acc, stat) => {
                acc[stat.status] = stat._count.id;
                return acc;
            }, {}),
        };
    }
    async delete(id) {
        const org = await this.prisma.organization.findUnique({
            where: { id },
            include: { _count: { select: { users: true, children: true } } },
        });
        if (!org) {
            throw new common_1.NotFoundException('Đơn vị không tồn tại');
        }
        if (org._count.users > 0) {
            throw new Error('Không thể xóa đơn vị có nhân viên');
        }
        if (org._count.children > 0) {
            throw new Error('Không thể xóa đơn vị có đơn vị con');
        }
        return this.prisma.organization.delete({ where: { id } });
    }
};
exports.OrganizationsService = OrganizationsService;
exports.OrganizationsService = OrganizationsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], OrganizationsService);
//# sourceMappingURL=organizations.service.js.map