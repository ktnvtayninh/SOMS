-- =====================================================
-- SOMS - Smart Operations Management System
-- Hệ thống Quản lý Vận hành Thông minh - Bưu điện Tây Ninh
-- Database Schema với PostGIS
-- =====================================================

-- Kích hoạt extension PostGIS
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- PHẦN 1: TỔ CHỨC & NGƯỜI DÙNG
-- =====================================================

-- Loại đơn vị tổ chức
CREATE TYPE org_type AS ENUM ('TTVH', 'BCVH', 'BCP');

-- Bảng Đơn vị Tổ chức (TTVH -> BCVH -> BCP)
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(20) UNIQUE NOT NULL,           -- Mã đơn vị (VD: TN-TTVH, TN-BCVH-01)
    name VARCHAR(255) NOT NULL,                 -- Tên đơn vị
    org_type org_type NOT NULL,                 -- Loại: TTVH, BCVH, BCP
    parent_id UUID REFERENCES organizations(id),-- Đơn vị cha
    address TEXT,                               -- Địa chỉ
    phone VARCHAR(20),                          -- Số điện thoại
    latitude DECIMAL(10, 8),                    -- Vĩ độ
    longitude DECIMAL(11, 8),                   -- Kinh độ
    location GEOGRAPHY(POINT, 4326),            -- PostGIS Point
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Trigger cập nhật location từ lat/long
CREATE OR REPLACE FUNCTION update_org_location()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.latitude IS NOT NULL AND NEW.longitude IS NOT NULL THEN
        NEW.location = ST_SetSRID(ST_MakePoint(NEW.longitude, NEW.latitude), 4326)::geography;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_org_location
    BEFORE INSERT OR UPDATE ON organizations
    FOR EACH ROW EXECUTE FUNCTION update_org_location();

-- Vai trò người dùng
CREATE TYPE user_role AS ENUM (
    'LANH_DAO_TTVH',    -- Lãnh đạo TTVH - Full access
    'CHUYEN_VIEN_TTVH', -- Chuyên viên TTVH - Quản lý hàng ngày
    'TRUONG_BCVH',      -- Trưởng BCVH
    'PHO_BCVH',         -- Phó BCVH
    'NVNV_BCP',         -- Nhân viên nghiệp vụ BCP
    'BUU_TA'            -- Bưu tá (Shipper)
);

-- Bảng Người dùng
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employee_code VARCHAR(20) UNIQUE NOT NULL,  -- Mã nhân viên
    full_name VARCHAR(255) NOT NULL,            -- Họ tên
    phone VARCHAR(20) UNIQUE,                   -- Số điện thoại (đăng nhập)
    email VARCHAR(255) UNIQUE,                  -- Email
    password_hash VARCHAR(255),                 -- Mật khẩu mã hóa
    role user_role NOT NULL,                    -- Vai trò
    org_id UUID NOT NULL REFERENCES organizations(id), -- Đơn vị
    is_active BOOLEAN DEFAULT true,
    avatar_url VARCHAR(500),
    last_login_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index cho tìm kiếm nhanh
CREATE INDEX idx_users_org ON users(org_id);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_phone ON users(phone);

-- =====================================================
-- PHẦN 2: GIS - VÙNG PHÂN PHÁT
-- =====================================================

-- Loại vùng
CREATE TYPE zone_type AS ENUM ('URBAN', 'RURAL'); -- Nội thành, Ngoại thành

