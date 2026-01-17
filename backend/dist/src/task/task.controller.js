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
exports.TaskController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const roles_guard_1 = require("../auth/guards/roles.guard");
const roles_decorator_1 = require("../auth/decorators/roles.decorator");
const current_user_decorator_1 = require("../auth/decorators/current-user.decorator");
const client_1 = require("@prisma/client");
const work_category_service_1 = require("./work-category.service");
const task_service_1 = require("./task.service");
const submission_service_1 = require("./submission.service");
let TaskController = class TaskController {
    categoryService;
    taskService;
    submissionService;
    constructor(categoryService, taskService, submissionService) {
        this.categoryService = categoryService;
        this.taskService = taskService;
        this.submissionService = submissionService;
    }
    async getCategories(orgId) {
        return this.categoryService.getCategories(orgId);
    }
    async getCategoryStats(orgId) {
        return this.categoryService.getCategoryStats(orgId);
    }
    async getCategory(id) {
        return this.categoryService.getCategory(id);
    }
    async createCategory(orgId, body) {
        return this.categoryService.createCategory({ ...body, orgId });
    }
    async updateCategory(id, body) {
        return this.categoryService.updateCategory(id, body);
    }
    async deleteCategory(id) {
        return this.categoryService.deleteCategory(id);
    }
    async getTasks(orgId, status, categoryId, leaderId) {
        return this.taskService.getTasks({
            orgId,
            status,
            categoryId,
            leaderId,
            parentId: null,
        });
    }
    async getMyTasks(userId, status, month, year) {
        return this.taskService.getMyTasks(userId, {
            status,
            month: month ? parseInt(month, 10) : undefined,
            year: year ? parseInt(year, 10) : undefined,
        });
    }
    async getTaskStats(orgId, month, year) {
        return this.taskService.getTaskStats(orgId, month ? parseInt(month, 10) : undefined, year ? parseInt(year, 10) : undefined);
    }
    async getTask(id) {
        return this.taskService.getTask(id);
    }
    async createTask(userId, orgId, body) {
        return this.taskService.createTask({
            ...body,
            startDate: new Date(body.startDate),
            deadline: new Date(body.deadline),
            assignedById: userId,
            orgId,
        });
    }
    async updateTask(id, userId, body) {
        return this.taskService.updateTask(id, userId, {
            ...body,
            deadline: body.deadline ? new Date(body.deadline) : undefined,
        });
    }
    async acceptTask(id, userId) {
        return this.taskService.acceptTask(id, userId);
    }
    async startTask(id, userId) {
        return this.taskService.startTask(id, userId);
    }
    async createSubTask(parentId, userId, body) {
        return this.taskService.createSubTask(parentId, userId, {
            ...body,
            deadline: new Date(body.deadline),
        });
    }
    async addCollaborator(taskId, userId, body) {
        return this.taskService.addCollaborator(taskId, userId, body);
    }
    async removeCollaborator(taskId, collaboratorId, userId) {
        return this.taskService.removeCollaborator(taskId, collaboratorId, userId);
    }
    async submitReport(taskId, userId, body) {
        return this.submissionService.submitReport(taskId, userId, body);
    }
    async getPendingReviews(userId) {
        return this.submissionService.getPendingReviews(userId);
    }
    async reviewSubmission(submissionId, userId, body) {
        return this.submissionService.reviewSubmission(submissionId, userId, body);
    }
    async getMonthlyReport(userId, month, year) {
        return this.submissionService.calculateMonthlySummary(userId, parseInt(month, 10), parseInt(year, 10));
    }
    async getUnitReport(orgId, month, year) {
        return this.submissionService.getUnitSummary(orgId, parseInt(month, 10), parseInt(year, 10));
    }
};
exports.TaskController = TaskController;
__decorate([
    (0, common_1.Get)('categories'),
    (0, swagger_1.ApiOperation)({ summary: 'Lấy danh sách loại công việc' }),
    (0, swagger_1.ApiQuery)({ name: 'orgId', required: false }),
    __param(0, (0, common_1.Query)('orgId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TaskController.prototype, "getCategories", null);
__decorate([
    (0, common_1.Get)('categories/stats'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.LANH_DAO_TTVH, client_1.UserRole.CHUYEN_VIEN_TTVH, client_1.UserRole.TRUONG_BCVH),
    (0, swagger_1.ApiOperation)({ summary: 'Thống kê danh mục công việc' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)('orgId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TaskController.prototype, "getCategoryStats", null);
__decorate([
    (0, common_1.Get)('categories/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Chi tiết loại công việc' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TaskController.prototype, "getCategory", null);
__decorate([
    (0, common_1.Post)('categories'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.LANH_DAO_TTVH, client_1.UserRole.CHUYEN_VIEN_TTVH),
    (0, swagger_1.ApiOperation)({ summary: 'Tạo loại công việc mới' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)('orgId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], TaskController.prototype, "createCategory", null);
__decorate([
    (0, common_1.Put)('categories/:id'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.LANH_DAO_TTVH, client_1.UserRole.CHUYEN_VIEN_TTVH),
    (0, swagger_1.ApiOperation)({ summary: 'Cập nhật loại công việc' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], TaskController.prototype, "updateCategory", null);
__decorate([
    (0, common_1.Delete)('categories/:id'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.LANH_DAO_TTVH),
    (0, swagger_1.ApiOperation)({ summary: 'Xóa loại công việc' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TaskController.prototype, "deleteCategory", null);
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Lấy danh sách công việc' }),
    (0, swagger_1.ApiQuery)({ name: 'status', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'categoryId', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'leaderId', required: false }),
    __param(0, (0, current_user_decorator_1.CurrentUser)('orgId')),
    __param(1, (0, common_1.Query)('status')),
    __param(2, (0, common_1.Query)('categoryId')),
    __param(3, (0, common_1.Query)('leaderId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String]),
    __metadata("design:returntype", Promise)
], TaskController.prototype, "getTasks", null);
__decorate([
    (0, common_1.Get)('my'),
    (0, swagger_1.ApiOperation)({ summary: 'Việc của tôi' }),
    (0, swagger_1.ApiQuery)({ name: 'status', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'month', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'year', required: false }),
    __param(0, (0, current_user_decorator_1.CurrentUser)('id')),
    __param(1, (0, common_1.Query)('status')),
    __param(2, (0, common_1.Query)('month')),
    __param(3, (0, common_1.Query)('year')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String]),
    __metadata("design:returntype", Promise)
], TaskController.prototype, "getMyTasks", null);
__decorate([
    (0, common_1.Get)('stats'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.LANH_DAO_TTVH, client_1.UserRole.CHUYEN_VIEN_TTVH, client_1.UserRole.TRUONG_BCVH),
    (0, swagger_1.ApiOperation)({ summary: 'Thống kê công việc' }),
    (0, swagger_1.ApiQuery)({ name: 'month', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'year', required: false }),
    __param(0, (0, current_user_decorator_1.CurrentUser)('orgId')),
    __param(1, (0, common_1.Query)('month')),
    __param(2, (0, common_1.Query)('year')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], TaskController.prototype, "getTaskStats", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Chi tiết công việc' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TaskController.prototype, "getTask", null);
__decorate([
    (0, common_1.Post)(),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.LANH_DAO_TTVH, client_1.UserRole.CHUYEN_VIEN_TTVH, client_1.UserRole.TRUONG_BCVH, client_1.UserRole.PHO_BCVH),
    (0, swagger_1.ApiOperation)({ summary: 'Tạo công việc mới' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)('orgId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], TaskController.prototype, "createTask", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Cập nhật công việc' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], TaskController.prototype, "updateTask", null);
__decorate([
    (0, common_1.Post)(':id/accept'),
    (0, swagger_1.ApiOperation)({ summary: 'Chấp nhận công việc' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], TaskController.prototype, "acceptTask", null);
__decorate([
    (0, common_1.Post)(':id/start'),
    (0, swagger_1.ApiOperation)({ summary: 'Bắt đầu công việc' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], TaskController.prototype, "startTask", null);
__decorate([
    (0, common_1.Post)(':id/subtasks'),
    (0, swagger_1.ApiOperation)({ summary: 'Tạo việc con' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], TaskController.prototype, "createSubTask", null);
__decorate([
    (0, common_1.Post)(':id/collaborators'),
    (0, swagger_1.ApiOperation)({ summary: 'Thêm người phối hợp' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], TaskController.prototype, "addCollaborator", null);
__decorate([
    (0, common_1.Delete)(':id/collaborators/:collaboratorId'),
    (0, swagger_1.ApiOperation)({ summary: 'Xóa người phối hợp' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Param)('collaboratorId')),
    __param(2, (0, current_user_decorator_1.CurrentUser)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], TaskController.prototype, "removeCollaborator", null);
__decorate([
    (0, common_1.Post)(':id/submit'),
    (0, swagger_1.ApiOperation)({ summary: 'Nộp báo cáo công việc' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], TaskController.prototype, "submitReport", null);
__decorate([
    (0, common_1.Get)('reviews/pending'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.LANH_DAO_TTVH, client_1.UserRole.CHUYEN_VIEN_TTVH, client_1.UserRole.TRUONG_BCVH, client_1.UserRole.PHO_BCVH),
    (0, swagger_1.ApiOperation)({ summary: 'Danh sách chờ nghiệm thu' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TaskController.prototype, "getPendingReviews", null);
__decorate([
    (0, common_1.Post)('submissions/:submissionId/review'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.LANH_DAO_TTVH, client_1.UserRole.CHUYEN_VIEN_TTVH, client_1.UserRole.TRUONG_BCVH, client_1.UserRole.PHO_BCVH),
    (0, swagger_1.ApiOperation)({ summary: 'Nghiệm thu & Chấm điểm' }),
    __param(0, (0, common_1.Param)('submissionId')),
    __param(1, (0, current_user_decorator_1.CurrentUser)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], TaskController.prototype, "reviewSubmission", null);
__decorate([
    (0, common_1.Get)('reports/monthly'),
    (0, swagger_1.ApiOperation)({ summary: 'Báo cáo KPI cá nhân tháng' }),
    (0, swagger_1.ApiQuery)({ name: 'month', required: true }),
    (0, swagger_1.ApiQuery)({ name: 'year', required: true }),
    __param(0, (0, current_user_decorator_1.CurrentUser)('id')),
    __param(1, (0, common_1.Query)('month')),
    __param(2, (0, common_1.Query)('year')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], TaskController.prototype, "getMonthlyReport", null);
__decorate([
    (0, common_1.Get)('reports/unit'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.LANH_DAO_TTVH, client_1.UserRole.CHUYEN_VIEN_TTVH, client_1.UserRole.TRUONG_BCVH),
    (0, swagger_1.ApiOperation)({ summary: 'Tổng hợp KPI đơn vị' }),
    (0, swagger_1.ApiQuery)({ name: 'month', required: true }),
    (0, swagger_1.ApiQuery)({ name: 'year', required: true }),
    __param(0, (0, current_user_decorator_1.CurrentUser)('orgId')),
    __param(1, (0, common_1.Query)('month')),
    __param(2, (0, common_1.Query)('year')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], TaskController.prototype, "getUnitReport", null);
exports.TaskController = TaskController = __decorate([
    (0, swagger_1.ApiTags)('Quản lý Công việc'),
    (0, common_1.Controller)('tasks'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    __metadata("design:paramtypes", [work_category_service_1.WorkCategoryService,
        task_service_1.TaskService,
        submission_service_1.SubmissionService])
], TaskController);
//# sourceMappingURL=task.controller.js.map