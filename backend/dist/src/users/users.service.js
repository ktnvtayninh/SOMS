"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const bcrypt = __importStar(require("bcrypt"));
let UsersService = class UsersService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll(filters) {
        return this.prisma.user.findMany({
            where: {
                orgId: filters?.orgId,
                role: filters?.role,
                isActive: filters?.isActive,
            },
            select: {
                id: true,
                employeeCode: true,
                fullName: true,
                email: true,
                phone: true,
                role: true,
                isActive: true,
                lastLoginAt: true,
                createdAt: true,
                jobTitle: true,
                organization: {
                    select: { id: true, name: true, code: true, orgType: true },
                },
            },
            orderBy: { fullName: 'asc' },
        });
    }
    async create(dto) {
        const existingUser = await this.prisma.user.findUnique({
            where: { email: dto.email },
        });
        if (existingUser) {
            throw new common_1.ConflictException('Email đã được sử dụng');
        }
        const existingCode = await this.prisma.user.findUnique({
            where: { employeeCode: dto.employeeCode },
        });
        if (existingCode) {
            throw new common_1.ConflictException('Mã nhân viên đã tồn tại');
        }
        const saltRounds = 10;
        const passwordHash = await bcrypt.hash(dto.password, saltRounds);
        const user = await this.prisma.user.create({
            data: {
                employeeCode: dto.employeeCode,
                fullName: dto.fullName,
                email: dto.email,
                phone: dto.phone,
                passwordHash,
                role: dto.role,
                orgId: dto.orgId,
                jobTitle: dto.jobTitle,
            },
            select: {
                id: true,
                employeeCode: true,
                fullName: true,
                email: true,
                phone: true,
                role: true,
                isActive: true,
                jobTitle: true,
                organization: {
                    select: { id: true, name: true },
                },
            },
        });
        if (user.role === 'BUU_TA') {
            await this.prisma.shipperWallet.create({
                data: { userId: user.id },
            });
        }
        return user;
    }
    async findShippers(orgId) {
        return this.prisma.user.findMany({
            where: {
                role: 'BUU_TA',
                isActive: true,
                orgId: orgId || undefined,
            },
            select: {
                id: true,
                employeeCode: true,
                fullName: true,
                phone: true,
                jobTitle: true,
                organization: {
                    select: { id: true, name: true },
                },
                wallet: {
                    select: { currentBalance: true, totalEarnedMonth: true },
                },
                assignedZones: {
                    where: { isCurrent: true },
                    select: { id: true, zoneName: true, zoneType: true },
                },
            },
            orderBy: { fullName: 'asc' },
        });
    }
    async findOne(id) {
        const user = await this.prisma.user.findUnique({
            where: { id },
            include: {
                organization: true,
                wallet: true,
                assignedZones: {
                    where: { isCurrent: true },
                },
            },
        });
        if (!user) {
            throw new common_1.NotFoundException('Người dùng không tồn tại');
        }
        const { passwordHash, ...result } = user;
        return result;
    }
    async update(id, dto) {
        const data = { ...dto };
        if (dto.password) {
            const saltRounds = 10;
            data.passwordHash = await bcrypt.hash(dto.password, saltRounds);
            delete data.password;
        }
        return this.prisma.user.update({
            where: { id },
            data,
            select: {
                id: true,
                employeeCode: true,
                fullName: true,
                email: true,
                phone: true,
                role: true,
                isActive: true,
                jobTitle: true,
                organization: {
                    select: { id: true, name: true },
                },
            },
        });
    }
    async deactivate(id) {
        return this.prisma.user.update({
            where: { id },
            data: { isActive: false },
        });
    }
    async activate(id) {
        return this.prisma.user.update({
            where: { id },
            data: { isActive: true },
        });
    }
    async getShipperStats(userId, month) {
        const startOfMonth = month
            ? new Date(month.getFullYear(), month.getMonth(), 1)
            : new Date(new Date().getFullYear(), new Date().getMonth(), 1);
        const endOfMonth = new Date(startOfMonth.getFullYear(), startOfMonth.getMonth() + 1, 0);
        const [user, deliveryStats, walletStats] = await Promise.all([
            this.prisma.user.findUnique({
                where: { id: userId },
                select: { id: true, fullName: true, employeeCode: true },
            }),
            this.prisma.delivery.groupBy({
                by: ['qualityColor'],
                where: {
                    assignedUserId: userId,
                    timestampDelivered: {
                        gte: startOfMonth,
                        lte: endOfMonth,
                    },
                },
                _count: { id: true },
                _sum: { calculatedIncome: true },
            }),
            this.prisma.shipperWallet.findUnique({
                where: { userId },
            }),
        ]);
        if (!user) {
            throw new common_1.NotFoundException('Người dùng không tồn tại');
        }
        return {
            user,
            period: { start: startOfMonth, end: endOfMonth },
            deliveryStats: deliveryStats.reduce((acc, stat) => {
                acc[stat.qualityColor || 'UNKNOWN'] = {
                    count: stat._count.id,
                    income: stat._sum.calculatedIncome || 0,
                };
                return acc;
            }, {}),
            wallet: walletStats,
        };
    }
    async getShipperDailyStats(userId) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
        const [todayDeliveries, todayDelivered, todayFailed, todayPending, monthDeliveries, monthDelivered] = await Promise.all([
            this.prisma.delivery.count({
                where: { assignedUserId: userId, createdAt: { gte: today, lt: tomorrow } },
            }),
            this.prisma.delivery.count({
                where: { assignedUserId: userId, status: 'DELIVERED', createdAt: { gte: today, lt: tomorrow } },
            }),
            this.prisma.delivery.count({
                where: { assignedUserId: userId, status: 'FAILED', createdAt: { gte: today, lt: tomorrow } },
            }),
            this.prisma.delivery.count({
                where: { assignedUserId: userId, status: 'PENDING', createdAt: { gte: today, lt: tomorrow } },
            }),
            this.prisma.delivery.count({
                where: { assignedUserId: userId, createdAt: { gte: startOfMonth, lte: endOfMonth } },
            }),
            this.prisma.delivery.count({
                where: { assignedUserId: userId, status: 'DELIVERED', createdAt: { gte: startOfMonth, lte: endOfMonth } },
            }),
        ]);
        return {
            todayDeliveries,
            todayDelivered,
            todayFailed,
            todayPending,
            monthDeliveries,
            successRate: monthDeliveries > 0 ? Math.round((monthDelivered / monthDeliveries) * 100) : 0,
        };
    }
    async getWallet(userId) {
        const wallet = await this.prisma.shipperWallet.findUnique({
            where: { userId },
        });
        if (!wallet) {
            return { currentBalance: 0, totalEarnedMonth: 0, pendingAmount: 0 };
        }
        const pendingIncome = await this.prisma.dailyKpiConfirmation.aggregate({
            where: { userId, isConfirmed: false },
            _sum: { calculatedIncome: true },
        });
        return {
            currentBalance: wallet.currentBalance,
            totalEarnedMonth: wallet.totalEarnedMonth,
            pendingAmount: pendingIncome._sum.calculatedIncome || 0,
        };
    }
    async getTransactions(userId, limit = 20) {
        const transactions = await this.prisma.incomeTransaction.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
            take: limit,
        });
        return { items: transactions };
    }
    async getJobTitles() {
        const users = await this.prisma.user.findMany({
            distinct: ['jobTitle'],
            select: { jobTitle: true },
            where: { jobTitle: { not: null } },
        });
        const existingTitles = users
            .map(u => u.jobTitle)
            .filter((t) => !!t);
        const defaultTitles = [
            'Giám đốc',
            'Phó Giám đốc',
            'Chuyên Viên',
            'Cán sự',
            'Trưởng BC',
            'Phó BC',
            'NVNV'
        ];
        const allTitles = Array.from(new Set([...defaultTitles, ...existingTitles]));
        return allTitles.sort();
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], UsersService);
//# sourceMappingURL=users.service.js.map