-- Bảng Vùng GIS (Polygon) - Có Versioning
CREATE TABLE gis_zones (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    zone_code VARCHAR(50) NOT NULL,             -- Mã vùng
    zone_name VARCHAR(255) NOT NULL,            -- Tên vùng
    zone_type zone_type NOT NULL DEFAULT 'URBAN', -- Phân loại nội/ngoại thành
    polygon GEOGRAPHY(POLYGON, 4326) NOT NULL,  -- Vùng polygon
    bcp_id UUID REFERENCES organizations(id),   -- BCP quản lý
    assigned_user_id UUID REFERENCES users(id), -- Bưu tá được gán
    complexity_factor DECIMAL(3, 2) DEFAULT 1.00, -- Hệ số độ khó (0.80 - 1.50)
    complexity_status VARCHAR(20) DEFAULT 'PENDING', -- PENDING, APPROVED, REJECTED
    complexity_approved_by UUID REFERENCES users(id),
    complexity_approved_at TIMESTAMP WITH TIME ZONE,
    -- Versioning
    version_number INT DEFAULT 1,               -- Phiên bản
    valid_from DATE NOT NULL DEFAULT CURRENT_DATE, -- Có hiệu lực từ
    valid_to DATE,                              -- Hết hiệu lực (NULL = hiện tại)
    is_current BOOLEAN DEFAULT true,            -- Đánh dấu bản hiện tại
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index không gian để tối ưu ST_Within
CREATE INDEX idx_gis_zones_polygon ON gis_zones USING GIST(polygon);
CREATE INDEX idx_gis_zones_bcp ON gis_zones(bcp_id);
CREATE INDEX idx_gis_zones_assigned ON gis_zones(assigned_user_id);
CREATE INDEX idx_gis_zones_current ON gis_zones(is_current) WHERE is_current = true;

-- Lịch sử thay đổi vùng (Audit)
CREATE TABLE gis_zones_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    zone_id UUID NOT NULL,                      -- ID vùng gốc
    zone_code VARCHAR(50) NOT NULL,
    zone_name VARCHAR(255) NOT NULL,
    polygon GEOGRAPHY(POLYGON, 4326) NOT NULL,
    assigned_user_id UUID,
    complexity_factor DECIMAL(3, 2),
    version_number INT,
    changed_by UUID REFERENCES users(id),
    changed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    change_reason TEXT
);

-- =====================================================
-- PHẦN 3: GIAO HÀNG & PHÁT THU
-- =====================================================

-- Loại dịch vụ
CREATE TYPE delivery_type AS ENUM (
    'PHAT_RE',          -- Phát thường (Phát rẻ)
    'PHAT_NHANH',       -- Phát nhanh
    'THU_HO',           -- Thu hộ (COD)
    'CHUYEN_HOAN',      -- Chuyển hoàn
    'NHAN_TAI_BCP'      -- Nhận tại BCP
);

-- Trạng thái giao hàng
CREATE TYPE delivery_status AS ENUM (
    'PENDING',          -- Chờ xử lý
    'RECEIVED',         -- Đã nhận tại BCP
    'IN_TRANSIT',       -- Đang vận chuyển
    'OUT_FOR_DELIVERY', -- Đang phát
    'DELIVERED',        -- Đã phát thành công
    'FAILED',           -- Phát thất bại
    'RETURNED',         -- Đã chuyển hoàn
    'CANCELLED'         -- Đã hủy
);

-- Bảng Giao hàng (Dữ liệu import 2 lần/ngày)
CREATE TABLE deliveries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tracking_id VARCHAR(50) UNIQUE NOT NULL,    -- Mã vận đơn
    delivery_type delivery_type NOT NULL,       -- Loại dịch vụ
    -- Thông tin địa chỉ
    recipient_name VARCHAR(255),                -- Tên người nhận
    recipient_phone VARCHAR(20),                -- SĐT người nhận
    recipient_address TEXT,                     -- Địa chỉ nhận
    recipient_ward VARCHAR(100),                -- Phường/Xã
    recipient_district VARCHAR(100),            -- Quận/Huyện
    latitude DECIMAL(10, 8),                    -- Vĩ độ điểm giao
    longitude DECIMAL(11, 8),                   -- Kinh độ điểm giao
    location GEOGRAPHY(POINT, 4326),            -- PostGIS Point
    -- Phân công
    bcp_id UUID REFERENCES organizations(id),   -- BCP xử lý
    assigned_user_id UUID REFERENCES users(id), -- Bưu tá được gán (tự động qua GIS)
    zone_id UUID REFERENCES gis_zones(id),      -- Vùng (tự động detect)
    is_auto_assigned BOOLEAN DEFAULT false,     -- Đánh dấu phân công tự động
    -- Timestamps quan trọng cho tính latency
    timestamp_received TIMESTAMP WITH TIME ZONE,    -- Thời điểm nhận về BCP
    timestamp_out_for_delivery TIMESTAMP WITH TIME ZONE, -- Bắt đầu phát
    timestamp_delivered TIMESTAMP WITH TIME ZONE,   -- Phát thành công
    timestamp_out_of_province TIMESTAMP WITH TIME ZONE, -- Ra ngoài tỉnh (cho Collection)
    -- Trạng thái
    status delivery_status DEFAULT 'PENDING',
    failure_reason TEXT,                        -- Lý do thất bại
    -- Tài chính
    declared_value DECIMAL(15, 2) DEFAULT 0,    -- Giá trị khai báo
    cod_amount DECIMAL(15, 2) DEFAULT 0,        -- Số tiền COD
    unit_price DECIMAL(10, 2) NOT NULL DEFAULT 0, -- Đơn giá phát
    -- Chất lượng (tính toán)
    latency_hours DECIMAL(6, 2),                -- Thời gian xử lý (giờ)
    quality_multiplier DECIMAL(3, 2) DEFAULT 1.00, -- Hệ số chất lượng (1.0/0.8/0.5)
    quality_color VARCHAR(10),                  -- GREEN, YELLOW, RED
    calculated_income DECIMAL(12, 2),           -- Thu nhập tính toán
    -- Import metadata
    import_batch_id UUID,                       -- Batch import
    imported_at TIMESTAMP WITH TIME ZONE,
    import_source VARCHAR(100),                 -- Nguồn import (file name)
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Trigger cập nhật location từ lat/long
CREATE TRIGGER trigger_update_delivery_location
    BEFORE INSERT OR UPDATE ON deliveries
    FOR EACH ROW EXECUTE FUNCTION update_org_location();

