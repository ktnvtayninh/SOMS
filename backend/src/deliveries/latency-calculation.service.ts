import { Injectable } from '@nestjs/common';
import { Decimal } from '@prisma/client/runtime/library';

// Types
export interface KPIConfig {
    urbanGreenThreshold: number;   // Nội thành xanh < 8h
    urbanYellowThreshold: number;  // Nội thành vàng < 12h
    urbanRedThreshold: number;     // Nội thành đỏ >= 14h
    ruralGreenThreshold: number;   // Ngoại thành xanh < 12h
    ruralYellowThreshold: number;  // Ngoại thành vàng < 14h
    ruralRedThreshold: number;     // Ngoại thành đỏ >= 18h
    collectionThreshold: number;   // Thu gom ra tỉnh < 24h
    greenMultiplier: number;       // 1.0
    yellowMultiplier: number;      // 0.8
    redMultiplier: number;         // 0.5
}

export type ZoneType = 'URBAN' | 'RURAL';
export type QualityColor = 'GREEN' | 'YELLOW' | 'RED';

export interface LatencyResult {
    latencyHours: number;
    qualityMultiplier: number;
    qualityColor: QualityColor;
    calculatedIncome: number;
    isOnTime: boolean;
    message: string;
}

// Cấu hình mặc định
export const DEFAULT_KPI_CONFIG: KPIConfig = {
    urbanGreenThreshold: 8,
    urbanYellowThreshold: 12,
    urbanRedThreshold: 14,
    ruralGreenThreshold: 12,
    ruralYellowThreshold: 14,
    ruralRedThreshold: 18,
    collectionThreshold: 24,
    greenMultiplier: 1.0,
    yellowMultiplier: 0.8,
    redMultiplier: 0.5,
};

/**
 * Dịch vụ tính toán Latency và Chất lượng Phát hàng
 * Triển khai hệ thống đèn giao thông Xanh/Vàng/Đỏ
 */
@Injectable()
export class LatencyCalculationService {
    private config: KPIConfig;

    constructor() {
        this.config = { ...DEFAULT_KPI_CONFIG };
    }

    updateConfig(newConfig: Partial<KPIConfig>): void {
        this.config = { ...this.config, ...newConfig };
    }

    getConfig(): KPIConfig {
        return { ...this.config };
    }

    private calculateHoursDiff(start: Date, end: Date): number {
        const diffMs = end.getTime() - start.getTime();
        return diffMs / (1000 * 60 * 60);
    }

    /**
     * Tính Quality Multiplier theo loại vùng
     */
    calculateQualityMultiplier(
        latencyHours: number,
        zoneType: ZoneType
    ): { multiplier: number; color: QualityColor; message: string } {
        let greenThreshold: number;
        let yellowThreshold: number;
        const zoneLabel = zoneType === 'URBAN' ? 'Nội thành' : 'Ngoại thành';

        if (zoneType === 'URBAN') {
            greenThreshold = this.config.urbanGreenThreshold;
            yellowThreshold = this.config.urbanYellowThreshold;
        } else {
            greenThreshold = this.config.ruralGreenThreshold;
            yellowThreshold = this.config.ruralYellowThreshold;
        }

        if (latencyHours < greenThreshold) {
            return {
                multiplier: this.config.greenMultiplier,
                color: 'GREEN',
                message: `${zoneLabel}: Đạt chuẩn XANH (< ${greenThreshold}h). Thực tế: ${latencyHours.toFixed(2)}h`,
            };
        } else if (latencyHours < yellowThreshold) {
            return {
                multiplier: this.config.yellowMultiplier,
                color: 'YELLOW',
                message: `${zoneLabel}: Mức VÀNG (${greenThreshold}-${yellowThreshold}h). Thực tế: ${latencyHours.toFixed(2)}h`,
            };
        } else {
            return {
                multiplier: this.config.redMultiplier,
                color: 'RED',
                message: `${zoneLabel}: Mức ĐỎ. Thực tế: ${latencyHours.toFixed(2)}h`,
            };
        }
    }

    /**
     * Tính thu nhập cho 1 đơn giao hàng
     * Formula: Income = Unit_Price * Quality_Multiplier * Complexity_Factor
     */
    calculateDeliveryIncome(
        timestampReceived: Date,
        timestampDelivered: Date,
        unitPrice: number | Decimal,
        complexityFactor: number | Decimal,
        zoneType: ZoneType = 'URBAN'
    ): LatencyResult {
        const latencyHours = this.calculateHoursDiff(timestampReceived, timestampDelivered);

        if (latencyHours < 0) {
            throw new Error('Thời gian phát trước thời gian nhận - Lỗi dữ liệu');
        }

        const qualityResult = this.calculateQualityMultiplier(latencyHours, zoneType);

        const price = typeof unitPrice === 'number' ? unitPrice : Number(unitPrice);
        const complexity = typeof complexityFactor === 'number' ? complexityFactor : Number(complexityFactor);

        const calculatedIncome = price * qualityResult.multiplier * complexity;

        return {
            latencyHours: Math.round(latencyHours * 100) / 100,
            qualityMultiplier: qualityResult.multiplier,
            qualityColor: qualityResult.color,
            calculatedIncome: Math.round(calculatedIncome),
            isOnTime: qualityResult.color === 'GREEN',
            message: qualityResult.message,
        };
    }

    /**
     * Tính thu gom (Collection) < 24h
     */
    calculateCollectionLatency(
        timestampReceived: Date,
        timestampOutOfProvince: Date
    ): { latencyHours: number; qualityMultiplier: number; isOnTime: boolean } {
        const latencyHours = this.calculateHoursDiff(timestampReceived, timestampOutOfProvince);

        if (latencyHours < 0) {
            throw new Error('Thời gian ra tỉnh trước thời gian nhận - Lỗi dữ liệu');
        }

        const isOnTime = latencyHours < this.config.collectionThreshold;

        return {
            latencyHours: Math.round(latencyHours * 100) / 100,
            qualityMultiplier: isOnTime ? this.config.greenMultiplier : this.config.redMultiplier,
            isOnTime,
        };
    }
}
