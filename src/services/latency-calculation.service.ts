/**
 * SOMS - Smart Operations Management System
 * Dịch vụ Tính toán Độ trễ & Chất lượng Giao hàng
 * 
 * Chức năng chính:
 * 1. Tính toán Quality Multiplier (Xanh/Vàng/Đỏ)
 * 2. Phân biệt Nội thành (Urban) vs Ngoại thành (Rural)
 * 3. Áp dụng Collection Rules (< 24h)
 * 4. Tính Thu nhập: Income = Sum(Unit_Price * Quality_Multiplier * Complexity_Factor)
 */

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
export type DeliveryType = 'PHAT_RE' | 'PHAT_NHANH' | 'THU_HO' | 'CHUYEN_HOAN' | 'NHAN_TAI_BCP';

export interface DeliveryData {
  id: string;
  trackingId: string;
  deliveryType: DeliveryType;
  zoneType: ZoneType;
  timestampReceived: Date;     // Thời điểm nhận về BCP
  timestampDelivered?: Date;   // Thời điểm phát thành công
  timestampOutOfProvince?: Date; // Thời điểm ra ngoài tỉnh (cho Collection)
  unitPrice: number;           // Đơn giá
  complexityFactor: number;    // Hệ số độ khó vùng (0.8 - 1.5)
}

export interface LatencyResult {
  latencyHours: number;        // Thời gian xử lý (giờ)
  qualityMultiplier: number;   // Hệ số chất lượng
  qualityColor: QualityColor;  // Màu đèn giao thông
  calculatedIncome: number;    // Thu nhập tính toán
  isOnTime: boolean;           // Đúng giờ?
  message: string;             // Thông báo mô tả
}

export interface CollectionResult {
  latencyHours: number;
  qualityMultiplier: number;
  isOnTime: boolean;
  message: string;
}

// Cấu hình mặc định theo yêu cầu nghiệp vụ
export const DEFAULT_KPI_CONFIG: KPIConfig = {
  urbanGreenThreshold: 8,      // Nội thành: < 8h = Xanh
  urbanYellowThreshold: 12,    // Nội thành: 8-12h = Vàng
  urbanRedThreshold: 14,       // Nội thành: >= 14h = Đỏ
  ruralGreenThreshold: 12,     // Ngoại thành: < 12h = Xanh
  ruralYellowThreshold: 14,    // Ngoại thành: 12-14h = Vàng
  ruralRedThreshold: 18,       // Ngoại thành: >= 18h = Đỏ
  collectionThreshold: 24,     // Thu gom: < 24h = OK
  greenMultiplier: 1.0,
  yellowMultiplier: 0.8,
  redMultiplier: 0.5,
};

/**
 * Lớp dịch vụ tính toán Latency và Chất lượng
 */
export class LatencyCalculationService {
  private config: KPIConfig;

  constructor(config: Partial<KPIConfig> = {}) {
    this.config = { ...DEFAULT_KPI_CONFIG, ...config };
  }

  /**
   * Cập nhật cấu hình KPI
   */
  updateConfig(newConfig: Partial<KPIConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }

  /**
   * Lấy cấu hình hiện tại
   */
  getConfig(): KPIConfig {
    return { ...this.config };
  }

  /**
   * Tính số giờ chênh lệch giữa 2 thời điểm
   */
  private calculateHoursDiff(start: Date, end: Date): number {
    const diffMs = end.getTime() - start.getTime();
    return diffMs / (1000 * 60 * 60); // Chuyển đổi sang giờ
  }