-- Index tối ưu
CREATE INDEX idx_deliveries_tracking ON deliveries(tracking_id);
CREATE INDEX idx_deliveries_status ON deliveries(status);
CREATE INDEX idx_deliveries_assigned ON deliveries(assigned_user_id);
CREATE INDEX idx_deliveries_bcp ON deliveries(bcp_id);
CREATE INDEX idx_deliveries_location ON deliveries USING GIST(location);
CREATE INDEX idx_deliveries_received ON deliveries(timestamp_received);
CREATE INDEX idx_deliveries_delivered ON deliveries(timestamp_delivered);
CREATE INDEX idx_deliveries_import ON deliveries(import_batch_id);

-- Bảng Lịch sử Import
CREATE TABLE import_batches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    file_name VARCHAR(255) NOT NULL,
    file_size INT,
    total_rows INT DEFAULT 0,
    success_rows INT DEFAULT 0,
    failed_rows INT DEFAULT 0,
    import_type VARCHAR(50),                    -- DELIVERY, COLLECTION, COMPLAINT
    imported_by UUID REFERENCES users(id),
    imported_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    status VARCHAR(20) DEFAULT 'PROCESSING',    -- PROCESSING, COMPLETED, FAILED
    error_log TEXT
);

-- =====================================================
-- PHẦN 4: KPI & THU NHẬP
-- =====================================================

-- Bảng Cấu hình KPI theo tháng
CREATE TABLE kpi_configs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    config_month DATE NOT NULL,                 -- Tháng áp dụng (YYYY-MM-01)
    org_id UUID REFERENCES organizations(id),   -- Đơn vị áp dụng (NULL = toàn tỉnh)
    -- Ngưỡng thời gian (giờ)
    urban_green_threshold DECIMAL(5, 2) DEFAULT 8.00,   -- Nội thành xanh < 8h
    urban_yellow_threshold DECIMAL(5, 2) DEFAULT 12.00, -- Nội thành vàng < 12h
    urban_red_threshold DECIMAL(5, 2) DEFAULT 14.00,    -- Nội thành đỏ >= 14h
    rural_green_threshold DECIMAL(5, 2) DEFAULT 12.00,  -- Ngoại thành xanh < 12h
    rural_yellow_threshold DECIMAL(5, 2) DEFAULT 14.00, -- Ngoại thành vàng < 14h
    rural_red_threshold DECIMAL(5, 2) DEFAULT 18.00,    -- Ngoại thành đỏ >= 18h
    collection_threshold DECIMAL(5, 2) DEFAULT 24.00,   -- Thu gom ra tỉnh < 24h
    -- Hệ số chất lượng
    green_multiplier DECIMAL(3, 2) DEFAULT 1.00,
    yellow_multiplier DECIMAL(3, 2) DEFAULT 0.80,
    red_multiplier DECIMAL(3, 2) DEFAULT 0.50,
    -- Trọng số KPI
    weight_delivery_success DECIMAL(3, 2) DEFAULT 0.40, -- Tỷ lệ phát thành công
    weight_delivery_time DECIMAL(3, 2) DEFAULT 0.30,    -- Thời gian phát
    weight_collection_time DECIMAL(3, 2) DEFAULT 0.20,  -- Thời gian thu gom
    weight_customer_feedback DECIMAL(3, 2) DEFAULT 0.10, -- Phản hồi khách hàng
    -- Trạng thái
    status VARCHAR(20) DEFAULT 'ACTIVE',        -- DRAFT, ACTIVE, ARCHIVED
    created_by UUID REFERENCES users(id),
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(config_month, org_id)
);

