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
exports.LatencyCalculationService = exports.DEFAULT_KPI_CONFIG = void 0;
const common_1 = require("@nestjs/common");
exports.DEFAULT_KPI_CONFIG = {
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
let LatencyCalculationService = class LatencyCalculationService {
    config;
    constructor() {
        this.config = { ...exports.DEFAULT_KPI_CONFIG };
    }
    updateConfig(newConfig) {
        this.config = { ...this.config, ...newConfig };
    }
    getConfig() {
        return { ...this.config };
    }
    calculateHoursDiff(start, end) {
        const diffMs = end.getTime() - start.getTime();
        return diffMs / (1000 * 60 * 60);
    }
    calculateQualityMultiplier(latencyHours, zoneType) {
        let greenThreshold;
        let yellowThreshold;
        const zoneLabel = zoneType === 'URBAN' ? 'Nội thành' : 'Ngoại thành';
        if (zoneType === 'URBAN') {
            greenThreshold = this.config.urbanGreenThreshold;
            yellowThreshold = this.config.urbanYellowThreshold;
        }
        else {
            greenThreshold = this.config.ruralGreenThreshold;
            yellowThreshold = this.config.ruralYellowThreshold;
        }
        if (latencyHours < greenThreshold) {
            return {
                multiplier: this.config.greenMultiplier,
                color: 'GREEN',
                message: `${zoneLabel}: Đạt chuẩn XANH (< ${greenThreshold}h). Thực tế: ${latencyHours.toFixed(2)}h`,
            };
        }
        else if (latencyHours < yellowThreshold) {
            return {
                multiplier: this.config.yellowMultiplier,
                color: 'YELLOW',
                message: `${zoneLabel}: Mức VÀNG (${greenThreshold}-${yellowThreshold}h). Thực tế: ${latencyHours.toFixed(2)}h`,
            };
        }
        else {
            return {
                multiplier: this.config.redMultiplier,
                color: 'RED',
                message: `${zoneLabel}: Mức ĐỎ. Thực tế: ${latencyHours.toFixed(2)}h`,
            };
        }
    }
    calculateDeliveryIncome(timestampReceived, timestampDelivered, unitPrice, complexityFactor, zoneType = 'URBAN') {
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
    calculateCollectionLatency(timestampReceived, timestampOutOfProvince) {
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
};
exports.LatencyCalculationService = LatencyCalculationService;
exports.LatencyCalculationService = LatencyCalculationService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], LatencyCalculationService);
//# sourceMappingURL=latency-calculation.service.js.map