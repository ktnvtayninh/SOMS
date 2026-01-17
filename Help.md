## supabase: SRS-DB
## password: T4QgZdYRMeQySlbc
## URI:postgresql://postgres.mgrzdtkuhcqhpeptcfrx:[YOUR-PASSWORD]@aws-1-ap-southeast-1.pooler.supabase.com:5432/postgres

## URL:https://mgrzdtkuhcqhpeptcfrx.supabase.co

## NEXT_PUBLIC_SUPABASE_URL=https://mgrzdtkuhcqhpeptcfrx.supabase.co
## NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY=sb_publishable_ocD_HMtYqWhr-xQuUgt8ug_VtYtM6SW

## Publishable key: sb_publishable_ocD_HMtYqWhr-xQuUgt8ug_VtYtM6SW

## Secret key: sb_secret_z86I4FJlaL5GL6tH_uy99A_59w0uh5J

# anon : eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1ncnpkdGt1aGNxaHBlcHRjZnJ4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg1MTc0ODYsImV4cCI6MjA4NDA5MzQ4Nn0.6Z96QI89Kvu10QomUjqyEy4eOnbjY11OWfK8kYSscPM

# service_role: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1ncnpkdGt1aGNxaHBlcHRjZnJ4Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2ODUxNzQ4NiwiZXhwIjoyMDg0MDkzNDg2fQ.saGHyQb--1GbyfOP9OS_1hjikiRWxdauOmAJK03D4TE

# JWT_SECRET = 2TPPAG+CsCGntDxlu+kYsndHEsgKySA5/90dqiNjUm8FsnqITJN5BRnddTfD8xew4psbGXsmuElSemch/1YeHA==
# ========================================================

Đã hoàn thành Phase 2 - NestJS Backend! 🚀

Tóm tắt:

Prisma schema: 18 models mapping đầy đủ với SQL schema
4 Modules hoàn chỉnh: Auth, Organizations, Users, Deliveries
Build thành công: Không có TypeScript errors
# ---------------------------------
cd backend
cp .env.example .env   # Điền Supabase credentials
npx prisma db push     # Push schema lên Supabase
npm run start:dev      # Swagger: http://localhost:3001/api/docs

# -------------------------
Tiếp theo cần làm:

1. Kết nối Supabase thật (tạo project + PostGIS extension)
2. GIS Module với Leaflet polygon drawing
3. Frontend Next.js Admin Dashboard
Bạn muốn tiếp tục với bước nào?

# -------------------------
# Quản lý KPI
1. Bảng điều khiển KPI dành cho Lãnh đạo: Cung cấp cái nhìn tổng thể về hiệu suất toàn công ty với các biểu đồ so sánh kế hoạch và thực tế, cùng hệ thống cảnh báo sớm các chỉ số đang gặp rủi ro.
2. Thiết lập & Giao chỉ tiêu: Giao diện chuyên sâu giúp người quản lý dễ dàng phân bổ chỉ tiêu cho nhân viên theo các chu kỳ (Ngày/Tuần/Tháng/Quý), thiết lập trọng số và sử dụng các mẫu KPI có sẵn.
3. Theo dõi Hiệu suất Cá nhân: Màn hình dành cho nhân viên để cập nhật tiến độ công việc hàng ngày, theo dõi tỷ lệ hoàn thành mục tiêu và tương tác trực tiếp với phản hồi từ cấp trên.

4. Phân tích Xu hướng & Chi tiết Chỉ số: Cung cấp cái nhìn sâu sắc về từng chỉ số qua biểu đồ đường và bản đồ nhiệt (heatmap), giúp lãnh đạo tìm ra nguyên nhân gốc rễ của việc không đạt mục tiêu.
5. Trung tâm Phê duyệt & Kiểm chứng: Một quy trình làm việc chặt chẽ giúp quản lý đối soát bằng chứng công việc và phê duyệt kết quả của nhân viên một cách minh bạch.
6. Bảng xếp hạng & Vinh danh: Giao diện trực quan hóa sự thi đua trong doanh nghiệp, hiển thị top nhân viên xuất sắc và ước tính mức thưởng dựa trên hiệu suất.

7. Giao việc & Phân rã công việc: Giao diện này cho phép quản lý tạo các đầu việc lớn, thiết lập trọng số và mục tiêu. Đặc biệt, hệ thống hỗ trợ phân cấp công việc con, cho phép "Người chủ trì" tiếp tục phân bổ việc con cho các "Người phối hợp" một cách minh bạch.
8. Nghiệm thu & Chấm điểm KPI: Màn hình này quản lý quy trình hai chiều: Nhân viên xác nhận nhận việc, và khi đến hạn, Người giao sẽ đánh giá mức độ hoàn thành theo %. Hệ thống sẽ tự động tính điểm KPI dựa trên công thức: Trọng số x % Hoàn thành.
Các tính năng nổi bật đã tích hợp:

- Phân loại việc Định kỳ (Tuần/Tháng/Quý) và Việc phát sinh.
- Cơ chế Người chủ trì (Lead) và Người phối hợp (Collaborators).
- Chốt kết quả dựa trên sự thẩm định của người giao việc.
9. Báo Cáo Tổng Kết KPI Cá Nhân: Giao diện này tập hợp tất cả công việc (cả định kỳ và phát sinh) mà nhân viên đã thực hiện trong tháng. Báo cáo hiển thị rõ ràng tổng điểm KPI cuối cùng, biểu đồ tỷ lệ hoàn thành và bảng chi tiết từng đầu việc kèm theo trọng số, mục tiêu và kết quả thực tế đã được lãnh đạo phê duyệt.
10. Cấu Hình Danh Mục Loại Công Việc: Đây là "bộ não" của hệ thống, cho phép bạn định nghĩa sẵn các nhóm việc (như Việc định kỳ, Việc phát sinh khẩn, Việc dự án...). Tại đây, bạn có thể thiết lập trọng số mặc định và quy tắc tính điểm riêng cho từng loại, giúp việc giao việc sau này nhanh chóng và nhất quán hơn.
11. Tổng Hợp KPI Nhân Viên Toàn Đơn Vị: Một bảng báo cáo tổng thể dành cho lãnh đạo để theo dõi hiệu suất của tất cả nhân viên trong tháng. Giao diện này tự động xếp loại nhân viên (A, B, C, D) dựa trên điểm số và cho phép xuất báo cáo hàng loạt, giúp tiết kiệm thời gian cho bộ phận nhân sự khi chốt lương thưởng.
- Với hai màn hình này, hệ thống của bạn đã bao quát từ khâu Thiết lập danh mục -> Giao việc & Phân rã -> Thực hiện & Nghiệm thu -> Báo cáo tổng kết.

#------------------------------------