-- Bảng Đơn giá theo dịch vụ
CREATE TABLE unit_prices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    delivery_type delivery_type NOT NULL,
    zone_type zone_type DEFAULT 'URBAN',
    base_price DECIMAL(10, 2) NOT NULL,         -- Đơn giá cơ bản
    cod_fee_percent DECIMAL(5, 2) DEFAULT 0,    -- % phí COD
    valid_from DATE NOT NULL DEFAULT CURRENT_DATE,
    valid_to DATE,
    is_active BOOLEAN DEFAULT true,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Bảng Ví ảo Bưu tá (Cập nhật realtime)
CREATE TABLE shipper_wallets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE NOT NULL REFERENCES users(id),
    current_balance DECIMAL(15, 2) DEFAULT 0,   -- Số dư hiện tại
    pending_balance DECIMAL(15, 2) DEFAULT 0,   -- Chờ xác nhận
    total_earned_month DECIMAL(15, 2) DEFAULT 0,-- Tổng tháng
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Bảng Giao dịch thu nhập
CREATE TABLE income_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id),
    delivery_id UUID REFERENCES deliveries(id),
    transaction_type VARCHAR(20) NOT NULL,      -- DELIVERY, BONUS, PENALTY, ADJUSTMENT
    amount DECIMAL(12, 2) NOT NULL,             -- Số tiền (+/-)
    unit_price DECIMAL(10, 2),
    quality_multiplier DECIMAL(3, 2),
    complexity_factor DECIMAL(3, 2),
    description TEXT,
    -- Trạng thái xác nhận
    is_confirmed BOOLEAN DEFAULT false,
    confirmed_at TIMESTAMP WITH TIME ZONE,
    is_disputed BOOLEAN DEFAULT false,
    dispute_reason TEXT,
    dispute_resolved_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index
CREATE INDEX idx_income_user ON income_transactions(user_id);
CREATE INDEX idx_income_delivery ON income_transactions(delivery_id);
CREATE INDEX idx_income_created ON income_transactions(created_at);

-- =====================================================
-- PHẦN 5: TICKETING & KHIẾU NẠI
-- =====================================================

-- Nguồn ticket
CREATE TYPE ticket_source AS ENUM ('AUTO', 'MANUAL', 'IMPORT', 'CUSTOMER');

-- Mức độ ưu tiên
CREATE TYPE ticket_priority AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'URGENT');

-- Trạng thái ticket
CREATE TYPE ticket_status AS ENUM (
    'OPEN',             -- Mở
    'IN_PROGRESS',      -- Đang xử lý
    'PENDING_RESPONSE', -- Chờ phản hồi
    'RESOLVED',         -- Đã giải quyết
    'CLOSED',           -- Đã đóng
    'CANCELLED'         -- Đã hủy
);

