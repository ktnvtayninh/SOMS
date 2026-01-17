'use client';

import { useEffect, useState, useCallback } from 'react';
import api from '@/lib/api';
import Link from 'next/link';

interface MyTask {
    id: string;
    code: string;
    title: string;
    weight: number;
    deadline: string;
    status: string;
    category: { name: string; color: string };
    assignedBy: { fullName: string };
    _count: { subTasks: number; submissions: number };
}

interface MonthlyStats {
    totalTasks: number;
    completedTasks: number;
    totalWeight: number;
    totalScore: number;
    avgCompletion: number;
    grade: string | null;
}

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
    DRAFT: { label: 'Nháp', color: 'bg-gray-500' },
    ASSIGNED: { label: 'Đã giao', color: 'bg-blue-500' },
    ACCEPTED: { label: 'Đã nhận', color: 'bg-cyan-500' },
    IN_PROGRESS: { label: 'Đang làm', color: 'bg-indigo-500' },
    SUBMITTED: { label: 'Đã nộp', color: 'bg-orange-500' },
    REVIEWED: { label: 'Đã duyệt', color: 'bg-green-500' },
    COMPLETED: { label: 'Hoàn thành', color: 'bg-emerald-600' },
};

const GRADE_COLORS: Record<string, string> = {
    A: 'from-green-500 to-emerald-600',
    B: 'from-blue-500 to-blue-600',
    C: 'from-amber-500 to-orange-500',
    D: 'from-red-500 to-red-600',
};

