import { PrismaClient, PermissionAction, UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

// Định nghĩa resources và actions
const RESOURCES = ['dashboard', 'users', 'organizations', 'deliveries', 'gis', 'tickets', 'kpi', 'reports', 'system'];
const ACTIONS: PermissionAction[] = ['VIEW', 'CREATE', 'UPDATE', 'DELETE', 'MANAGE'];

// Quyền mặc định cho từng role (không bao gồm ADMIN - ADMIN có full quyền mặc định)
const DEFAULT_ROLE_PERMISSIONS: Record<string, { resource: string; actions: PermissionAction[] }[]> = {
    LANH_DAO_TTVH: [
        { resource: 'dashboard', actions: ['VIEW', 'MANAGE'] },
        { resource: 'users', actions: ['VIEW', 'CREATE', 'UPDATE', 'DELETE'] },
        { resource: 'organizations', actions: ['VIEW', 'CREATE', 'UPDATE', 'DELETE'] },
        { resource: 'deliveries', actions: ['VIEW', 'CREATE', 'UPDATE', 'DELETE'] },
        { resource: 'gis', actions: ['VIEW', 'CREATE', 'UPDATE', 'DELETE'] },
        { resource: 'tickets', actions: ['VIEW', 'CREATE', 'UPDATE', 'DELETE'] },
        { resource: 'kpi', actions: ['VIEW', 'UPDATE'] },
        { resource: 'reports', actions: ['VIEW'] },
    ],
    CHUYEN_VIEN_TTVH: [
        { resource: 'dashboard', actions: ['VIEW'] },
        { resource: 'users', actions: ['VIEW', 'CREATE', 'UPDATE'] },
        { resource: 'organizations', actions: ['VIEW'] },
        { resource: 'deliveries', actions: ['VIEW', 'CREATE', 'UPDATE'] },
        { resource: 'gis', actions: ['VIEW', 'CREATE', 'UPDATE'] },
        { resource: 'tickets', actions: ['VIEW', 'CREATE', 'UPDATE'] },
        { resource: 'kpi', actions: ['VIEW'] },
        { resource: 'reports', actions: ['VIEW'] },
    ],
    TRUONG_BCVH: [
        { resource: 'dashboard', actions: ['VIEW'] },
        { resource: 'users', actions: ['VIEW', 'UPDATE'] },
        { resource: 'organizations', actions: ['VIEW'] },
        { resource: 'deliveries', actions: ['VIEW', 'CREATE', 'UPDATE'] },
        { resource: 'gis', actions: ['VIEW', 'UPDATE'] },
        { resource: 'tickets', actions: ['VIEW', 'CREATE'] },
        { resource: 'kpi', actions: ['VIEW'] },
    ],
    PHO_BCVH: [
        { resource: 'dashboard', actions: ['VIEW'] },
        { resource: 'users', actions: ['VIEW'] },
        { resource: 'deliveries', actions: ['VIEW', 'UPDATE'] },
        { resource: 'gis', actions: ['VIEW'] },
        { resource: 'tickets', actions: ['VIEW', 'CREATE'] },
    ],
    NVNV_BCP: [
        { resource: 'dashboard', actions: ['VIEW'] },
        { resource: 'deliveries', actions: ['VIEW', 'CREATE', 'UPDATE'] },
        { resource: 'tickets', actions: ['VIEW'] },
    ],
    BUU_TA: [
        { resource: 'dashboard', actions: ['VIEW'] },
        { resource: 'deliveries', actions: ['VIEW', 'UPDATE'] },
    ],
};

async function main() {
    console.log('🌱 Bắt đầu seed dữ liệu...');

    // Clean up existing data (in reverse order of dependencies)
    console.log('🧹 Dọn dẹp dữ liệu cũ...');
    await prisma.rolePermission.deleteMany();
    await prisma.permission.deleteMany();
    await prisma.ticketComment.deleteMany();
    await prisma.ticket.deleteMany();
    await prisma.ticketType.deleteMany();
    await prisma.incomeTransaction.deleteMany();
    await prisma.delivery.deleteMany();
    await prisma.importBatch.deleteMany();
    await prisma.gisZone.deleteMany();
    await prisma.dailyKpiConfirmation.deleteMany();
    await prisma.shipperWallet.deleteMany();
    await prisma.notification.deleteMany();
    await prisma.auditLog.deleteMany();
    await prisma.kpiConfig.deleteMany();
    await prisma.volumeHistory.deleteMany();
    await prisma.volumeForecast.deleteMany();
    await prisma.alert.deleteMany();
    await prisma.user.deleteMany();
    await prisma.organization.deleteMany();

    // 1. Create Permissions
    console.log('🔐 Tạo danh sách quyền hệ thống...');
    const permissionsMap: Record<string, string> = {};

    for (const resource of RESOURCES) {
        for (const action of ACTIONS) {
            const perm = await prisma.permission.create({
                data: {
                    resource,
                    action,
                    description: `${action} ${resource}`,
                },
            });
            permissionsMap[`${resource}:${action}`] = perm.id;
        }
    }
    console.log(`  ✅ Đã tạo ${Object.keys(permissionsMap).length} quyền`);


    // 1.5 Create Ticket Types
    console.log('🏷️ Tạo loại Ticket...');
    const ticketTypes = [
        { code: 'THUC_PHAT', name: 'Thúc phát', description: 'Yêu cầu thúc đẩy tiến độ phát hàng' },
        { code: 'THU_GOM', name: 'Thu gom', description: 'Yêu cầu thu gom hàng hóa' },
        { code: 'NOP_COD', name: 'Nộp tiền COD', description: 'Nộp tiền thu hộ COD' },
        { code: 'NOP_SHIP', name: 'Nộp phí ship', description: 'Nộp phí vận chuyển' },
        { code: 'KHIEU_NAI', name: 'Khiếu nại', description: 'Khiếu nại dịch vụ' },
        { code: 'HO_TRO', name: 'Hỗ trợ', description: 'Yêu cầu hỗ trợ kỹ thuật hoặc nghiệp vụ' },
    ];

    for (const type of ticketTypes) {
        await prisma.ticketType.upsert({
            where: { code: type.code },
            update: {},
            create: type,
        });
    }
    console.log(`  ✅ Đã tạo ${ticketTypes.length} loại Ticket`);

    // 2. Create Organizations
    console.log('🏢 Tạo đơn vị tổ chức...');

    // TTVH - Trung tâm Vận hành
    const ttvh = await prisma.organization.create({
        data: {
            code: 'TTVH-TN',
            name: 'Trung tâm Vận hành Tây Ninh',
            orgType: 'TTVH',
            address: '123 Đường 30/4, TP Tây Ninh',
            phone: '0276.3822.111',
            latitude: 11.310278,
            longitude: 106.098611,
        },
    });

    // BCVH - Bưu cục Vận hành
    const bcvhTpTn = await prisma.organization.create({
        data: {
            code: 'BCVH-TPTN',
            name: 'BCVH Thành phố Tây Ninh',
            orgType: 'BCVH',
            parentId: ttvh.id,
            address: '456 Cách Mạng Tháng 8, TP Tây Ninh',
            phone: '0276.3822.222',
            latitude: 11.3065,
            longitude: 106.0989,
        },
    });

    const bcvhHoaT = await prisma.organization.create({
        data: {
            code: 'BCVH-HOAT',
            name: 'BCVH Hòa Thành',
            orgType: 'BCVH',
            parentId: ttvh.id,
            address: '789 Quốc lộ 22B, Hòa Thành',
            phone: '0276.3822.333',
            latitude: 11.2781,
            longitude: 106.1182,
        },
    });

    // BCP - Bưu cục Phát
    const bcpNguyenTH = await prisma.organization.create({
        data: {
            code: 'BCP-NTH',
            name: 'BCP Nguyễn Trãi - Hiệp Ninh',
            orgType: 'BCP',
            parentId: bcvhTpTn.id,
            address: '12 Nguyễn Trãi, Hiệp Ninh, TP Tây Ninh',
            phone: '0276.3822.444',
            latitude: 11.3120,
            longitude: 106.1050,
        },
    });

    const bcpLongHoa = await prisma.organization.create({
        data: {
            code: 'BCP-LH',
            name: 'BCP Long Hoa',
            orgType: 'BCP',
            parentId: bcvhHoaT.id,
            address: 'Xã Long Hoa, Hòa Thành',
            phone: '0276.3822.555',
            latitude: 11.2620,
            longitude: 106.1280,
        },
    });

    console.log(`  ✅ Đã tạo 5 đơn vị tổ chức`);

    // 3. Create Users
    console.log('👥 Tạo tài khoản người dùng...');
    const passwordHash = await bcrypt.hash('123456', 10);

    // Super Admin
    const superAdmin = await prisma.user.create({
        data: {
            employeeCode: 'ADMIN',
            fullName: 'Super Admin',
            email: 'superadmin@tayninh.post.vn',
            phone: '0909000000',
            passwordHash,
            role: 'ADMIN',
            orgId: ttvh.id,
        },
    });

    // Lãnh đạo TTVH
    const lanhDao = await prisma.user.create({
        data: {
            employeeCode: 'NV001',
            fullName: 'Nguyễn Văn An',
            email: 'admin@tayninh.post.vn',
            phone: '0909111001',
            passwordHash,
            role: 'LANH_DAO_TTVH',
            orgId: ttvh.id,
        },
    });

    // Chuyên viên TTVH
    await prisma.user.create({
        data: {
            employeeCode: 'NV002',
            fullName: 'Trần Thị Bình',
            email: 'binh.tt@tayninh.post.vn',
            phone: '0909111002',
            passwordHash,
            role: 'CHUYEN_VIEN_TTVH',
            orgId: ttvh.id,
        },
    });

    // Trưởng BCVH
    await prisma.user.create({
        data: {
            employeeCode: 'NV003',
            fullName: 'Lê Văn Cường',
            email: 'cuong.lv@tayninh.post.vn',
            phone: '0909111003',
            passwordHash,
            role: 'TRUONG_BCVH',
            orgId: bcvhTpTn.id,
        },
    });

    // Nhân viên nghiệp vụ BCP
    await prisma.user.create({
        data: {
            employeeCode: 'NV004',
            fullName: 'Phạm Thị Dung',
            email: 'dung.pt@tayninh.post.vn',
            phone: '0909111004',
            passwordHash,
            role: 'NVNV_BCP',
            orgId: bcpNguyenTH.id,
        },
    });

    // Bưu tá (Shippers)
    const buuTa1 = await prisma.user.create({
        data: {
            employeeCode: 'BT001',
            fullName: 'Hoàng Văn Em',
            email: 'em.hv@tayninh.post.vn',
            phone: '0909111005',
            passwordHash,
            role: 'BUU_TA',
            orgId: bcpNguyenTH.id,
        },
    });

    const buuTa2 = await prisma.user.create({
        data: {
            employeeCode: 'BT002',
            fullName: 'Ngô Thị Phượng',
            email: 'phuong.nt@tayninh.post.vn',
            phone: '0909111006',
            passwordHash,
            role: 'BUU_TA',
            orgId: bcpNguyenTH.id,
        },
    });

    const buuTa3 = await prisma.user.create({
        data: {
            employeeCode: 'BT003',
            fullName: 'Đỗ Văn Giang',
            email: 'giang.dv@tayninh.post.vn',
            phone: '0909111007',
            passwordHash,
            role: 'BUU_TA',
            orgId: bcpLongHoa.id,
        },
    });

    console.log(`  ✅ Đã tạo 8 tài khoản người dùng`);

    // 4. Assign Permissions to Roles
    console.log('🔑 Phân quyền cho các vai trò...');
    let permCount = 0;

    for (const [roleKey, permissions] of Object.entries(DEFAULT_ROLE_PERMISSIONS)) {
        const role = roleKey as UserRole;
        for (const perm of permissions) {
            for (const action of perm.actions) {
                const permId = permissionsMap[`${perm.resource}:${action}`];
                if (permId) {
                    await prisma.rolePermission.create({
                        data: {
                            role,
                            permissionId: permId,
                        },
                    });
                    permCount++;
                }
            }
        }
    }
    console.log(`  ✅ Đã phân ${permCount} quyền cho các vai trò`);

    // 5. Create GIS Zones
    console.log('🗺️ Tạo vùng GIS...');

    const zone1 = await prisma.gisZone.create({
        data: {
            zoneCode: 'TN-NT-01',
            zoneName: 'Phường 1 - Nội thành',
            zoneType: 'URBAN',
            polygonGeoJson: JSON.stringify({
                type: 'Polygon',
                coordinates: [[[106.09, 11.30], [106.10, 11.30], [106.10, 11.31], [106.09, 11.31], [106.09, 11.30]]],
            }),
            bcpId: bcpNguyenTH.id,
            assignedUserId: buuTa1.id,
            complexityFactor: 1.0,
            complexityStatus: 'APPROVED',
            createdById: lanhDao.id,
        },
    });

    await prisma.gisZone.create({
        data: {
            zoneCode: 'TN-NT-02',
            zoneName: 'Phường 2 - Hiệp Ninh',
            zoneType: 'URBAN',
            polygonGeoJson: JSON.stringify({
                type: 'Polygon',
                coordinates: [[[106.10, 11.30], [106.11, 11.30], [106.11, 11.31], [106.10, 11.31], [106.10, 11.30]]],
            }),
            bcpId: bcpNguyenTH.id,
            assignedUserId: buuTa2.id,
            complexityFactor: 1.2,
            complexityStatus: 'APPROVED',
            createdById: lanhDao.id,
        },
    });

    await prisma.gisZone.create({
        data: {
            zoneCode: 'TN-NGT-01',
            zoneName: 'Xã Long Hoa',
            zoneType: 'RURAL',
            polygonGeoJson: JSON.stringify({
                type: 'Polygon',
                coordinates: [[[106.12, 11.26], [106.14, 11.26], [106.14, 11.28], [106.12, 11.28], [106.12, 11.26]]],
            }),
            bcpId: bcpLongHoa.id,
            assignedUserId: buuTa3.id,
            complexityFactor: 1.5,
            complexityStatus: 'APPROVED',
            createdById: lanhDao.id,
        },
    });

    console.log(`  ✅ Đã tạo 3 vùng GIS`);

    // 6. Create Sample Deliveries
    console.log('📦 Tạo đơn hàng mẫu...');

    const deliveryData = [
        { trackingId: 'TN2026011601', recipientName: 'Nguyễn Thị Hoa', recipientPhone: '0901234567', recipientAddress: '123 Nguyễn Trãi, P1, TP Tây Ninh', status: 'DELIVERED' },
        { trackingId: 'TN2026011602', recipientName: 'Trần Văn Bình', recipientPhone: '0901234568', recipientAddress: '456 CMT8, P2, TP Tây Ninh', status: 'DELIVERED' },
        { trackingId: 'TN2026011603', recipientName: 'Lê Thị Cúc', recipientPhone: '0901234569', recipientAddress: '789 30/4, Hiệp Ninh, TP Tây Ninh', status: 'IN_TRANSIT' },
        { trackingId: 'TN2026011604', recipientName: 'Phạm Văn Đức', recipientPhone: '0901234570', recipientAddress: '12 Long Hoa, Hòa Thành', status: 'PENDING' },
        { trackingId: 'TN2026011605', recipientName: 'Hoàng Thị Lan', recipientPhone: '0901234571', recipientAddress: '34 Phường 1, TP Tây Ninh', status: 'DELIVERED' },
        { trackingId: 'TN2026011606', recipientName: 'Vũ Văn Minh', recipientPhone: '0901234572', recipientAddress: '56 Hiệp Ninh, TP Tây Ninh', status: 'FAILED' },
        { trackingId: 'TN2026011607', recipientName: 'Đặng Thị Nga', recipientPhone: '0901234573', recipientAddress: '78 Long Hoa, Hòa Thành', status: 'OUT_FOR_DELIVERY' },
        { trackingId: 'TN2026011608', recipientName: 'Bùi Văn Phúc', recipientPhone: '0901234574', recipientAddress: '90 Phường 2, TP Tây Ninh', status: 'RECEIVED' },
        { trackingId: 'TN2026011609', recipientName: 'Lý Thị Quỳnh', recipientPhone: '0901234575', recipientAddress: '100 CMT8, TP Tây Ninh', status: 'DELIVERED' },
        { trackingId: 'TN2026011610', recipientName: 'Ngô Văn Sơn', recipientPhone: '0901234576', recipientAddress: '200 30/4, TP Tây Ninh', status: 'DELIVERED' },
    ];

    for (const delivery of deliveryData) {
        await prisma.delivery.create({
            data: {
                trackingId: delivery.trackingId,
                deliveryType: 'PHAT_RE',
                recipientName: delivery.recipientName,
                recipientPhone: delivery.recipientPhone,
                recipientAddress: delivery.recipientAddress,
                status: delivery.status as any,
                bcpId: bcpNguyenTH.id,
                assignedUserId: buuTa1.id,
                zoneId: zone1.id,
                declaredValue: 500000,
                unitPrice: 15000,
            },
        });
    }

    console.log(`  ✅ Đã tạo ${deliveryData.length} đơn hàng`);

    // 7. Create Shipper Wallets
    console.log('💰 Tạo ví bưu tá...');
    await prisma.shipperWallet.create({
        data: { userId: buuTa1.id, currentBalance: 1500000, totalEarnedMonth: 5000000 },
    });
    await prisma.shipperWallet.create({
        data: { userId: buuTa2.id, currentBalance: 1200000, totalEarnedMonth: 4500000 },
    });
    await prisma.shipperWallet.create({
        data: { userId: buuTa3.id, currentBalance: 800000, totalEarnedMonth: 3800000 },
    });
    console.log(`  ✅ Đã tạo 3 ví bưu tá`);

    // 8. Create Sample Tickets
    console.log('🎫 Tạo tickets mẫu...');
    const ticketsData = [
        { code: 'TK000001', title: 'Lỗi hiển thị bản đồ GIS', description: 'Bản đồ không load được khi mở trang GIS', priority: 'HIGH', status: 'OPEN' },
        { code: 'TK000002', title: 'Yêu cầu thêm báo cáo mới', description: 'Cần thêm báo cáo tổng hợp theo tháng', priority: 'MEDIUM', status: 'IN_PROGRESS' },
        { code: 'TK000003', title: 'Import file Excel bị lỗi', description: 'Không import được file Excel có định dạng .xlsx', priority: 'HIGH', status: 'RESOLVED' },
        { code: 'TK000004', title: 'Cập nhật thông tin đơn vị', description: 'Thay đổi địa chỉ BCP Long Hoa', priority: 'LOW', status: 'CLOSED' },
        { code: 'TK000005', title: 'Khẩn: Hệ thống chậm', description: 'Hệ thống phản hồi chậm vào giờ cao điểm', priority: 'URGENT', status: 'OPEN' },
    ];

    for (const t of ticketsData) {
        const ticket = await prisma.ticket.create({
            data: {
                ticketCode: t.code,
                title: t.title,
                description: t.description,
                priority: t.priority as any,
                status: t.status as any,
                source: 'MANUAL',
                createdById: lanhDao.id,
                orgId: ttvh.id,
            },
        });

        // Add a comment to first ticket
        if (t.code === 'TK000001') {
            await prisma.ticketComment.create({
                data: {
                    ticketId: ticket.id,
                    userId: lanhDao.id,
                    content: 'Đã kiểm tra, lỗi do API key hết hạn. Đang xử lý.',
                },
            });
        }
    }
    console.log(`  ✅ Đã tạo ${ticketsData.length} tickets`);

    console.log('\n========================================');
    console.log('✅ SEED HOÀN TẤT!');
    console.log('========================================');
    console.log('\n📋 Tài khoản đăng nhập:');
    console.log('┌──────────────────────────────────────────────────────────────┐');
    console.log('│  Email                          │ Mật khẩu │ Vai trò        │');
    console.log('├──────────────────────────────────────────────────────────────┤');
    console.log('│  superadmin@tayninh.post.vn     │ 123456   │ ADMIN          │');
    console.log('│  admin@tayninh.post.vn          │ 123456   │ Lãnh đạo TTVH  │');
    console.log('│  binh.tt@tayninh.post.vn        │ 123456   │ Chuyên viên    │');
    console.log('│  cuong.lv@tayninh.post.vn       │ 123456   │ Trưởng BCVH    │');
    console.log('│  dung.pt@tayninh.post.vn        │ 123456   │ NV BCP         │');
    console.log('│  em.hv@tayninh.post.vn          │ 123456   │ Bưu tá         │');
    console.log('└──────────────────────────────────────────────────────────────┘');
}

main()
    .catch((e) => {
        console.error('❌ Lỗi seed:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