-- Bảng Ticket
CREATE TABLE tickets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ticket_code VARCHAR(20) UNIQUE NOT NULL,    -- Mã ticket tự sinh
    title VARCHAR(255) NOT NULL,                -- Tiêu đề
    description TEXT,                           -- Mô tả chi tiết
    source ticket_source NOT NULL DEFAULT 'MANUAL',
    priority ticket_priority DEFAULT 'MEDIUM',
    status ticket_status DEFAULT 'OPEN',
    -- Liên kết
    delivery_id UUID REFERENCES deliveries(id), -- Đơn hàng liên quan
    related_user_id UUID REFERENCES users(id),  -- Người liên quan (bưu tá)
    org_id UUID REFERENCES organizations(id),   -- Đơn vị
    -- Phân công
    assigned_to UUID REFERENCES users(id),      -- Người xử lý
    assigned_at TIMESTAMP WITH TIME ZONE,
    -- Thời hạn
    deadline TIMESTAMP WITH TIME ZONE,
    resolved_at TIMESTAMP WITH TIME ZONE,
    -- Metadata
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Trigger tự sinh mã ticket
CREATE SEQUENCE ticket_seq START 1;
CREATE OR REPLACE FUNCTION generate_ticket_code()
RETURNS TRIGGER AS $$
BEGIN
    NEW.ticket_code = 'TK-' || TO_CHAR(NOW(), 'YYYYMM') || '-' || LPAD(nextval('ticket_seq')::TEXT, 5, '0');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_ticket_code
    BEFORE INSERT ON tickets
    FOR EACH ROW EXECUTE FUNCTION generate_ticket_code();

-- Bảng Comment ticket
CREATE TABLE ticket_comments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ticket_id UUID NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id),
    content TEXT NOT NULL,
    is_internal BOOLEAN DEFAULT false,          -- Nội bộ hay public
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index
CREATE INDEX idx_tickets_status ON tickets(status);
CREATE INDEX idx_tickets_assigned ON tickets(assigned_to);
CREATE INDEX idx_tickets_deadline ON tickets(deadline);

-- =====================================================
-- PHẦN 6: DỰ BÁO & CẢNH BÁO
-- =====================================================

-- Bảng Dữ liệu lịch sử để dự báo
CREATE TABLE volume_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    org_id UUID NOT NULL REFERENCES organizations(id),
    record_date DATE NOT NULL,
    total_deliveries INT DEFAULT 0,
    successful_deliveries INT DEFAULT 0,
    failed_deliveries INT DEFAULT 0,
    total_staff INT DEFAULT 0,
    avg_deliveries_per_staff DECIMAL(8, 2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(org_id, record_date)
);

-- Bảng Dự báo
CREATE TABLE volume_forecasts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    org_id UUID NOT NULL REFERENCES organizations(id),
    forecast_date DATE NOT NULL,
    predicted_volume INT,                       -- Sản lượng dự báo
    avg_productivity DECIMAL(8, 2),             -- Năng suất trung bình
    current_staff INT,                          -- Nhân sự hiện tại
    required_staff INT,                         -- Nhân sự cần thiết
    is_shortage BOOLEAN DEFAULT false,          -- Có thiếu nhân sự?
    shortage_count INT DEFAULT 0,               -- Thiếu bao nhiêu
    forecast_method VARCHAR(50),                -- MOVING_AVG, SEASONALITY
    seasonality_factor DECIMAL(5, 2) DEFAULT 1.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(org_id, forecast_date)
);

-- Bảng Cảnh báo
CREATE TABLE alerts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    alert_type VARCHAR(50) NOT NULL,            -- STAFF_SHORTAGE, KPI_VIOLATION, DEADLINE_MISS
    severity VARCHAR(20) DEFAULT 'WARNING',     -- INFO, WARNING, CRITICAL
    title VARCHAR(255) NOT NULL,
    message TEXT,
    org_id UUID REFERENCES organizations(id),
    related_user_id UUID REFERENCES users(id),
    is_read BOOLEAN DEFAULT false,
    is_resolved BOOLEAN DEFAULT false,
    resolved_by UUID REFERENCES users(id),
    resolved_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- PHẦN 7: XÁC NHẬN KPI & KHÓA DASHBOARD
-- =====================================================

