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
exports.ExcelImportService = void 0;
const common_1 = require("@nestjs/common");
const XLSX = __importStar(require("xlsx"));
const prisma_service_1 = require("../prisma/prisma.service");
let ExcelImportService = class ExcelImportService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async importDeliveries(buffer, fileName, userId) {
        const workbook = XLSX.read(buffer, { type: 'buffer', cellDates: true });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const rows = XLSX.utils.sheet_to_json(worksheet);
        if (rows.length === 0) {
            throw new common_1.BadRequestException('File Excel không có dữ liệu');
        }
        const batch = await this.prisma.importBatch.create({
            data: {
                fileName,
                totalRows: rows.length,
                importType: 'DELIVERY',
                importedById: userId,
                status: 'PROCESSING',
            },
        });
        const errors = [];
        let successCount = 0;
        for (let i = 0; i < rows.length; i++) {
            try {
                const row = rows[i];
                const data = this.mapRowToDelivery(row, i + 2);
                await this.createOrUpdateDelivery(data, batch.id);
                successCount++;
            }
            catch (error) {
                errors.push({
                    row: i + 2,
                    message: error instanceof Error ? error.message : 'Lỗi không xác định',
                });
            }
        }
        await this.prisma.importBatch.update({
            where: { id: batch.id },
            data: {
                successRows: successCount,
                failedRows: errors.length,
                status: errors.length === rows.length ? 'FAILED' : 'COMPLETED',
                errorLog: errors.length > 0 ? JSON.stringify(errors) : null,
            },
        });
        return {
            totalRows: rows.length,
            successRows: successCount,
            failedRows: errors.length,
            errors: errors.slice(0, 20),
            batchId: batch.id,
        };
    }
    mapRowToDelivery(row, rowNum) {
        const trackingId = this.findColumnValue(row, [
            'trackingId', 'tracking_id', 'ma_van_don', 'Ma van don', 'Mã vận đơn',
            'MVD', 'MaVanDon', 'TRACKING_ID'
        ]);
        if (!trackingId) {
            throw new Error(`Dòng ${rowNum}: Thiếu mã vận đơn`);
        }
        const deliveryTypeStr = this.findColumnValue(row, [
            'deliveryType', 'delivery_type', 'loai_dich_vu', 'Loại dịch vụ', 'LoaiDichVu'
        ]) || 'PHAT_RE';
        const deliveryType = this.mapDeliveryType(deliveryTypeStr);
        return {
            trackingId: String(trackingId).trim(),
            deliveryType,
            recipientName: this.findColumnValue(row, [
                'recipientName', 'recipient_name', 'ten_nguoi_nhan', 'Tên người nhận'
            ]),
            recipientPhone: this.findColumnValue(row, [
                'recipientPhone', 'phone', 'sdt', 'SDT', 'Số điện thoại'
            ]),
            recipientAddress: this.findColumnValue(row, [
                'recipientAddress', 'address', 'dia_chi', 'Địa chỉ'
            ]),
            recipientWard: this.findColumnValue(row, [
                'ward', 'phuong_xa', 'Phường/Xã'
            ]),
            recipientDistrict: this.findColumnValue(row, [
                'district', 'quan_huyen', 'Quận/Huyện'
            ]),
            latitude: this.parseNumber(this.findColumnValue(row, ['latitude', 'lat', 'vi_do'])),
            longitude: this.parseNumber(this.findColumnValue(row, ['longitude', 'lng', 'kinh_do'])),
            timestampReceived: this.parseDate(this.findColumnValue(row, [
                'timestampReceived', 'ngay_nhan', 'Ngày nhận', 'ThoiGianNhan'
            ])),
            declaredValue: this.parseNumber(this.findColumnValue(row, [
                'declaredValue', 'gia_tri', 'Giá trị khai báo'
            ])),
            codAmount: this.parseNumber(this.findColumnValue(row, [
                'codAmount', 'cod', 'COD', 'Tiền COD'
            ])),
            unitPrice: this.parseNumber(this.findColumnValue(row, [
                'unitPrice', 'don_gia', 'Đơn giá'
            ])),
            bcpCode: this.findColumnValue(row, [
                'bcpCode', 'bcp', 'BCP', 'Ma_BCP'
            ]),
        };
    }
    findColumnValue(row, possibleNames) {
        for (const name of possibleNames) {
            if (row[name] !== undefined && row[name] !== null && row[name] !== '') {
                return row[name];
            }
        }
        return undefined;
    }
    mapDeliveryType(typeStr) {
        const typeMap = {
            'phat_re': 'PHAT_RE',
            'phát rẻ': 'PHAT_RE',
            'phat_nhanh': 'PHAT_NHANH',
            'phát nhanh': 'PHAT_NHANH',
            'thu_ho': 'THU_HO',
            'thu hộ': 'THU_HO',
            'cod': 'THU_HO',
            'chuyen_hoan': 'CHUYEN_HOAN',
            'chuyển hoàn': 'CHUYEN_HOAN',
            'nhan_tai_bcp': 'NHAN_TAI_BCP',
        };
        const normalized = typeStr.toLowerCase().trim();
        return typeMap[normalized] || 'PHAT_RE';
    }
    parseNumber(value) {
        if (value === undefined || value === null || value === '')
            return undefined;
        const num = Number(value);
        return isNaN(num) ? undefined : num;
    }
    parseDate(value) {
        if (value === undefined || value === null || value === '')
            return undefined;
        if (value instanceof Date)
            return value;
        const date = new Date(value);
        return isNaN(date.getTime()) ? undefined : date;
    }
    async createOrUpdateDelivery(data, batchId) {
        let bcpId;
        if (data.bcpCode) {
            const bcp = await this.prisma.organization.findUnique({
                where: { code: data.bcpCode },
            });
            bcpId = bcp?.id;
        }
        await this.prisma.delivery.upsert({
            where: { trackingId: data.trackingId },
            create: {
                trackingId: data.trackingId,
                deliveryType: data.deliveryType,
                recipientName: data.recipientName,
                recipientPhone: data.recipientPhone,
                recipientAddress: data.recipientAddress,
                recipientWard: data.recipientWard,
                recipientDistrict: data.recipientDistrict,
                latitude: data.latitude,
                longitude: data.longitude,
                timestampReceived: data.timestampReceived,
                declaredValue: data.declaredValue || 0,
                codAmount: data.codAmount || 0,
                unitPrice: data.unitPrice || 0,
                bcpId,
                importBatchId: batchId,
                importedAt: new Date(),
                status: 'RECEIVED',
            },
            update: {
                recipientName: data.recipientName,
                recipientPhone: data.recipientPhone,
                recipientAddress: data.recipientAddress,
                latitude: data.latitude,
                longitude: data.longitude,
                declaredValue: data.declaredValue,
                codAmount: data.codAmount,
                unitPrice: data.unitPrice,
                importBatchId: batchId,
                importedAt: new Date(),
            },
        });
    }
};
exports.ExcelImportService = ExcelImportService;
exports.ExcelImportService = ExcelImportService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ExcelImportService);
//# sourceMappingURL=excel-import.service.js.map