  /**
   * Xác định Quality Multiplier dựa trên latency và loại vùng
   * 
   * Quy tắc GIAO HÀNG:
   * - Nội thành (Urban):
   *   + < 8h: Xanh (1.0)
   *   + 8-12h: Vàng (0.8)
   *   + >= 14h: Đỏ (0.5)
   * 
   * - Ngoại thành (Rural):
   *   + < 12h: Xanh (1.0)
   *   + 12-14h: Vàng (0.8)
   *   + >= 14h: Đỏ (0.5)
   */
  calculateQualityMultiplier(
    latencyHours: number,
    zoneType: ZoneType
  ): { multiplier: number; color: QualityColor; message: string } {
    let greenThreshold: number;
    let yellowThreshold: number;
    let redThreshold: number;
    const zoneLabel = zoneType === 'URBAN' ? 'Nội thành' : 'Ngoại thành';

    if (zoneType === 'URBAN') {
      greenThreshold = this.config.urbanGreenThreshold;
      yellowThreshold = this.config.urbanYellowThreshold;
      redThreshold = this.config.urbanRedThreshold;
    } else {
      greenThreshold = this.config.ruralGreenThreshold;
      yellowThreshold = this.config.ruralYellowThreshold;
      redThreshold = this.config.ruralRedThreshold;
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
        message: `${zoneLabel}: Mức VÀNG (${greenThreshold}-${yellowThreshold}h). Thực tế: ${latencyHours.toFixed(2)}h. Hệ số ${this.config.yellowMultiplier}`,
      };
    } else {
      return {
        multiplier: this.config.redMultiplier,
        color: 'RED',
        message: `${zoneLabel}: Mức ĐỎ (>= ${redThreshold}h). Thực tế: ${latencyHours.toFixed(2)}h. Hệ số ${this.config.redMultiplier}`,
      };
    }
  }

  /**
   * Tính toán kết quả Latency cho 1 đơn giao hàng
   * 
   * Công thức: Income = Unit_Price * Quality_Multiplier * Complexity_Factor
   */
  calculateDeliveryLatency(delivery: DeliveryData): LatencyResult {
    // Kiểm tra dữ liệu đầu vào
    if (!delivery.timestampReceived) {
      throw new Error(`Đơn hàng ${delivery.trackingId}: Thiếu thời điểm nhận hàng`);
    }

    if (!delivery.timestampDelivered) {
      return {
        latencyHours: 0,
        qualityMultiplier: 0,
        qualityColor: 'RED',
        calculatedIncome: 0,
        isOnTime: false,
        message: `Đơn hàng ${delivery.trackingId}: Chưa phát thành công`,
      };
    }

    // Tính latency (số giờ)
    const latencyHours = this.calculateHoursDiff(
      delivery.timestampReceived,
      delivery.timestampDelivered
    );

    // Validate latency
    if (latencyHours < 0) {
      throw new Error(
        `Đơn hàng ${delivery.trackingId}: Thời gian phát trước thời gian nhận - Lỗi dữ liệu`
      );
    }

    // Tính Quality Multiplier
    const qualityResult = this.calculateQualityMultiplier(
      latencyHours,
      delivery.zoneType
    );

    // Validate complexity factor
    const complexityFactor = delivery.complexityFactor ?? 1.0;
    if (complexityFactor < 0.5 || complexityFactor > 2.0) {
      console.warn(
        `Đơn hàng ${delivery.trackingId}: Hệ số độ khó ${complexityFactor} ngoài phạm vi thông thường (0.5-2.0)`
      );
    }

    // Tính thu nhập: Unit_Price * Quality_Multiplier * Complexity_Factor
    const calculatedIncome = 
      delivery.unitPrice * 
      qualityResult.multiplier * 
      complexityFactor;

    const isOnTime = qualityResult.color === 'GREEN';

    return {
      latencyHours: Math.round(latencyHours * 100) / 100, // Làm tròn 2 chữ số
      qualityMultiplier: qualityResult.multiplier,
      qualityColor: qualityResult.color,
      calculatedIncome: Math.round(calculatedIncome), // Làm tròn VNĐ
      isOnTime,
      message: qualityResult.message,
    };
  }

  /**
   * Tính toán cho THU GOM (Collection)
   * 
   * Quy tắc: Thành công ra ngoài tỉnh < 24h => Multiplier 1.0, ngược lại 0.5
   */
  calculateCollectionLatency(
    timestampReceived: Date,
    timestampOutOfProvince: Date
  ): CollectionResult {
    const latencyHours = this.calculateHoursDiff(
      timestampReceived,
      timestampOutOfProvince
    );

    if (latencyHours < 0) {
      throw new Error('Thời gian ra tỉnh trước thời gian nhận - Lỗi dữ liệu');
    }

    const isOnTime = latencyHours < this.config.collectionThreshold;
    const multiplier = isOnTime 
      ? this.config.greenMultiplier 
      : this.config.redMultiplier;

    return {
      latencyHours: Math.round(latencyHours * 100) / 100,
      qualityMultiplier: multiplier,
      isOnTime,
      message: isOnTime
        ? `Thu gom: Đạt chuẩn (< ${this.config.collectionThreshold}h). Thực tế: ${latencyHours.toFixed(2)}h`
        : `Thu gom: TRỄ HẠN (>= ${this.config.collectionThreshold}h). Thực tế: ${latencyHours.toFixed(2)}h. Hệ số ${multiplier}`,
    };
  }

  /**
   * Tính toán hàng loạt cho danh sách đơn hàng
   */
  calculateBulkDeliveries(deliveries: DeliveryData[]): Map<string, LatencyResult> {
    const results = new Map<string, LatencyResult>();
    
    for (const delivery of deliveries) {
      try {
        const result = this.calculateDeliveryLatency(delivery);
        results.set(delivery.id, result);
      } catch (error) {
        console.error(`Lỗi tính toán đơn ${delivery.trackingId}:`, error);
        results.set(delivery.id, {
          latencyHours: 0,
          qualityMultiplier: 0,
          qualityColor: 'RED',
          calculatedIncome: 0,
          isOnTime: false,
          message: `Lỗi: ${error instanceof Error ? error.message : 'Unknown error'}`,
        });
      }
    }

    return results;
  }

  /**
   * Tính tổng thu nhập từ danh sách kết quả
   */
  calculateTotalIncome(results: Map<string, LatencyResult>): {
    totalIncome: number;
    greenCount: number;
    yellowCount: number;
    redCount: number;
    successRate: number;
  } {
    let totalIncome = 0;
    let greenCount = 0;
    let yellowCount = 0;
    let redCount = 0;

    results.forEach((result) => {
      totalIncome += result.calculatedIncome;
      switch (result.qualityColor) {
        case 'GREEN':
          greenCount++;
          break;
        case 'YELLOW':
          yellowCount++;
          break;
        case 'RED':
          redCount++;
          break;
      }
    });

    const total = greenCount + yellowCount + redCount;
    const successRate = total > 0 ? (greenCount / total) * 100 : 0;

    return {
      totalIncome: Math.round(totalIncome),
      greenCount,
      yellowCount,
      redCount,
      successRate: Math.round(successRate * 100) / 100,
    };
  }

  /**
   * Xác định ngưỡng dựa trên loại vùng
   */
  getThresholdsForZone(zoneType: ZoneType): {
    green: number;
    yellow: number;
    red: number;
  } {
    if (zoneType === 'URBAN') {
      return {
        green: this.config.urbanGreenThreshold,
        yellow: this.config.urbanYellowThreshold,
        red: this.config.urbanRedThreshold,
      };
    }
    return {
      green: this.config.ruralGreenThreshold,
      yellow: this.config.ruralYellowThreshold,
      red: this.config.ruralRedThreshold,
    };
  }
}

// Export singleton instance với config mặc định
export const latencyService = new LatencyCalculationService();

// Export default
export default LatencyCalculationService;