-- Bảng Xác nhận KPI hàng ngày của Bưu tá
CREATE TABLE daily_kpi_confirmations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id),
    confirmation_date DATE NOT NULL,
    -- Thống kê ngày
    total_assigned INT DEFAULT 0,               -- Tổng được giao
    total_delivered INT DEFAULT 0,              -- Phát thành công
    total_failed INT DEFAULT 0,                 -- Phát thất bại
    green_count INT DEFAULT 0,                  -- Số xanh
    yellow_count INT DEFAULT 0,                 -- Số vàng  
    red_count INT DEFAULT 0,                    -- Số đỏ
    calculated_income DECIMAL(12, 2) DEFAULT 0, -- Thu nhập tính toán
    -- Xác nhận
    is_confirmed BOOLEAN DEFAULT false,
    confirmed_at TIMESTAMP WITH TIME ZONE,
    is_disputed BOOLEAN DEFAULT false,
    dispute_reason TEXT,
    dispute_resolved BOOLEAN DEFAULT false,
    -- Khóa dashboard
    is_locked BOOLEAN DEFAULT false,            -- Khóa nếu > 24h không xác nhận
    locked_at TIMESTAMP WITH TIME ZONE,
    unlock_reason TEXT,
    unlocked_by UUID REFERENCES users(id),
    -- Notification
    notification_sent BOOLEAN DEFAULT false,
    notification_sent_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(user_id, confirmation_date)
);

-- Index
CREATE INDEX idx_kpi_confirm_user ON daily_kpi_confirmations(user_id);
CREATE INDEX idx_kpi_confirm_date ON daily_kpi_confirmations(confirmation_date);
CREATE INDEX idx_kpi_confirm_locked ON daily_kpi_confirmations(is_locked) WHERE is_locked = true;

-- =====================================================
-- PHẦN 8: BÁO CÁO TỰ ĐỘNG
-- =====================================================

-- Bảng Lịch báo cáo
CREATE TABLE report_schedules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    report_name VARCHAR(255) NOT NULL,
    report_type VARCHAR(50) NOT NULL,           -- WEEKLY_KPI, MONTHLY_SUMMARY, DAILY_OPS
    cron_expression VARCHAR(50) NOT NULL,       -- VD: "0 8 * * 1" (Thứ 2, 8h)
    template_id VARCHAR(50),
    recipients JSONB,                           -- Danh sách email/webhook
    webhook_url TEXT,                           -- Zalo/Email webhook
    is_active BOOLEAN DEFAULT true,
    last_run_at TIMESTAMP WITH TIME ZONE,
    next_run_at TIMESTAMP WITH TIME ZONE,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Bảng Lịch sử báo cáo
CREATE TABLE report_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    schedule_id UUID REFERENCES report_schedules(id),
    report_name VARCHAR(255),
    file_path TEXT,                             -- Đường dẫn file PDF
    file_size INT,
    status VARCHAR(20) DEFAULT 'GENERATED',     -- GENERATED, SENT, FAILED
    sent_to TEXT,
    error_message TEXT,
    generated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- PHẦN 9: NOTIFICATIONS
-- =====================================================

CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id),
    title VARCHAR(255) NOT NULL,
    message TEXT,
    notification_type VARCHAR(50),              -- KPI_ASSIGNED, WALLET_UPDATE, TICKET, ALERT
    related_entity_type VARCHAR(50),            -- delivery, ticket, kpi_confirmation
    related_entity_id UUID,
    is_read BOOLEAN DEFAULT false,
    read_at TIMESTAMP WITH TIME ZONE,
    is_push_sent BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index
CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_unread ON notifications(user_id, is_read) WHERE is_read = false;

-- =====================================================
-- PHẦN 10: AUDIT LOG
-- =====================================================

CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    action VARCHAR(50) NOT NULL,                -- CREATE, UPDATE, DELETE, LOGIN, EXPORT
    entity_type VARCHAR(50) NOT NULL,           -- Tên bảng
    entity_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index
CREATE INDEX idx_audit_user ON audit_logs(user_id);
CREATE INDEX idx_audit_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_created ON audit_logs(created_at);

-- =====================================================
-- VIEWS HỮU ÍCH
-- =====================================================

-- View: Thống kê Bưu tá realtime
CREATE OR REPLACE VIEW v_shipper_daily_stats AS
SELECT 
    u.id AS user_id,
    u.full_name,
    u.employee_code,
    o.name AS org_name,
    DATE(d.timestamp_delivered) AS work_date,
    COUNT(*) FILTER (WHERE d.status = 'DELIVERED') AS delivered_count,
    COUNT(*) FILTER (WHERE d.status = 'FAILED') AS failed_count,
    COUNT(*) FILTER (WHERE d.quality_color = 'GREEN') AS green_count,
    COUNT(*) FILTER (WHERE d.quality_color = 'YELLOW') AS yellow_count,
    COUNT(*) FILTER (WHERE d.quality_color = 'RED') AS red_count,
    SUM(d.calculated_income) AS total_income,
    AVG(d.latency_hours) AS avg_latency_hours
