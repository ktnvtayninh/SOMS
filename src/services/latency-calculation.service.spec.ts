/**
 * SOMS - Smart Operations Management System
 * Unit Tests cho Latency Calculation Service
 */

import LatencyCalculationService, {
    DEFAULT_KPI_CONFIG,
    DeliveryData,
    KPIConfig,
    LatencyResult,
} from './latency-calculation.service';

describe('LatencyCalculationService', () => {
    let service: LatencyCalculationService;

    beforeEach(() => {
        service = new LatencyCalculationService();
    });

    // Helper function để tạo Date
    const createDate = (hoursFromNow: number): Date => {
        const date = new Date();
        date.setHours(date.getHours() + hoursFromNow);
        return date;
    };

    describe('Khởi tạo và Cấu hình', () => {
        it('nên sử dụng cấu hình mặc định khi không truyền tham số', () => {
            const config = service.getConfig();
            expect(config).toEqual(DEFAULT_KPI_CONFIG);
        });

        it('nên cho phép ghi đè một phần cấu hình', () => {
            const customService = new LatencyCalculationService({
                urbanGreenThreshold: 6,
                greenMultiplier: 1.2,
            });
            const config = customService.getConfig();
            expect(config.urbanGreenThreshold).toBe(6);
            expect(config.greenMultiplier).toBe(1.2);
            expect(config.ruralGreenThreshold).toBe(DEFAULT_KPI_CONFIG.ruralGreenThreshold);
        });

        it('nên cập nhật cấu hình qua updateConfig()', () => {
            service.updateConfig({ urbanGreenThreshold: 10 });
            expect(service.getConfig().urbanGreenThreshold).toBe(10);
        });
    });

    describe('Tính Quality Multiplier - Nội thành (Urban)', () => {
        it('nên trả về XANH (1.0) khi latency < 8h', () => {
            const result = service.calculateQualityMultiplier(5, 'URBAN');
            expect(result.color).toBe('GREEN');
            expect(result.multiplier).toBe(1.0);
        });

        it('nên trả về XANH (1.0) khi latency = 7.99h (sát ngưỡng)', () => {
            const result = service.calculateQualityMultiplier(7.99, 'URBAN');
            expect(result.color).toBe('GREEN');
            expect(result.multiplier).toBe(1.0);
        });

        it('nên trả về VÀNG (0.8) khi latency = 8h', () => {
            const result = service.calculateQualityMultiplier(8, 'URBAN');
            expect(result.color).toBe('YELLOW');
            expect(result.multiplier).toBe(0.8);
        });

        it('nên trả về VÀNG (0.8) khi latency = 10h', () => {
            const result = service.calculateQualityMultiplier(10, 'URBAN');
            expect(result.color).toBe('YELLOW');
            expect(result.multiplier).toBe(0.8);
        });

        it('nên trả về ĐỎ (0.5) khi latency >= 12h', () => {
            const result = service.calculateQualityMultiplier(12, 'URBAN');
            expect(result.color).toBe('RED');
            expect(result.multiplier).toBe(0.5);
        });

        it('nên trả về ĐỎ (0.5) khi latency = 24h', () => {
            const result = service.calculateQualityMultiplier(24, 'URBAN');
            expect(result.color).toBe('RED');
            expect(result.multiplier).toBe(0.5);
        });
    });

    describe('Tính Quality Multiplier - Ngoại thành (Rural)', () => {
        it('nên trả về XANH (1.0) khi latency < 12h', () => {
            const result = service.calculateQualityMultiplier(10, 'RURAL');
            expect(result.color).toBe('GREEN');
            expect(result.multiplier).toBe(1.0);
        });

        it('nên trả về XANH (1.0) khi latency = 11.99h', () => {
            const result = service.calculateQualityMultiplier(11.99, 'RURAL');
            expect(result.color).toBe('GREEN');
            expect(result.multiplier).toBe(1.0);
        });

        it('nên trả về VÀNG (0.8) khi latency = 12h', () => {
            const result = service.calculateQualityMultiplier(12, 'RURAL');
            expect(result.color).toBe('YELLOW');
            expect(result.multiplier).toBe(0.8);
        });

        it('nên trả về VÀNG (0.8) khi latency = 13h', () => {
            const result = service.calculateQualityMultiplier(13, 'RURAL');
            expect(result.color).toBe('YELLOW');
            expect(result.multiplier).toBe(0.8);
        });

        it('nên trả về ĐỎ (0.5) khi latency >= 14h', () => {
            const result = service.calculateQualityMultiplier(14, 'RURAL');
            expect(result.color).toBe('RED');
            expect(result.multiplier).toBe(0.5);
        });
    });

    describe('Tính Thu nhập Giao hàng', () => {
        const baseDelivery: DeliveryData = {
            id: 'test-001',
            trackingId: 'TN123456789',
            deliveryType: 'PHAT_RE',
            zoneType: 'URBAN',
            timestampReceived: new Date('2024-01-15T08:00:00'),
            timestampDelivered: new Date('2024-01-15T12:00:00'), // 4h sau
            unitPrice: 10000,
            complexityFactor: 1.0,
        };

        it('nên tính đúng thu nhập khi đạt XANH', () => {
            const result = service.calculateDeliveryLatency(baseDelivery);

            expect(result.latencyHours).toBe(4);
            expect(result.qualityColor).toBe('GREEN');
            expect(result.qualityMultiplier).toBe(1.0);
            expect(result.calculatedIncome).toBe(10000); // 10000 * 1.0 * 1.0
            expect(result.isOnTime).toBe(true);
        });

        it('nên tính đúng thu nhập khi mức VÀNG', () => {
            const delivery: DeliveryData = {
                ...baseDelivery,
                timestampDelivered: new Date('2024-01-15T18:00:00'), // 10h sau
            };
            const result = service.calculateDeliveryLatency(delivery);

            expect(result.latencyHours).toBe(10);
            expect(result.qualityColor).toBe('YELLOW');
            expect(result.qualityMultiplier).toBe(0.8);
            expect(result.calculatedIncome).toBe(8000); // 10000 * 0.8 * 1.0
            expect(result.isOnTime).toBe(false);
        });

        it('nên tính đúng thu nhập khi mức ĐỎ', () => {
            const delivery: DeliveryData = {
                ...baseDelivery,
                timestampDelivered: new Date('2024-01-15T22:00:00'), // 14h sau
            };
            const result = service.calculateDeliveryLatency(delivery);

            expect(result.latencyHours).toBe(14);
            expect(result.qualityColor).toBe('RED');
            expect(result.qualityMultiplier).toBe(0.5);
            expect(result.calculatedIncome).toBe(5000); // 10000 * 0.5 * 1.0
            expect(result.isOnTime).toBe(false);
        });

        it('nên áp dụng Complexity Factor', () => {
            const delivery: DeliveryData = {
                ...baseDelivery,
                complexityFactor: 1.5, // Vùng khó
            };
            const result = service.calculateDeliveryLatency(delivery);

            expect(result.calculatedIncome).toBe(15000); // 10000 * 1.0 * 1.5
        });

        it('nên xử lý đơn hàng chưa phát thành công', () => {
            const delivery: DeliveryData = {
                ...baseDelivery,
                timestampDelivered: undefined,
            };
            const result = service.calculateDeliveryLatency(delivery);

            expect(result.calculatedIncome).toBe(0);
            expect(result.qualityColor).toBe('RED');
            expect(result.isOnTime).toBe(false);
            expect(result.message).toContain('Chưa phát thành công');
        });

        it('nên throw error khi thiếu timestampReceived', () => {
            const delivery: DeliveryData = {
                ...baseDelivery,
                timestampReceived: undefined as any,
            };

            expect(() => service.calculateDeliveryLatency(delivery)).toThrow(
                'Thiếu thời điểm nhận hàng'
            );
        });

        it('nên throw error khi thời gian phát trước thời gian nhận', () => {
            const delivery: DeliveryData = {
                ...baseDelivery,
                timestampReceived: new Date('2024-01-15T12:00:00'),
                timestampDelivered: new Date('2024-01-15T08:00:00'), // Trước nhận
            };

            expect(() => service.calculateDeliveryLatency(delivery)).toThrow(
                'Thời gian phát trước thời gian nhận'
            );
        });
    });

    describe('Tính Thu gom (Collection)', () => {
        it('nên trả về multiplier 1.0 khi < 24h', () => {
            const received = new Date('2024-01-15T08:00:00');
            const outOfProvince = new Date('2024-01-16T06:00:00'); // 22h sau

            const result = service.calculateCollectionLatency(received, outOfProvince);

            expect(result.latencyHours).toBe(22);
            expect(result.qualityMultiplier).toBe(1.0);
            expect(result.isOnTime).toBe(true);
        });

        it('nên trả về multiplier 0.5 khi >= 24h', () => {
            const received = new Date('2024-01-15T08:00:00');
            const outOfProvince = new Date('2024-01-16T10:00:00'); // 26h sau

            const result = service.calculateCollectionLatency(received, outOfProvince);

            expect(result.latencyHours).toBe(26);
            expect(result.qualityMultiplier).toBe(0.5);
            expect(result.isOnTime).toBe(false);
        });

        it('nên throw error khi thời gian không hợp lệ', () => {
            const received = new Date('2024-01-16T08:00:00');
            const outOfProvince = new Date('2024-01-15T08:00:00'); // Trước nhận

            expect(() =>
                service.calculateCollectionLatency(received, outOfProvince)
            ).toThrow('Thời gian ra tỉnh trước thời gian nhận');
        });
    });

    describe('Tính toán hàng loạt', () => {
        const deliveries: DeliveryData[] = [
            {
                id: 'test-001',
                trackingId: 'TN001',
                deliveryType: 'PHAT_RE',
                zoneType: 'URBAN',
                timestampReceived: new Date('2024-01-15T08:00:00'),
                timestampDelivered: new Date('2024-01-15T12:00:00'), // 4h - XANH
                unitPrice: 10000,
                complexityFactor: 1.0,
            },
            {
                id: 'test-002',
                trackingId: 'TN002',
                deliveryType: 'PHAT_RE',
                zoneType: 'URBAN',
                timestampReceived: new Date('2024-01-15T08:00:00'),
                timestampDelivered: new Date('2024-01-15T18:00:00'), // 10h - VÀNG
                unitPrice: 10000,
                complexityFactor: 1.0,
            },
            {
                id: 'test-003',
                trackingId: 'TN003',
                deliveryType: 'PHAT_RE',
                zoneType: 'URBAN',
                timestampReceived: new Date('2024-01-15T08:00:00'),
                timestampDelivered: new Date('2024-01-15T22:00:00'), // 14h - ĐỎ
                unitPrice: 10000,
                complexityFactor: 1.0,
            },
        ];

        it('nên tính đúng cho nhiều đơn hàng', () => {
            const results = service.calculateBulkDeliveries(deliveries);

            expect(results.size).toBe(3);
            expect(results.get('test-001')?.qualityColor).toBe('GREEN');
            expect(results.get('test-002')?.qualityColor).toBe('YELLOW');
            expect(results.get('test-003')?.qualityColor).toBe('RED');
        });

        it('nên tính tổng thu nhập chính xác', () => {
            const results = service.calculateBulkDeliveries(deliveries);
            const summary = service.calculateTotalIncome(results);

            expect(summary.greenCount).toBe(1);
            expect(summary.yellowCount).toBe(1);
            expect(summary.redCount).toBe(1);
            expect(summary.totalIncome).toBe(23000); // 10000 + 8000 + 5000
            expect(summary.successRate).toBeCloseTo(33.33, 1); // 1/3
        });
    });

    describe('Lấy ngưỡng theo loại vùng', () => {
        it('nên trả về ngưỡng Nội thành', () => {
            const thresholds = service.getThresholdsForZone('URBAN');
            expect(thresholds.green).toBe(8);
            expect(thresholds.yellow).toBe(12);
            expect(thresholds.red).toBe(14);
        });

        it('nên trả về ngưỡng Ngoại thành', () => {
            const thresholds = service.getThresholdsForZone('RURAL');
            expect(thresholds.green).toBe(12);
            expect(thresholds.yellow).toBe(14);
            expect(thresholds.red).toBe(18);
        });
    });
});
