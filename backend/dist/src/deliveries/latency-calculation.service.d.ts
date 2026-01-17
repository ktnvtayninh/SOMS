import { Decimal } from '@prisma/client/runtime/library';
export interface KPIConfig {
    urbanGreenThreshold: number;
    urbanYellowThreshold: number;
    urbanRedThreshold: number;
    ruralGreenThreshold: number;
    ruralYellowThreshold: number;
    ruralRedThreshold: number;
    collectionThreshold: number;
    greenMultiplier: number;
    yellowMultiplier: number;
    redMultiplier: number;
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
export declare const DEFAULT_KPI_CONFIG: KPIConfig;
export declare class LatencyCalculationService {
    private config;
    constructor();
    updateConfig(newConfig: Partial<KPIConfig>): void;
    getConfig(): KPIConfig;
    private calculateHoursDiff;
    calculateQualityMultiplier(latencyHours: number, zoneType: ZoneType): {
        multiplier: number;
        color: QualityColor;
        message: string;
    };
    calculateDeliveryIncome(timestampReceived: Date, timestampDelivered: Date, unitPrice: number | Decimal, complexityFactor: number | Decimal, zoneType?: ZoneType): LatencyResult;
    calculateCollectionLatency(timestampReceived: Date, timestampOutOfProvince: Date): {
        latencyHours: number;
        qualityMultiplier: number;
        isOnTime: boolean;
    };
}
