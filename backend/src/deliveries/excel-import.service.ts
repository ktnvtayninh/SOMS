import { Injectable, BadRequestException } from '@nestjs/common';
import * as XLSX from 'xlsx';
import { PrismaService } from '../prisma/prisma.service';
import { DeliveryType, DeliveryStatus } from '@prisma/client';

export interface ImportResult {
    totalRows: number;
    successRows: number;
    failedRows: number;
    errors: { row: number; message: string }[];
    batchId: string;
}

interface DeliveryRowData {
    trackingId: string;
    deliveryType: string;
    recipientName?: string;
    recipientPhone?: string;
    recipientAddress?: string;
    recipientWard?: string;
    recipientDistrict?: string;
    latitude?: number;
    longitude?: number;
    timestampReceived?: Date;
    declaredValue?: number;
    codAmount?: number;
    unitPrice?: number;
    bcpCode?: string;
}

@Injectable()
export class ExcelImportService {
    constructor(private prisma: PrismaService) { }

    /**
     * Import file Excel đơn hàng
     */
    async importDeliveries(
        buffer: Buffer,
        fileName: string,
        userId: string
    ): Promise<ImportResult> {
        // Parse Excel
        const workbook = XLSX.read(buffer, { type: 'buffer', cellDates: true });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet);

        if (rows.length === 0) {
            throw new BadRequestException('File Excel không có dữ liệu');
        }

        // Tạo batch import
        const batch = await this.prisma.importBatch.create({
            data: {
                fileName,
                totalRows: rows.length,
                importType: 'DELIVERY',
                importedById: userId,
                status: 'PROCESSING',
            },
        });

        const errors: { row: number; message: string }[] = [];
        let successCount = 0;

        // Xử lý từng dòng
        for (let i = 0; i < rows.length; i++) {
            try {
                const row = rows[i];
                const data = this.mapRowToDelivery(row, i + 2); // +2 vì row 1 là header

                await this.createOrUpdateDelivery(data, batch.id);
                successCount++;
            } catch (error) {
                errors.push({
                    row: i + 2,
                    message: error instanceof Error ? error.message : 'Lỗi không xác định',
                });
            }
        }

        // Cập nhật batch status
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
            errors: errors.slice(0, 20), // Chỉ trả về 20 lỗi đầu
            batchId: batch.id,
        };
    }

    /**
     * Map dòng Excel sang DeliveryRowData
     */
    private mapRowToDelivery(row: Record<string, unknown>, rowNum: number): DeliveryRowData {
        // Tìm tracking ID từ các tên cột có thể
        const trackingId = this.findColumnValue(row, [
            'trackingId', 'tracking_id', 'ma_van_don', 'Ma van don', 'Mã vận đơn',
            'MVD', 'MaVanDon', 'TRACKING_ID'
        ]) as string;

        if (!trackingId) {
            throw new Error(`Dòng ${rowNum}: Thiếu mã vận đơn`);
        }

        // Map delivery type
        const deliveryTypeStr = this.findColumnValue(row, [
            'deliveryType', 'delivery_type', 'loai_dich_vu', 'Loại dịch vụ', 'LoaiDichVu'
        ]) as string || 'PHAT_RE';

        const deliveryType = this.mapDeliveryType(deliveryTypeStr);

        return {
            trackingId: String(trackingId).trim(),
            deliveryType,
            recipientName: this.findColumnValue(row, [
                'recipientName', 'recipient_name', 'ten_nguoi_nhan', 'Tên người nhận'
            ]) as string,
            recipientPhone: this.findColumnValue(row, [
                'recipientPhone', 'phone', 'sdt', 'SDT', 'Số điện thoại'
            ]) as string,
            recipientAddress: this.findColumnValue(row, [
                'recipientAddress', 'address', 'dia_chi', 'Địa chỉ'
            ]) as string,
            recipientWard: this.findColumnValue(row, [
                'ward', 'phuong_xa', 'Phường/Xã'
            ]) as string,
            recipientDistrict: this.findColumnValue(row, [
                'district', 'quan_huyen', 'Quận/Huyện'
            ]) as string,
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
            ]) as string,
        };
    }

    /**
     * Tìm giá trị cột theo nhiều tên có thể
     */
    private findColumnValue(row: Record<string, unknown>, possibleNames: string[]): unknown {
        for (const name of possibleNames) {
            if (row[name] !== undefined && row[name] !== null && row[name] !== '') {
                return row[name];
            }
        }
        return undefined;
    }

    /**
     * Map loại dịch vụ từ text sang enum
     */
    private mapDeliveryType(typeStr: string): string {
        const typeMap: Record<string, DeliveryType> = {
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

    private parseNumber(value: unknown): number | undefined {
        if (value === undefined || value === null || value === '') return undefined;
        const num = Number(value);
        return isNaN(num) ? undefined : num;
    }

    private parseDate(value: unknown): Date | undefined {
        if (value === undefined || value === null || value === '') return undefined;
        if (value instanceof Date) return value;
        const date = new Date(value as string);
        return isNaN(date.getTime()) ? undefined : date;
    }

    /**
     * Tạo hoặc cập nhật đơn hàng
     */
    private async createOrUpdateDelivery(data: DeliveryRowData, batchId: string): Promise<void> {
        // Tìm BCP theo code
        let bcpId: string | undefined;
        if (data.bcpCode) {
            const bcp = await this.prisma.organization.findUnique({
                where: { code: data.bcpCode },
            });
            bcpId = bcp?.id;
        }

        // Upsert delivery
        await this.prisma.delivery.upsert({
            where: { trackingId: data.trackingId },
            create: {
                trackingId: data.trackingId,
                deliveryType: data.deliveryType as DeliveryType,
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
}