export default function MyKpiPage() {
    const [tasks, setTasks] = useState<MyTask[]>([]);
    const [stats, setStats] = useState<MonthlyStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const [year, setYear] = useState(new Date().getFullYear());
    const [statusFilter, setStatusFilter] = useState('');

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const [tasksData, statsData] = await Promise.all([
                api.request<MyTask[]>(`/tasks/my?month=${month}&year=${year}${statusFilter ? `&status=${statusFilter}` : ''}`),
                api.request<MonthlyStats>(`/tasks/reports/monthly?month=${month}&year=${year}`),
            ]);
            setTasks(tasksData || []);
            setStats(statsData);
        } catch (error) {
            console.error('Failed to fetch:', error);
        } finally {
            setLoading(false);
        }
    }, [month, year, statusFilter]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const formatDate = (dateStr: string) => new Date(dateStr).toLocaleDateString('vi-VN');

    const isOverdue = (deadline: string, status: string) => {
        return new Date(deadline) < new Date() && !['COMPLETED', 'REVIEWED'].includes(status);
    };

    const completionPercent = stats && stats.totalTasks > 0
        ? Math.round((stats.completedTasks / stats.totalTasks) * 100)
        : 0;

    return (
        <div className="p-6 max-w-6xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white">Báo cáo KPI Cá nhân</h1>
                    <p className="text-slate-400 text-sm mt-1">
                        Theo dõi tiến độ công việc và điểm KPI của bạn
                    </p>
                </div>
                <div className="flex gap-2 items-center">
                    <select
                        value={month}
                        onChange={(e) => setMonth(Number(e.target.value))}
                        className="bg-slate-800 border border-slate-700 text-white rounded-lg px-3 py-2"
                    >
                        {Array.from({ length: 12 }, (_, i) => (
                            <option key={i + 1} value={i + 1}>Tháng {i + 1}</option>
                        ))}
                    </select>
                    <select
                        value={year}
                        onChange={(e) => setYear(Number(e.target.value))}
                        className="bg-slate-800 border border-slate-700 text-white rounded-lg px-3 py-2"
                    >
                        {[2024, 2025, 2026].map((y) => (
                            <option key={y} value={y}>{y}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Stats Summary */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {/* Grade Card */}
                <div className={`rounded-xl p-6 bg-gradient-to-br ${stats?.grade ? GRADE_COLORS[stats.grade] : 'from-slate-700 to-slate-800'}`}>
                    <p className="text-white/80 text-sm">Xếp loại tháng</p>
                    <div className="flex items-center gap-3 mt-2">
                        <span className="text-5xl font-bold text-white">
                            {stats?.grade || '-'}
                        </span>
                        {stats?.grade && (
                            <span className="text-white/80 text-sm">
                                {stats.grade === 'A' ? 'Xuất sắc' :
                                    stats.grade === 'B' ? 'Tốt' :
                                        stats.grade === 'C' ? 'Đạt' : 'Cần cải thiện'}
                            </span>
                        )}
                    </div>
                </div>

                {/* Progress Circle */}
                <div className="bg-slate-800 rounded-xl border border-slate-700 p-4 flex items-center gap-4">
                    <div className="relative w-16 h-16">
                        <svg className="w-16 h-16 transform -rotate-90">
                            <circle cx="32" cy="32" r="28" stroke="#1e293b" strokeWidth="5" fill="none" />
                            <circle
                                cx="32" cy="32" r="28"
                                stroke="#3b82f6" strokeWidth="5" fill="none"
                                strokeDasharray={`${completionPercent * 1.76} 176`}
                                strokeLinecap="round"
                            />
                        </svg>
                        <span className="absolute inset-0 flex items-center justify-center text-lg font-bold text-white">
                            {completionPercent}%
                        </span>
                    </div>
                    <div>
                        <p className="text-slate-400 text-sm">Hoàn thành</p>
                        <p className="text-white font-medium">
                            {stats?.completedTasks || 0}/{stats?.totalTasks || 0} việc
                        </p>
                    </div>
                </div>

                {/* KPI Score */}
                <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
                    <p className="text-slate-400 text-sm">Điểm KPI tích lũy</p>
                    <p className="text-3xl font-bold text-blue-400 mt-1">
                        {Number(stats?.totalScore || 0).toFixed(1)}
                    </p>
                    <p className="text-slate-500 text-xs mt-1">
                        Tổng trọng số: {Number(stats?.totalWeight || 0).toFixed(0)}%
                    </p>
                </div>

                {/* Average Completion */}
                <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
                    <p className="text-slate-400 text-sm">Tỷ lệ HT trung bình</p>
                    <p className="text-3xl font-bold text-white mt-1">
                        {Number(stats?.avgCompletion || 0).toFixed(1)}%
                    </p>
                    <div className="mt-2 h-2 bg-slate-700 rounded overflow-hidden">
                        <div
                            className="h-full bg-gradient-to-r from-blue-500 to-cyan-400"
                            style={{ width: `${stats?.avgCompletion || 0}%` }}
                        ></div>
                    </div>
                </div>
            </div>

            {/* Task Filter */}
            <div className="flex gap-2">
                <button
                    onClick={() => setStatusFilter('')}
                    className={`px-4 py-2 rounded-lg text-sm ${!statusFilter ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}`}
                >
                    Tất cả
                </button>
                {Object.entries(STATUS_LABELS).slice(1, 6).map(([key, { label }]) => (
                    <button
                        key={key}
                        onClick={() => setStatusFilter(key)}
                        className={`px-4 py-2 rounded-lg text-sm ${statusFilter === key ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}`}
                    >
                        {label}
                    </button>
                ))}
            </div>

            {/* Task List */}
            <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
                <div className="p-4 border-b border-slate-700">
                    <h2 className="text-lg font-semibold text-white">Công việc của tôi</h2>
                </div>

                {loading ? (
                    <div className="p-8 text-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-400 border-t-transparent mx-auto"></div>
                    </div>
                ) : tasks.length === 0 ? (
                    <div className="p-8 text-center text-slate-400">
                        Không có công việc nào trong tháng này
                    </div>
                ) : (
                    <div className="divide-y divide-slate-700">
                        {tasks.map((task) => (
                            <Link
                                key={task.id}
                                href={`/dashboard/kpi/tasks/${task.id}`}
                                className="flex items-center p-4 hover:bg-slate-700/30 transition"
                            >
                                {/* Category Color */}
                                <div
                                    className="w-1 h-12 rounded-full mr-4"
                                    style={{ backgroundColor: task.category.color }}
                                ></div>

                                {/* Task Info */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="text-slate-500 text-xs">{task.code}</span>
                                        <span className="text-slate-600">•</span>
                                        <span className="text-slate-500 text-xs">{task.category.name}</span>
                                    </div>
                                    <p className="text-white font-medium truncate">{task.title}</p>
                                    <p className="text-slate-500 text-xs mt-1">
                                        Giao bởi: {task.assignedBy.fullName}
                                    </p>
                                </div>

                                {/* Weight */}
                                <div className="text-center px-4">
                                    <p className="text-amber-400 font-bold">{task.weight}%</p>
                                    <p className="text-slate-500 text-xs">Trọng số</p>
                                </div>

                                {/* Deadline */}
                                <div className="text-center px-4">
                                    <p className={`font-medium ${isOverdue(task.deadline, task.status) ? 'text-red-400' : 'text-slate-300'}`}>
                                        {formatDate(task.deadline)}
                                    </p>
                                    <p className="text-slate-500 text-xs">Hạn chốt</p>
                                </div>

                                {/* Status */}
                                <div className="px-4">
                                    <span className={`px-3 py-1 rounded-full text-xs text-white ${STATUS_LABELS[task.status]?.color || 'bg-gray-500'}`}>
                                        {STATUS_LABELS[task.status]?.label || task.status}
                                    </span>
                                </div>

                                {/* Action */}
                                <div className="pl-4">
                                    {task.status === 'ASSIGNED' && (
                                        <button className="px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white text-sm rounded">
                                            Nhận việc
                                        </button>
                                    )}
                                    {task.status === 'IN_PROGRESS' && (
                                        <button className="px-3 py-1 bg-green-600 hover:bg-green-500 text-white text-sm rounded">
                                            Nộp báo cáo
                                        </button>
                                    )}
                                    {['SUBMITTED', 'REVIEWED', 'COMPLETED'].includes(task.status) && (
                                        <span className="text-slate-400">→</span>
                                    )}
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>

            {/* Tips */}
            <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4 flex items-start gap-3">
                <span className="text-blue-400 text-xl">💡</span>
                <div>
                    <p className="text-blue-400 font-medium">Cách tính điểm KPI</p>
                    <p className="text-slate-400 text-sm">
                        Điểm KPI = Trọng số × (Mức độ hoàn thành / 100). Ví dụ: việc có trọng số 20%, hoàn thành 85% → điểm = 20 × 0.85 = 17.
                        Xếp loại: A ≥ 90%, B ≥ 75%, C ≥ 60%, D &lt; 60%.
                    </p>
                </div>
            </div>
        </div>
    );
}
