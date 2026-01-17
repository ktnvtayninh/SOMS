'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';

interface Stats {
    totalDeliveries: number;
    successRate: number;
    greenCount: number;
    yellowCount: number;
    redCount: number;
}

export default function DashboardPage() {
    const [stats, setStats] = useState<Stats | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch basic stats - in real app would call stats endpoint
                const deliveries = await api.getDeliveries({ limit: 100 });

                // Calculate stats from deliveries
                const items = deliveries.items || [];
                const delivered = items.filter((d: any) => d.status === 'DELIVERED');
                const green = delivered.filter((d: any) => d.qualityColor === 'GREEN').length;
                const yellow = delivered.filter((d: any) => d.qualityColor === 'YELLOW').length;
                const red = delivered.filter((d: any) => d.qualityColor === 'RED').length;

                setStats({
                    totalDeliveries: items.length,
                    successRate: items.length > 0 ? (delivered.length / items.length) * 100 : 0,
                    greenCount: green,
                    yellowCount: yellow,
                    redCount: red,
                });
            } catch (error) {
                console.error('Error fetching stats:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-amber-400 border-t-transparent"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-white">Tổng quan Vận hành</h1>
                <p className="text-slate-400 mt-1">Bưu điện Tỉnh Tây Ninh - TTVH</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl p-6 shadow-lg">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-blue-200 text-sm">Tổng đơn hàng</p>
                            <p className="text-3xl font-bold text-white mt-1">
                                {stats?.totalDeliveries || 0}
                            </p>
                        </div>
                        <div className="text-4xl">📦</div>
                    </div>
                </div>

                <div className="bg-gradient-to-br from-emerald-600 to-emerald-700 rounded-xl p-6 shadow-lg">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-emerald-200 text-sm">Tỷ lệ thành công</p>
                            <p className="text-3xl font-bold text-white mt-1">
                                {stats?.successRate?.toFixed(1) || 0}%
                            </p>
                        </div>
                        <div className="text-4xl">✅</div>
                    </div>
                </div>

                <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl p-6 shadow-lg">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-amber-100 text-sm">Đơn Xanh</p>
                            <p className="text-3xl font-bold text-white mt-1">
                                {stats?.greenCount || 0}
                            </p>
                        </div>
                        <div className="text-4xl">🟢</div>
                    </div>
                </div>

                <div className="bg-gradient-to-br from-red-500 to-rose-600 rounded-xl p-6 shadow-lg">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-red-100 text-sm">Đơn Đỏ</p>
                            <p className="text-3xl font-bold text-white mt-1">
                                {stats?.redCount || 0}
                            </p>
                        </div>
                        <div className="text-4xl">🔴</div>
                    </div>
                </div>
            </div>

            {/* Quality Distribution */}
            <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
                <h3 className="text-lg font-semibold text-white mb-4">
                    Phân bổ Chất lượng Phát hàng
                </h3>
                <div className="flex gap-4 items-end h-48">
                    {/* Green Bar */}
                    <div className="flex-1 flex flex-col items-center">
                        <div
                            className="w-full bg-gradient-to-t from-green-600 to-green-400 rounded-t-lg transition-all duration-500"
                            style={{ height: `${Math.min(((stats?.greenCount || 0) / (stats?.totalDeliveries || 1)) * 100, 100)}%`, minHeight: '20px' }}
                        />
                        <p className="text-green-400 font-bold mt-2">{stats?.greenCount || 0}</p>
                        <p className="text-slate-400 text-sm">Xanh</p>
                    </div>

                    {/* Yellow Bar */}
                    <div className="flex-1 flex flex-col items-center">
                        <div
                            className="w-full bg-gradient-to-t from-yellow-600 to-yellow-400 rounded-t-lg transition-all duration-500"
                            style={{ height: `${Math.min(((stats?.yellowCount || 0) / (stats?.totalDeliveries || 1)) * 100, 100)}%`, minHeight: '20px' }}
                        />
                        <p className="text-yellow-400 font-bold mt-2">{stats?.yellowCount || 0}</p>
                        <p className="text-slate-400 text-sm">Vàng</p>
                    </div>

                    {/* Red Bar */}
                    <div className="flex-1 flex flex-col items-center">
                        <div
                            className="w-full bg-gradient-to-t from-red-600 to-red-400 rounded-t-lg transition-all duration-500"
                            style={{ height: `${Math.min(((stats?.redCount || 0) / (stats?.totalDeliveries || 1)) * 100, 100)}%`, minHeight: '20px' }}
                        />
                        <p className="text-red-400 font-bold mt-2">{stats?.redCount || 0}</p>
                        <p className="text-slate-400 text-sm">Đỏ</p>
                    </div>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <a
                    href="/dashboard/deliveries"
                    className="bg-slate-800 border border-slate-700 rounded-xl p-5 hover:border-amber-500 transition group"
                >
                    <div className="flex items-center gap-4">
                        <span className="text-3xl">📦</span>
                        <div>
                            <h4 className="text-white font-medium group-hover:text-amber-400 transition">
                                Quản lý Đơn hàng
                            </h4>
                            <p className="text-slate-400 text-sm">Import, theo dõi, phân công</p>
                        </div>
                    </div>
                </a>

                <a
                    href="/dashboard/gis"
                    className="bg-slate-800 border border-slate-700 rounded-xl p-5 hover:border-amber-500 transition group"
                >
                    <div className="flex items-center gap-4">
                        <span className="text-3xl">🗺️</span>
                        <div>
                            <h4 className="text-white font-medium group-hover:text-amber-400 transition">
                                Bản đồ Vùng phát
                            </h4>
                            <p className="text-slate-400 text-sm">Vẽ polygon, phân vùng</p>
                        </div>
                    </div>
                </a>

                <a
                    href="/dashboard/users"
                    className="bg-slate-800 border border-slate-700 rounded-xl p-5 hover:border-amber-500 transition group"
                >
                    <div className="flex items-center gap-4">
                        <span className="text-3xl">👥</span>
                        <div>
                            <h4 className="text-white font-medium group-hover:text-amber-400 transition">
                                Quản lý Bưu tá
                            </h4>
                            <p className="text-slate-400 text-sm">Thống kê, phân công</p>
                        </div>
                    </div>
                </a>
            </div>
        </div>
    );
}
