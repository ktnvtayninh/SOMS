'use client';

import { useEffect, useState, useCallback } from 'react';
import api from '@/lib/api';
import Link from 'next/link';

interface Task {
    id: string;
    code: string;
    title: string;
    description: string | null;
    weight: number;
    targetValue: number | null;
    targetUnit: string | null;
    startDate: string;
    deadline: string;
    status: string;
    priority: number;
    category: { id: string; name: string; color: string };
    leader: { id: string; fullName: string; avatarUrl: string | null };
    assignedBy: { id: string; fullName: string };
    _count: { subTasks: number; collaborators: number; submissions: number };
}

interface Category {
    id: string;
    name: string;
    color: string;
}

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
    DRAFT: { label: 'Nháp', color: 'bg-gray-500' },
    ASSIGNED: { label: 'Đã giao', color: 'bg-blue-500' },
    PENDING_ACCEPTANCE: { label: 'Chờ chấp nhận', color: 'bg-yellow-500' },
    ACCEPTED: { label: 'Đã chấp nhận', color: 'bg-cyan-500' },
    IN_PROGRESS: { label: 'Đang thực hiện', color: 'bg-indigo-500' },
    SUBMITTED: { label: 'Đã nộp', color: 'bg-orange-500' },
    REVIEWED: { label: 'Đã nghiệm thu', color: 'bg-green-500' },
    COMPLETED: { label: 'Hoàn thành', color: 'bg-emerald-600' },
    CANCELLED: { label: 'Đã hủy', color: 'bg-red-500' },
};

export default function TasksPage() {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('');

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const [tasksData, catsData] = await Promise.all([
                api.request<Task[]>(
                    `/tasks?${statusFilter ? `status=${statusFilter}` : ''}${categoryFilter ? `&categoryId=${categoryFilter}` : ''}`
                ),
                api.request<Category[]>('/tasks/categories'),
            ]);
            setTasks(tasksData || []);
            setCategories(catsData || []);
        } catch (error) {
            console.error('Failed to fetch tasks:', error);
        } finally {
            setLoading(false);
        }
    }, [statusFilter, categoryFilter]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString('vi-VN');
    };

    const isOverdue = (deadline: string, status: string) => {
        return new Date(deadline) < new Date() && !['COMPLETED', 'REVIEWED', 'CANCELLED'].includes(status);
    };

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white">Quản lý Công việc</h1>
                    <p className="text-slate-400 text-sm mt-1">
                        {tasks.length} công việc
                    </p>
                </div>
                <Link
                    href="/dashboard/kpi/tasks/new"
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium flex items-center gap-2"
                >
                    ➕ Giao công việc mới
                </Link>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-4">
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="bg-slate-800 border border-slate-700 text-white rounded-lg px-4 py-2"
                >
                    <option value="">Tất cả trạng thái</option>
                    {Object.entries(STATUS_LABELS).map(([key, { label }]) => (
                        <option key={key} value={key}>{label}</option>
                    ))}
                </select>
                <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="bg-slate-800 border border-slate-700 text-white rounded-lg px-4 py-2"
                >
                    <option value="">Tất cả loại công việc</option>
                    {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                </select>
            </div>

            {/* Task Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {loading ? (
                    <div className="col-span-full flex justify-center py-12">
                        <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-400 border-t-transparent"></div>
                    </div>
                ) : tasks.length === 0 ? (
                    <div className="col-span-full text-center py-12 text-slate-400">
                        Chưa có công việc nào
                    </div>
                ) : (
                    tasks.map((task) => (
                        <Link
                            key={task.id}
                            href={`/dashboard/kpi/tasks/${task.id}`}
                            className="bg-slate-800 rounded-xl border border-slate-700 p-4 hover:border-blue-500 transition group"
                        >
                            {/* Header */}
                            <div className="flex items-start justify-between mb-3">
                                <div className="flex items-center gap-2">
                                    <span
                                        className="w-3 h-3 rounded-full"
                                        style={{ backgroundColor: task.category.color }}
                                    ></span>
                                    <span className="text-slate-400 text-xs">{task.category.name}</span>
                                </div>
                                <span className="text-slate-500 text-xs">{task.code}</span>
                            </div>

                            {/* Title */}
                            <h3 className="text-white font-medium mb-2 group-hover:text-blue-400 transition">
                                {task.title}
                            </h3>

                            {/* Target */}
                            {task.targetValue && (
                                <p className="text-slate-400 text-sm mb-3">
                                    Mục tiêu: {task.targetValue} {task.targetUnit}
                                </p>
                            )}

                            {/* Status & Deadline */}
                            <div className="flex items-center justify-between mb-3">
                                <span
                                    className={`px-2 py-1 text-xs rounded ${STATUS_LABELS[task.status]?.color || 'bg-gray-500'} text-white`}
                                >
                                    {STATUS_LABELS[task.status]?.label || task.status}
                                </span>
                                <span
                                    className={`text-xs ${isOverdue(task.deadline, task.status)
                                            ? 'text-red-400'
                                            : 'text-slate-400'
                                        }`}
                                >
                                    📅 {formatDate(task.deadline)}
                                </span>
                            </div>

                            {/* Footer */}
                            <div className="flex items-center justify-between pt-3 border-t border-slate-700">
                                <div className="flex items-center gap-2">
                                    <div className="w-7 h-7 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 flex items-center justify-center text-white text-xs font-medium">
                                        {task.leader.fullName.charAt(0)}
                                    </div>
                                    <span className="text-slate-300 text-sm">{task.leader.fullName}</span>
                                </div>
                                <div className="flex items-center gap-3 text-slate-500 text-xs">
                                    {task._count.subTasks > 0 && (
                                        <span>📋 {task._count.subTasks}</span>
                                    )}
                                    {task._count.collaborators > 0 && (
                                        <span>👥 {task._count.collaborators}</span>
                                    )}
                                    <span className="text-amber-400 font-medium">{task.weight}%</span>
                                </div>
                            </div>
                        </Link>
                    ))
                )}
            </div>
        </div>
    );
}