FROM users u
LEFT JOIN deliveries d ON d.assigned_user_id = u.id
LEFT JOIN organizations o ON u.org_id = o.id
WHERE u.role = 'BUU_TA'
GROUP BY u.id, u.full_name, u.employee_code, o.name, DATE(d.timestamp_delivered);

-- View: Ranking BCP
CREATE OR REPLACE VIEW v_bcp_ranking AS
SELECT 
    o.id AS bcp_id,
    o.name AS bcp_name,
    parent.name AS bcvh_name,
    COUNT(d.id) AS total_deliveries,
    COUNT(*) FILTER (WHERE d.status = 'DELIVERED') AS successful,
    COUNT(*) FILTER (WHERE d.quality_color = 'GREEN') AS green_count,
    COUNT(*) FILTER (WHERE d.quality_color = 'YELLOW') AS yellow_count,
    COUNT(*) FILTER (WHERE d.quality_color = 'RED') AS red_count,
    ROUND(100.0 * COUNT(*) FILTER (WHERE d.status = 'DELIVERED') / NULLIF(COUNT(*), 0), 2) AS success_rate,
    ROUND(100.0 * COUNT(*) FILTER (WHERE d.quality_color = 'GREEN') / NULLIF(COUNT(*) FILTER (WHERE d.status = 'DELIVERED'), 0), 2) AS green_rate
FROM organizations o
LEFT JOIN organizations parent ON o.parent_id = parent.id
LEFT JOIN deliveries d ON d.bcp_id = o.id 
    AND d.timestamp_delivered >= DATE_TRUNC('month', CURRENT_DATE)
WHERE o.org_type = 'BCP'
GROUP BY o.id, o.name, parent.name
ORDER BY green_rate DESC NULLS LAST, success_rate DESC NULLS LAST;

-- =====================================================
-- FUNCTIONS CHO BUSINESS LOGIC
-- =====================================================

-- Function: Tính Quality Multiplier
CREATE OR REPLACE FUNCTION calculate_quality_multiplier(
    p_latency_hours DECIMAL,
    p_zone_type zone_type,
    p_config_id UUID DEFAULT NULL
)
RETURNS TABLE(multiplier DECIMAL, color VARCHAR) AS $$
DECLARE
    v_green_threshold DECIMAL;
    v_yellow_threshold DECIMAL;
    v_red_threshold DECIMAL;
    v_green_mult DECIMAL := 1.00;
    v_yellow_mult DECIMAL := 0.80;
    v_red_mult DECIMAL := 0.50;
BEGIN
    -- Lấy config (nếu có)
    IF p_config_id IS NOT NULL THEN
        SELECT 
            CASE WHEN p_zone_type = 'URBAN' THEN kc.urban_green_threshold ELSE kc.rural_green_threshold END,
            CASE WHEN p_zone_type = 'URBAN' THEN kc.urban_yellow_threshold ELSE kc.rural_yellow_threshold END,
            CASE WHEN p_zone_type = 'URBAN' THEN kc.urban_red_threshold ELSE kc.rural_red_threshold END,
            kc.green_multiplier,
            kc.yellow_multiplier,
            kc.red_multiplier
        INTO v_green_threshold, v_yellow_threshold, v_red_threshold, v_green_mult, v_yellow_mult, v_red_mult
        FROM kpi_configs kc
        WHERE kc.id = p_config_id;
    ELSE
        -- Mặc định theo yêu cầu
        IF p_zone_type = 'URBAN' THEN
            v_green_threshold := 8.00;
            v_yellow_threshold := 12.00;
            v_red_threshold := 14.00;
        ELSE
            v_green_threshold := 12.00;
            v_yellow_threshold := 14.00;
            v_red_threshold := 18.00;
        END IF;
    END IF;

    -- Tính toán
    IF p_latency_hours < v_green_threshold THEN
        RETURN QUERY SELECT v_green_mult, 'GREEN'::VARCHAR;
    ELSIF p_latency_hours < v_yellow_threshold THEN
        RETURN QUERY SELECT v_yellow_mult, 'YELLOW'::VARCHAR;
    ELSE
        RETURN QUERY SELECT v_red_mult, 'RED'::VARCHAR;
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Function: Auto-assign delivery to shipper based on GIS
CREATE OR REPLACE FUNCTION auto_assign_delivery_by_gis(p_delivery_id UUID)
RETURNS UUID AS $$
DECLARE
    v_delivery_location GEOGRAPHY;
    v_assigned_user_id UUID;
    v_zone_id UUID;
