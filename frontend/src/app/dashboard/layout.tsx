'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';

interface User {
    id: string;
    fullName: string;
    email: string;
    role: string;
    organization?: { name: string };
}

interface MenuItem {
    name: string;
    href?: string;
    icon: string;
    roles: string[];
    children?: MenuItem[];
}

const menuItems: MenuItem[] = [
    {
        name: 'Tổng quan',
        href: '/dashboard',
        icon: '📊',
        roles: ['ADMIN', 'LANH_DAO_TTVH', 'CHUYEN_VIEN_TTVH', 'TRUONG_BCVH', 'PHO_BCVH', 'NVNV_BCP']
    },
    {
        name: 'Bưu tá',
        href: '/dashboard/shipper',
        icon: '🛵',
        roles: ['BUU_TA']
    },
    {
        name: 'Đơn hàng',
        href: '/dashboard/deliveries',
        icon: '📦',
        roles: ['ADMIN', 'LANH_DAO_TTVH', 'CHUYEN_VIEN_TTVH', 'TRUONG_BCVH', 'PHO_BCVH', 'NVNV_BCP']
    },
    {
        name: 'Bản đồ vùng',
        href: '/dashboard/gis',
        icon: '🗺️',
        roles: ['ADMIN', 'LANH_DAO_TTVH', 'CHUYEN_VIEN_TTVH', 'TRUONG_BCVH', 'PHO_BCVH']
    },
    {
        name: 'Ticket',
        href: '/dashboard/tickets',
        icon: '🎫',
        roles: ['ADMIN', 'LANH_DAO_TTVH', 'CHUYEN_VIEN_TTVH']
    },
    {
        name: 'Quản lý KPI',
        icon: '📈',
        roles: ['ADMIN', 'LANH_DAO_TTVH', 'CHUYEN_VIEN_TTVH', 'TRUONG_BCVH', 'PHO_BCVH', 'NVNV_BCP', 'BUU_TA'],
        children: [
            {
                name: 'Tổng quan KPI',
                href: '/dashboard/kpi/overview',
                icon: '📊',
                roles: ['ADMIN', 'LANH_DAO_TTVH', 'CHUYEN_VIEN_TTVH', 'TRUONG_BCVH', 'PHO_BCVH']
            },
            {
                name: 'Giao công việc',
                href: '/dashboard/kpi/tasks',
                icon: '📋',
                roles: ['ADMIN', 'LANH_DAO_TTVH', 'CHUYEN_VIEN_TTVH', 'TRUONG_BCVH', 'PHO_BCVH']
            },
            {
                name: 'KPI của tôi',
                href: '/dashboard/kpi/my-kpi',
                icon: '👤',
                roles: ['ADMIN', 'LANH_DAO_TTVH', 'CHUYEN_VIEN_TTVH', 'TRUONG_BCVH', 'PHO_BCVH', 'NVNV_BCP', 'BUU_TA']
            },
            {
                name: 'Nghiệm thu',
                href: '/dashboard/kpi/review',
                icon: '✅',
                roles: ['ADMIN', 'LANH_DAO_TTVH', 'CHUYEN_VIEN_TTVH', 'TRUONG_BCVH', 'PHO_BCVH']
            },
            {
                name: 'Báo cáo đơn vị',
                href: '/dashboard/kpi/reports',
                icon: '📄',
                roles: ['ADMIN', 'LANH_DAO_TTVH', 'CHUYEN_VIEN_TTVH', 'TRUONG_BCVH', 'PHO_BCVH']
            },
            {
                name: 'Xu hướng',
                href: '/dashboard/kpi/trends',
                icon: '📈',
                roles: ['ADMIN', 'LANH_DAO_TTVH', 'CHUYEN_VIEN_TTVH']
            },
            {
                name: 'Bảng xếp hạng',
                href: '/dashboard/kpi/leaderboard',
                icon: '🏆',
                roles: ['ADMIN', 'LANH_DAO_TTVH', 'CHUYEN_VIEN_TTVH', 'TRUONG_BCVH', 'PHO_BCVH', 'NVNV_BCP', 'BUU_TA']
            },
            {
                name: 'Loại công việc',
                href: '/dashboard/kpi/categories',
                icon: '🏷️',
                roles: ['ADMIN', 'LANH_DAO_TTVH']
            },
            {
                name: 'Chu kỳ KPI',
                href: '/dashboard/kpi/cycles',
                icon: '🔄',
                roles: ['ADMIN', 'LANH_DAO_TTVH', 'CHUYEN_VIEN_TTVH']
            },
            {
                name: 'Duyệt giải trình',
                href: '/dashboard/kpi/approvals',
                icon: '📝',
                roles: ['ADMIN', 'LANH_DAO_TTVH']
            },
        ]
    },
    {
        name: 'Hệ thống',
        icon: '⚙️',
        roles: ['ADMIN', 'LANH_DAO_TTVH', 'CHUYEN_VIEN_TTVH', 'TRUONG_BCVH', 'PHO_BCVH'],
        children: [
            {
                name: 'Đơn vị',
                href: '/dashboard/organizations',
                icon: '🏢',
                roles: ['ADMIN', 'LANH_DAO_TTVH', 'CHUYEN_VIEN_TTVH']
            },
            {
                name: 'Nhân sự',
                href: '/dashboard/users',
                icon: '👥',
                roles: ['ADMIN', 'LANH_DAO_TTVH', 'CHUYEN_VIEN_TTVH', 'TRUONG_BCVH', 'PHO_BCVH']
            },
            {
                name: 'Tài khoản',
                href: '/dashboard/system/accounts',
                icon: '🔑',
                roles: ['ADMIN', 'LANH_DAO_TTVH']
            },
            {
                name: 'Phân quyền',
                href: '/dashboard/system/permissions',
                icon: '🔐',
                roles: ['ADMIN', 'LANH_DAO_TTVH']
            },
        ]
    },
];

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const pathname = usePathname();
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [expandedMenus, setExpandedMenus] = useState<string[]>(['Hệ thống']); // Default expanded

    useEffect(() => {
        const checkAuth = async () => {
            try {
                const token = api.getToken();
                if (!token) {
                    router.push('/login');
                    return;
                }
                const profile = await api.getProfile();
                setUser(profile);
            } catch {
                api.clearToken();
                router.push('/login');
            } finally {
                setLoading(false);
            }
        };
        checkAuth();
    }, [router]);

    const handleLogout = () => {
        api.logout();
        router.push('/login');
    };

    const toggleMenu = (menuName: string) => {
        setExpandedMenus(prev =>
            prev.includes(menuName)
                ? prev.filter(m => m !== menuName)
                : [...prev, menuName]
        );
    };

    // Filter menu items based on user role
    const filterMenuForRole = (items: MenuItem[], role: string | undefined): MenuItem[] => {
        if (!role) return [];
        return items
            .filter(item => item.roles.includes(role))
            .map(item => ({
                ...item,
                children: item.children ? filterMenuForRole(item.children, role) : undefined
            }))
            .filter(item => !item.children || item.children.length > 0);
    };

    const filteredMenu = filterMenuForRole(menuItems, user?.role);

    // Find current page name including children
    const findCurrentPageName = (): string => {
        for (const item of menuItems) {
            if (item.href === pathname) return item.name;
            if (item.children) {
                const child = item.children.find(c => c.href === pathname);
                if (child) return child.name;
            }
        }
        return 'Dashboard';
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-900">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-amber-400 border-t-transparent"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-900 flex">
            {/* Sidebar */}
            <aside
                className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-slate-800 border-r border-slate-700 transition-all duration-300 flex flex-col`}
            >
                {/* Logo */}
                <div className="p-4 border-b border-slate-700 flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-amber-400 to-orange-500 rounded-lg flex items-center justify-center shadow-lg">
                        <span className="text-lg">📮</span>
                    </div>
                    {sidebarOpen && (
                        <div>
                            <h1 className="font-bold text-white">SOMS</h1>
                            <p className="text-xs text-slate-400">Tây Ninh Post</p>
                        </div>
                    )}
                </div>

                {/* Menu */}
                <nav className="flex-1 py-4 overflow-y-auto">
                    {filteredMenu.map((item) => {
                        const isActive = item.href === pathname;
                        const hasChildren = item.children && item.children.length > 0;
                        const isExpanded = expandedMenus.includes(item.name);
                        const hasActiveChild = item.children?.some(c => c.href === pathname);

                        return (
                            <div key={item.name}>
                                {hasChildren ? (
                                    <>
                                        <button
                                            onClick={() => toggleMenu(item.name)}
                                            className={`w-full flex items-center justify-between gap-3 px-4 py-3 mx-2 rounded-lg transition-all ${hasActiveChild
                                                ? 'bg-gradient-to-r from-amber-400/20 to-orange-500/20 text-amber-400'
                                                : 'text-slate-400 hover:bg-slate-700 hover:text-white'
                                                }`}
                                            style={{ width: 'calc(100% - 16px)' }}
                                        >
                                            <div className="flex items-center gap-3">
                                                <span className="text-xl">{item.icon}</span>
                                                {sidebarOpen && <span>{item.name}</span>}
                                            </div>
                                            {sidebarOpen && (
                                                <span className="text-xs transition-transform" style={{ transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)' }}>
                                                    ▼
                                                </span>
                                            )}
                                        </button>
                                        {isExpanded && sidebarOpen && (
                                            <div className="ml-4 mt-1 space-y-1">
                                                {item.children?.map(child => {
                                                    const isChildActive = child.href === pathname;
                                                    return (
                                                        <Link
                                                            key={child.href}
                                                            href={child.href!}
                                                            className={`flex items-center gap-3 px-4 py-2 mx-2 rounded-lg transition-all text-sm ${isChildActive
                                                                ? 'bg-amber-400/10 text-amber-400 border-l-2 border-amber-400'
                                                                : 'text-slate-400 hover:bg-slate-700 hover:text-white'
                                                                }`}
                                                        >
                                                            <span>{child.icon}</span>
                                                            <span>{child.name}</span>
                                                        </Link>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </>
                                ) : (
                                    <Link
                                        href={item.href!}
                                        className={`flex items-center gap-3 px-4 py-3 mx-2 rounded-lg transition-all ${isActive
                                            ? 'bg-gradient-to-r from-amber-400/20 to-orange-500/20 text-amber-400 border-l-4 border-amber-400'
                                            : 'text-slate-400 hover:bg-slate-700 hover:text-white'
                                            }`}
                                    >
                                        <span className="text-xl">{item.icon}</span>
                                        {sidebarOpen && <span>{item.name}</span>}
                                    </Link>
                                )}
                            </div>
                        );
                    })}
                </nav>

                {/* Toggle Button */}
                <button
                    onClick={() => setSidebarOpen(!sidebarOpen)}
                    className="p-4 border-t border-slate-700 text-slate-400 hover:text-white transition"
                >
                    {sidebarOpen ? '◀' : '▶'}
                </button>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col">
                {/* Header */}
                <header className="h-16 bg-slate-800 border-b border-slate-700 flex items-center justify-between px-6">
                    <h2 className="text-white font-semibold">
                        {findCurrentPageName()}
                    </h2>

                    {user && (
                        <div className="flex items-center gap-4">
                            <div className="text-right">
                                <p className="text-white text-sm font-medium">{user.fullName}</p>
                                <p className="text-slate-400 text-xs">{user.organization?.name}</p>
                            </div>
                            <button
                                onClick={handleLogout}
                                className="px-4 py-2 bg-slate-700 text-slate-300 rounded-lg hover:bg-red-600 hover:text-white transition"
                            >
                                Đăng xuất
                            </button>
                        </div>
                    )}
                </header>

                {/* Page Content */}
                <main className="flex-1 p-6 overflow-auto">
                    {children}
                </main>
            </div>
        </div>
    );
}
