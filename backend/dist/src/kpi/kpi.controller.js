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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.KpiController = void 0;
const common_1 = require("@nestjs/common");
const kpi_service_1 = require("./kpi.service");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const roles_guard_1 = require("../auth/guards/roles.guard");
const roles_decorator_1 = require("../auth/decorators/roles.decorator");
const swagger_1 = require("@nestjs/swagger");
let KpiController = class KpiController {
    kpiService;
    constructor(kpiService) {
        this.kpiService = kpiService;
    }
    async getPendingExplanations(req) {
        return this.kpiService.getPendingExplanations(req.user.orgId);
    }
    async getMyStatus(req) {
        return this.kpiService.getCurrentKpiStatus(req.user.id);
    }
    async confirm(req, body) {
        return this.kpiService.confirmKpi(req.user.id, body.kpiId);
    }
    async explain(req, body) {
        return this.kpiService.submitExplanation(req.user.id, body.kpiId, body.content);
    }
    async approve(req, id, body) {
        return this.kpiService.approveExplanation(req.user.id, id, body.approved);
    }
    async getOrgKpis(req, month, year) {
        const m = month ? Number(month) : new Date().getMonth() + 1;
        const y = year ? Number(year) : new Date().getFullYear();
        return this.kpiService.getOrgKpis(req.user.orgId, m, y);
    }
    async assignKpi(body) {
        return this.kpiService.assignKpi(body.userId, body.month, body.year, body.volume, body.revenue);
    }
    async createCycle(req, body) {
        return this.kpiService.createCycle({
            ...body,
            startDate: new Date(body.startDate),
            endDate: new Date(body.endDate),
            assignmentDeadline: new Date(body.assignmentDeadline),
            acceptanceDeadline: new Date(body.acceptanceDeadline),
            evaluationDeadline: new Date(body.evaluationDeadline),
            reviewDeadline: new Date(body.reviewDeadline),
            orgId: req.user.orgId,
            createdById: req.user.id
        });
    }
    async getCycles(req, status) {
        return this.kpiService.getCycles(req.user.orgId, status);
    }
    async getCycleById(id) {
        return this.kpiService.getCycleById(id);
    }
    async updateCycleStatus(id, body) {
        return this.kpiService.updateCycleStatus(id, body.status);
    }
    async createAssignment(req, body) {
        return this.kpiService.createAssignment({
            ...body,
            assignedById: req.user.id
        });
    }
    async getMyAssignments(req, cycleId) {
        return this.kpiService.getMyAssignments(req.user.id, cycleId);
    }
    async getAssignmentById(id) {
        return this.kpiService.getAssignmentById(id);
    }
    async acceptAssignment(req, id) {
        return this.kpiService.acceptAssignment(id, req.user.id);
    }
    async rejectAssignment(req, id, body) {
        return this.kpiService.rejectAssignment(id, req.user.id, body.reason);
    }
    async startProgress(req, id) {
        return this.kpiService.startProgress(id, req.user.id);
    }
    async updateTargetProgress(req, id, body) {
        return this.kpiService.updateTargetProgress(id, req.user.id, body.actualValue);
    }
    async selfEvaluate(req, id, body) {
        return this.kpiService.selfEvaluate(id, req.user.id, body);
    }
    async reviewAssignment(req, id, body) {
        return this.kpiService.reviewAssignment(id, req.user.id, body);
    }
    async closeAssignment(id) {
        return this.kpiService.closeAssignment(id);
    }
};
exports.KpiController = KpiController;
__decorate([
    (0, common_1.Get)('pending-explanations'),
    (0, roles_decorator_1.Roles)('ADMIN', 'TRUONG_BCVH', 'LANH_DAO_TTVH'),
    (0, swagger_1.ApiOperation)({ summary: 'Lấy danh sách giải trình chờ duyệt' }),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], KpiController.prototype, "getPendingExplanations", null);
__decorate([
    (0, common_1.Get)('my-status'),
    (0, swagger_1.ApiOperation)({ summary: 'Lấy trạng thái KPI hiện tại của user' }),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], KpiController.prototype, "getMyStatus", null);