BEGIN
    -- Lấy location của delivery
    SELECT location INTO v_delivery_location
    FROM deliveries WHERE id = p_delivery_id;
    
    IF v_delivery_location IS NULL THEN
        RETURN NULL;
    END IF;
    
    -- Tìm zone chứa point này (chỉ lấy zone hiện tại)
    SELECT gz.id, gz.assigned_user_id 
    INTO v_zone_id, v_assigned_user_id
    FROM gis_zones gz
    WHERE gz.is_current = true
      AND ST_Within(v_delivery_location::geometry, gz.polygon::geometry)
    LIMIT 1;
    
    IF v_assigned_user_id IS NOT NULL THEN
        -- Cập nhật delivery
        UPDATE deliveries
        SET assigned_user_id = v_assigned_user_id,
            zone_id = v_zone_id,
            is_auto_assigned = true,
            updated_at = NOW()
        WHERE id = p_delivery_id;
    END IF;
    
    RETURN v_assigned_user_id;
END;
$$ LANGUAGE plpgsql;

-- Function: Tính thu nhập cho 1 delivery
CREATE OR REPLACE FUNCTION calculate_delivery_income(p_delivery_id UUID)
RETURNS DECIMAL AS $$
DECLARE
    v_delivery RECORD;
    v_zone RECORD;
    v_result RECORD;
    v_income DECIMAL;
BEGIN
    -- Lấy thông tin delivery
    SELECT d.*, gz.zone_type, gz.complexity_factor
    INTO v_delivery
    FROM deliveries d
    LEFT JOIN gis_zones gz ON d.zone_id = gz.id
    WHERE d.id = p_delivery_id;
    
    IF v_delivery.id IS NULL THEN
        RETURN 0;
    END IF;
    
    -- Tính latency
    IF v_delivery.timestamp_delivered IS NOT NULL AND v_delivery.timestamp_received IS NOT NULL THEN
        v_delivery.latency_hours := EXTRACT(EPOCH FROM (v_delivery.timestamp_delivered - v_delivery.timestamp_received)) / 3600.0;
    ELSE
        RETURN 0;
    END IF;
    
    -- Lấy quality multiplier
    SELECT * INTO v_result FROM calculate_quality_multiplier(
        v_delivery.latency_hours,
        COALESCE(v_delivery.zone_type, 'URBAN')
    );
    
    -- Tính thu nhập: Unit_Price * Quality_Multiplier * Complexity_Factor
    v_income := v_delivery.unit_price * v_result.multiplier * COALESCE(v_delivery.complexity_factor, 1.00);
    
    -- Cập nhật delivery
    UPDATE deliveries
    SET latency_hours = v_delivery.latency_hours,
        quality_multiplier = v_result.multiplier,
        quality_color = v_result.color,
        calculated_income = v_income,
        updated_at = NOW()
    WHERE id = p_delivery_id;
    
    RETURN v_income;
END;
$$ LANGUAGE plpgsql;

-- Trigger: Tự động tính thu nhập khi delivery hoàn thành
CREATE OR REPLACE FUNCTION trigger_calculate_income()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'DELIVERED' AND OLD.status != 'DELIVERED' THEN
        PERFORM calculate_delivery_income(NEW.id);
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_delivery_income
    AFTER UPDATE ON deliveries
    FOR EACH ROW EXECUTE FUNCTION trigger_calculate_income();

-- =====================================================
-- DỮ LIỆU MẪU KHỞI TẠO
-- =====================================================

-- Tạo TTVH
INSERT INTO organizations (code, name, org_type, address, latitude, longitude) VALUES
('TN-TTVH', 'Trung tâm Vận hành Bưu điện Tây Ninh', 'TTVH', 'Số 1, Đường 30/4, TP. Tây Ninh', 11.310278, 106.098611);

-- Số 1, Đường 30/4, TP. Tây Ninh
