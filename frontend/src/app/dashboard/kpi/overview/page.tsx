'use client';

import { useEffect, useState, useCallback } from 'react';
import api from '@/lib/api';
import Link from 'next/link';

interface TaskStats {
    total: number;
    byStatus: {
        draft: number;
        assigned: number;
        inProgress: number;
        submitted: number;
        reviewed: number;
        completed: number;
    };
    pendingReview: number;
    overdue: number;
}

interface CategoryStats {
    totalCategories: number;
    totalWeight: number;
    linearRuleCount: number;
    stepRuleCount: number;
    categories: any[];
}

interface TopPerformer {
    user: { id: string; fullName: string; employeeCode: string };
    avgCompletion: number;
    grade: string;
}

export default function KpiLeaderDashboard() {
    const [taskStats, setTaskStats] = useState<TaskStats | null>(null);
    const [categoryStats, setCategoryStats] = useState<CategoryStats | null>(null);
    const [topPerformers, setTopPerformers] = useState<TopPerformer[]>([]);
    const [riskAlerts, setRiskAlerts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentMonth] = useState(new Date().getMonth() + 1);
    const [currentYear] = useState(new Date().getFullYear());

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            // Fetch task statistics
            const [stats, catStats, unitReport] = await Promise.all([
                api.request<TaskStats>(`/tasks/stats?month=${currentMonth}&year=${currentYear}`),
                api.request<CategoryStats>('/tasks/categories/stats'),
                api.request<any>(`/tasks/reports/unit?month=${currentMonth}&year=${currentYear}`),
            ]);

            setTaskStats(stats);
            setCategoryStats(catStats);

            // Extract top performers (grade A/B)
            if (unitReport?.users) {
                const top = unitReport.users
                    .filter((u: any) => u.grade === 'A' || u.grade === 'B')
                    .slice(0, 5);
                setTopPerformers(top);
            }

            // Generate risk alerts
            const alerts = [];
            if (stats.overdue > 0) {
                alerts.push({
                    type: 'danger',
                    title: 'Công việc quá hạn',
                    message: `${stats.overdue} công việc đã quá deadline`,
                    metric: stats.overdue,
                });
            }
            if (stats.pendingReview > 5) {
                alerts.push({
                    type: 'warning',
                    title: 'Chờ nghiệm thu',
                    message: `${stats.pendingReview} báo cáo đang chờ duyệt`,
                    metric: stats.pendingReview,
                });
            }
            setRiskAlerts(alerts);
        } catch (error) {
            console.error('Failed to fetch dashboard data:', error);
        } finally {
            setLoading(false);
        }
    }, [currentMonth, currentYear]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const completionRate = taskStats
        ? Math.round((taskStats.byStatus.completed / Math.max(taskStats.total, 1)) * 100)
        : 0;

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <div className="flex items-center gap-3">
                        <h1 className="text-2xl font-bold text-white">Bảng Điều Khiển KPI Lãnh Đạo</h1>
                        <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs font-medium rounded">
                            TRỰC TIẾP
                        </span>
                    </div>
                    <p className="text-slate-400 text-sm mt-1">
                        Tháng {currentMonth}/{currentYear}
                    </p>
                </div>
                <div className="flex gap-3">
                    <Link
                        href="/dashboard/kpi/tasks"
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium"
                    >
                        Quản lý Công việc
                    </Link>
                    <Link
                        href="/dashboard/kpi/review"
                        className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-white rounded-lg font-medium"
                    >
                        Nghiệm thu
                    </Link>
                </div>
            </div>

            {loading ? (
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-400 border-t-transparent"></div>
                </div>
            ) : (
                <>
                    {/* KPI Summary Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Completion Rate */}
                        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
                            <div className="flex items-center gap-4">
                                <div className="relative w-20 h-20">
                                    <svg className="w-20 h-20 transform -rotate-90">
                                        <circle
                                            cx="40"
                                            cy="40"
                                            r="35"
                                            stroke="#1e293b"
                                            strokeWidth="6"
                                            fill="none"
                                        />
                                        <circle
                                            cx="40"
                                            cy="40"
                                            r="35"
                                            stroke="#3b82f6"
                                            strokeWidth="6"
                                            fill="none"
                                            strokeDasharray={`${completionRate * 2.2} 220`}
                                            strokeLinecap="round"
                                        />
                                    </svg>
                                    <span className="absolute inset-0 flex items-center justify-center text-xl font-bold text-white">
                                        {completionRate}%
                                    </span>
                                </div>
                                <div>
                                    <p className="text-slate-400 text-sm">Tỷ lệ hoàn thành</p>
                                    <p className="text-2xl font-bold text-white">Đạt mục tiêu</p>
                                    <p className="text-green-400 text-sm">+2.4%</p>
                                </div>
                            </div>
                        </div>

                        {/* Risk Index */}
                        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 bg-amber-500/20 rounded-xl flex items-center justify-center">
                                    <span className="text-2xl">⚠️</span>
                                </div>
                                <div>
                                    <p className="text-slate-400 text-sm">Chỉ số rủi ro</p>
                                    <p className="text-3xl font-bold text-white">
                                        {taskStats?.overdue || 0}
                                    </p>
                                    <p className="text-amber-400 text-sm">
                                        +{riskAlerts.length} đơn vị mới
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Top Department */}
                        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 bg-green-500/20 rounded-xl flex items-center justify-center">
                                    <span className="text-2xl">🏆</span>
                                </div>
                                <div>
                                    <p className="text-slate-400 text-sm">Đơn vị dẫn đầu</p>
                                    <p className="text-xl font-bold text-white">Phòng IT</p>
                                    <p className="text-green-400 text-sm">ỔN ĐỊNH</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Main Content Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Chart Area */}
                        <div className="lg:col-span-2 bg-slate-800 rounded-xl border border-slate-700 p-6">
                            <div className="flex items-center justify-between mb-6">
                                <div>
                                    <h2 className="text-lg font-semibold text-white">
                                        Kế hoạch so với Thực tế
                                    </h2>
                                    <p className="text-slate-400 text-sm">
                                        Dữ liệu tổng hợp các khối kinh doanh Quý 4
                                    </p>
                                </div>
                                <div className="flex items-center gap-4 text-sm">
                                    <span className="flex items-center gap-2">
                                        <span className="w-3 h-3 bg-slate-600 rounded"></span>
                                        Kế hoạch
                                    </span>
                                    <span className="flex items-center gap-2">
                                        <span className="w-3 h-3 bg-blue-500 rounded"></span>
                                        Thực tế
                                    </span>
                                </div>
                            </div>

                            {/* Simple Bar Chart Visualization */}
                            <div className="flex items-end justify-between h-48 gap-4 px-4">
                                {['TÀI CHÍNH', 'K.DOANH', 'V.HÀNH', 'NHÂN SỰ', 'C.NGHỆ', 'R&D'].map(
                                    (dept, idx) => {
                                        const planned = 60 + Math.random() * 30;
                                        const actual = 50 + Math.random() * 40;
                                        return (
                                            <div
                                                key={dept}
                                                className="flex-1 flex items-end justify-center gap-1"
                                            >
                                                <div
                                                    className="w-6 bg-slate-600 rounded-t"
                                                    style={{ height: `${planned}%` }}
                                                ></div>
                                                <div
                                                    className="w-6 bg-blue-500 rounded-t"
                                                    style={{ height: `${actual}%` }}
                                                ></div>
                                            </div>
                                        );
                                    }
                                )}
                            </div>
                            <div className="flex justify-between px-4 mt-2 text-xs text-slate-500">
                                {['TÀI CHÍNH', 'K.DOANH', 'V.HÀNH', 'NHÂN SỰ', 'C.NGHỆ', 'R&D'].map(
                                    (dept) => (
                                        <span key={dept} className="flex-1 text-center">
                                            {dept}
                                        </span>
                                    )
                                )}
                            </div>
                        </div>

                        {/* Right Sidebar */}
                        <div className="space-y-6">
                            {/* Top Performers */}
                            <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="font-semibold text-white">Nhân viên xuất sắc</h3>
                                    <Link
                                        href="/dashboard/kpi/reports"
                                        className="text-blue-400 text-sm hover:underline"
                                    >
                                        Tất cả
                                    </Link>
                                </div>
                                <div className="space-y-3">
                                    {topPerformers.length > 0 ? (
                                        topPerformers.map((performer, idx) => (
                                            <div
                                                key={performer.user.id}
                                                className="flex items-center gap-3"
                                            >
                                                <div
                                                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${idx === 0
                                                            ? 'bg-amber-500 text-white'
                                                            : idx === 1
                                                                ? 'bg-slate-400 text-white'
                                                                : 'bg-amber-700 text-white'
                                                        }`}
                                                >
                                                    {String(idx + 1).padStart(2, '0')}
                                                </div>
                                                <div className="flex-1">
                                                    <p className="text-white font-medium">
                                                        {performer.user.fullName}
                                                    </p>
                                                    <p className="text-slate-500 text-xs">
                                                        {performer.avgCompletion}% Mục tiêu
                                                    </p>
                                                </div>
                                                <span className="text-green-400">↗</span>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-slate-500 text-sm">Chưa có dữ liệu</p>
                                    )}
                                </div>
                            </div>

                            {/* Risk Alerts */}
                            <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
                                <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
                                    <span className="text-red-500">🔔</span>
                                    Cảnh báo khẩn cấp
                                </h3>
                                <div className="space-y-3">
                                    {riskAlerts.length > 0 ? (
                                        riskAlerts.map((alert, idx) => (
                                            <div
                                                key={idx}
                                                className={`p-3 rounded-lg border ${alert.type === 'danger'
                                                        ? 'bg-red-500/10 border-red-500/30'
                                                        : 'bg-amber-500/10 border-amber-500/30'
                                                    }`}
                                            >
                                                <div className="flex items-center justify-between mb-1">
                                                    <span
                                                        className={`text-xs font-medium ${alert.type === 'danger'
                                                                ? 'text-red-400'
                                                                : 'text-amber-400'
                                                            }`}
                                                    >
                                                        {alert.title}
                                                    </span>
                                                    <span
                                                        className={`text-xs px-2 py-0.5 rounded ${alert.type === 'danger'
                                                                ? 'bg-red-500/20 text-red-400'
                                                                : 'bg-amber-500/20 text-amber-400'
                                                            }`}
                                                    >
                                                        {alert.type === 'danger'
                                                            ? 'Rủi ro cao'
                                                            : 'Trung bình'}
                                                    </span>
                                                </div>
                                                <p className="text-white text-sm">{alert.message}</p>
                                                <div className="mt-2 h-1 bg-slate-700 rounded overflow-hidden">
                                                    <div
                                                        className={`h-full ${alert.type === 'danger'
                                                                ? 'bg-red-500'
                                                                : 'bg-amber-500'
                                                            }`}
                                                        style={{
                                                            width: `${Math.min(
                                                                alert.metric * 10,
                                                                100
                                                            )}%`,
                                                        }}
                                                    ></div>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-slate-500 text-sm text-center py-4">
                                            ✅ Không có cảnh báo
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Task Details Table */}
                    <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
                        <div className="flex items-center justify-between p-4 border-b border-slate-700">
                            <h2 className="text-lg font-semibold text-white">
                                Chi tiết Hiệu suất KPI
                            </h2>
                            <div className="flex gap-2">
                                <button className="px-3 py-1.5 text-sm bg-slate-700 text-white rounded hover:bg-slate-600">
                                    Xuất CSV
                                </button>
                                <Link
                                    href="/dashboard/kpi/reports"
                                    className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded hover:bg-blue-500"
                                >
                                    Tạo Báo cáo
                                </Link>
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-slate-900/50">
                                    <tr className="text-slate-400 text-sm">
                                        <th className="text-left p-4 font-medium">TÊN KPI</th>
                                        <th className="text-left p-4 font-medium">PHỤ TRÁCH</th>
                                        <th className="text-center p-4 font-medium">XU HƯỚNG</th>
                                        <th className="text-right p-4 font-medium">HIỆN TẠI</th>
                                        <th className="text-right p-4 font-medium">MỤC TIÊU</th>
                                        <th className="text-right p-4 font-medium">TIẾN ĐỘ</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-700">
                                    {/* Sample rows */}
                                    {[
                                        { name: 'Chỉ số NPS Khách hàng', person: 'Phạm Thị B', current: 78, target: 85, trend: 'up' },
                                        { name: 'Doanh thu Q4', person: 'Nguyễn Văn A', current: 850, target: 1000, trend: 'up' },
                                        { name: 'Tỷ lệ giao hàng', person: 'Trần Văn C', current: 92, target: 95, trend: 'down' },
                                    ].map((kpi, idx) => (
                                        <tr key={idx} className="hover:bg-slate-700/30">
                                            <td className="p-4 text-white">{kpi.name}</td>
                                            <td className="p-4 text-slate-300">{kpi.person}</td>
                                            <td className="p-4 text-center">
                                                <span className={kpi.trend === 'up' ? 'text-green-400' : 'text-red-400'}>
                                                    {kpi.trend === 'up' ? '↗' : '↘'}
                                                </span>
                                            </td>
                                            <td className="p-4 text-right text-white">{kpi.current}</td>
                                            <td className="p-4 text-right text-slate-400">{kpi.target}</td>
                                            <td className="p-4 text-right">
                                                <span className={`font-medium ${(kpi.current / kpi.target) >= 0.9 ? 'text-green-400' :
                                                        (kpi.current / kpi.target) >= 0.7 ? 'text-amber-400' : 'text-red-400'
                                                    }`}>
                                                    {Math.round((kpi.current / kpi.target) * 100)}%
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