__decorate([
    (0, common_1.Post)('confirm'),
    (0, swagger_1.ApiOperation)({ summary: 'Xác nhận KPI' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], KpiController.prototype, "confirm", null);
__decorate([
    (0, common_1.Post)('explain'),
    (0, swagger_1.ApiOperation)({ summary: 'Gửi giải trình khi bị khóa' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], KpiController.prototype, "explain", null);
__decorate([
    (0, common_1.Put)('approve/:id'),
    (0, roles_decorator_1.Roles)('ADMIN', 'TRUONG_BCVH', 'LANH_DAO_TTVH'),
    (0, swagger_1.ApiOperation)({ summary: 'Duyệt giải trình (Mở khóa)' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], KpiController.prototype, "approve", null);
__decorate([
    (0, common_1.Get)('org-kpis'),
    (0, roles_decorator_1.Roles)('ADMIN', 'TRUONG_BCVH', 'LANH_DAO_TTVH', 'PHO_BCVH'),
    (0, swagger_1.ApiOperation)({ summary: 'Lấy danh sách KPI của nhân viên trong đơn vị' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('month')),
    __param(2, (0, common_1.Query)('year')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, Number]),
    __metadata("design:returntype", Promise)
], KpiController.prototype, "getOrgKpis", null);
__decorate([
    (0, common_1.Post)('assign'),
    (0, roles_decorator_1.Roles)('ADMIN', 'TRUONG_BCVH', 'LANH_DAO_TTVH', 'PHO_BCVH'),
    (0, swagger_1.ApiOperation)({ summary: 'Giao hoặc cập nhật KPI cho nhân viên' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], KpiController.prototype, "assignKpi", null);
__decorate([
    (0, common_1.Post)('cycles'),
    (0, roles_decorator_1.Roles)('ADMIN', 'LANH_DAO_TTVH', 'TRUONG_BCVH'),
    (0, swagger_1.ApiOperation)({ summary: 'Tạo chu kỳ KPI mới' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], KpiController.prototype, "createCycle", null);
__decorate([
    (0, common_1.Get)('cycles'),
    (0, roles_decorator_1.Roles)('ADMIN', 'LANH_DAO_TTVH', 'TRUONG_BCVH', 'PHO_BCVH'),
    (0, swagger_1.ApiOperation)({ summary: 'Lấy danh sách chu kỳ KPI' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], KpiController.prototype, "getCycles", null);
__decorate([
    (0, common_1.Get)('cycles/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Lấy chi tiết chu kỳ KPI' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], KpiController.prototype, "getCycleById", null);
__decorate([
    (0, common_1.Put)('cycles/:id/status'),
    (0, roles_decorator_1.Roles)('ADMIN', 'LANH_DAO_TTVH', 'TRUONG_BCVH'),
    (0, swagger_1.ApiOperation)({ summary: 'Cập nhật trạng thái chu kỳ' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], KpiController.prototype, "updateCycleStatus", null);
__decorate([
    (0, common_1.Post)('assignments'),
    (0, roles_decorator_1.Roles)('ADMIN', 'LANH_DAO_TTVH', 'TRUONG_BCVH', 'PHO_BCVH'),
    (0, swagger_1.ApiOperation)({ summary: 'Giao KPI cho nhân viên trong chu kỳ' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], KpiController.prototype, "createAssignment", null);
__decorate([
    (0, common_1.Get)('assignments/my'),
    (0, swagger_1.ApiOperation)({ summary: 'Lấy danh sách KPI của tôi' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('cycleId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], KpiController.prototype, "getMyAssignments", null);
__decorate([
    (0, common_1.Get)('assignments/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Lấy chi tiết KPI assignment' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], KpiController.prototype, "getAssignmentById", null);
__decorate([
    (0, common_1.Post)('assignments/:id/accept'),
    (0, swagger_1.ApiOperation)({ summary: 'Chấp nhận KPI được giao' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], KpiController.prototype, "acceptAssignment", null);
__decorate([
    (0, common_1.Post)('assignments/:id/reject'),
    (0, swagger_1.ApiOperation)({ summary: 'Từ chối KPI được giao (cần lý do)' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], KpiController.prototype, "rejectAssignment", null);
__decorate([
    (0, common_1.Post)('assignments/:id/start'),
    (0, swagger_1.ApiOperation)({ summary: 'Bắt đầu thực hiện KPI' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], KpiController.prototype, "startProgress", null);
__decorate([
    (0, common_1.Put)('targets/:id/progress'),
    (0, swagger_1.ApiOperation)({ summary: 'Cập nhật tiến độ mục tiêu' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], KpiController.prototype, "updateTargetProgress", null);
__decorate([
    (0, common_1.Post)('assignments/:id/self-evaluate'),
    (0, swagger_1.ApiOperation)({ summary: 'Tự đánh giá KPI' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], KpiController.prototype, "selfEvaluate", null);
__decorate([
    (0, common_1.Post)('assignments/:id/review'),
    (0, roles_decorator_1.Roles)('ADMIN', 'LANH_DAO_TTVH', 'TRUONG_BCVH', 'PHO_BCVH'),
    (0, swagger_1.ApiOperation)({ summary: 'Lãnh đạo review và chấm điểm KPI' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], KpiController.prototype, "reviewAssignment", null);
__decorate([
    (0, common_1.Post)('assignments/:id/close'),
    (0, roles_decorator_1.Roles)('ADMIN', 'LANH_DAO_TTVH', 'TRUONG_BCVH'),
    (0, swagger_1.ApiOperation)({ summary: 'Đóng KPI assignment' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], KpiController.prototype, "closeAssignment", null);
exports.KpiController = KpiController = __decorate([
    (0, swagger_1.ApiTags)('KPI - Digital Governance'),
    (0, common_1.Controller)('kpi'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, swagger_1.ApiBearerAuth)(),
    __metadata("design:paramtypes", [kpi_service_1.KpiService])
], KpiController);
//# sourceMappingURL=kpi.controller.js.map