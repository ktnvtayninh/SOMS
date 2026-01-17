'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';

interface Category {
    id: string;
    name: string;
    color: string;
    weight: number;
}

interface User {
    id: string;
    fullName: string;
    employeeCode: string;
    email: string;
}

interface Collaborator {
    userId: string;
    fullName: string;
    weight: number;
}

interface Toast {
    id: number;
    type: 'success' | 'error';
    message: string;
}

export default function NewTaskPage() {
    const router = useRouter();
    const [categories, setCategories] = useState<Category[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [toasts, setToasts] = useState<Toast[]>([]);

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        categoryId: '',
        weight: 10,
        targetValue: '',
        targetUnit: '',
        targetDesc: '',
        startDate: new Date().toISOString().split('T')[0],
        deadline: '',
        cycleType: 'ONCE',
        leaderId: '',
        priority: 0,
    });

    const [collaborators, setCollaborators] = useState<Collaborator[]>([]);
    const [newCollaboratorId, setNewCollaboratorId] = useState('');
    const [newCollaboratorWeight, setNewCollaboratorWeight] = useState(10);

    const showToast = (type: Toast['type'], message: string) => {
        const id = Date.now();
        setToasts((prev) => [...prev, { id, type, message }]);
        setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000);
    };

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const [catsData, usersData] = await Promise.all([
                api.request<Category[]>('/tasks/categories'),
                api.request<User[]>('/users'),
            ]);
            setCategories(catsData || []);
            setUsers(usersData || []);
        } catch (error) {
            console.error('Failed to fetch:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const addCollaborator = () => {
        if (!newCollaboratorId) return;
        const user = users.find((u) => u.id === newCollaboratorId);
        if (!user) return;
        if (collaborators.some((c) => c.userId === newCollaboratorId)) {
            showToast('error', 'Người này đã được thêm');
            return;
        }
        if (newCollaboratorId === formData.leaderId) {
            showToast('error', 'Không thể thêm người chủ trì làm phối hợp');
            return;
        }
        setCollaborators([
            ...collaborators,
            { userId: user.id, fullName: user.fullName, weight: newCollaboratorWeight },
        ]);
        setNewCollaboratorId('');
        setNewCollaboratorWeight(10);
    };

    const removeCollaborator = (userId: string) => {
        setCollaborators(collaborators.filter((c) => c.userId !== userId));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.categoryId || !formData.leaderId || !formData.deadline) {
            showToast('error', 'Vui lòng điền đầy đủ thông tin bắt buộc');
            return;
        }

        setSubmitting(true);
        try {
            const task = await api.request<any>('/tasks', {
                method: 'POST',
                body: JSON.stringify({
                    ...formData,
                    weight: Number(formData.weight),
                    targetValue: formData.targetValue ? Number(formData.targetValue) : undefined,
                    priority: Number(formData.priority),
                }),
            });

            // Add collaborators
            for (const collab of collaborators) {
                await api.request(`/tasks/${task.id}/collaborators`, {
                    method: 'POST',
                    body: JSON.stringify({
                        collaboratorId: collab.userId,
                        weight: collab.weight,
                    }),
                });
            }

            showToast('success', 'Đã tạo công việc thành công');
            setTimeout(() => router.push('/dashboard/kpi/tasks'), 1000);
        } catch (error: any) {
            showToast('error', error.message || 'Lỗi khi tạo công việc');
        } finally {
            setSubmitting(false);
        }
    };

    const selectedCategory = categories.find((c) => c.id === formData.categoryId);
    const totalCollabWeight = collaborators.reduce((sum, c) => sum + c.weight, 0);

    return (
        <div className="p-6 max-w-4xl mx-auto space-y-6">
            {/* Toasts */}
            <div className="fixed top-4 right-4 z-50 space-y-2">
                {toasts.map((t) => (
                    <div
                        key={t.id}
                        className={`px-4 py-3 rounded-lg shadow-lg ${t.type === 'success' ? 'bg-green-600' : 'bg-red-600'
                            } text-white`}
                    >
                        {t.message}
                    </div>
                ))}
            </div>

            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-slate-400 text-sm">Quản lý công việc / Tạo mới</p>
                    <h1 className="text-2xl font-bold text-white mt-1">Giao Công Việc Mới</h1>
                </div>
                <button
                    onClick={() => router.back()}
                    className="px-4 py-2 text-slate-400 hover:text-white"
                >
                    ← Quay lại
                </button>
            </div>

            {loading ? (
                <div className="flex justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-400 border-t-transparent"></div>
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Basic Info */}
                    <div className="bg-slate-800 rounded-xl border border-slate-700 p-6 space-y-4">
                        <h2 className="text-lg font-semibold text-white mb-4">Thông tin cơ bản</h2>

                        <div>
                            <label className="block text-slate-400 text-sm mb-1">Tiêu đề công việc *</label>
                            <input
                                type="text"
                                required
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                placeholder="Nhập tên công việc cần giao"
                            />
                        </div>

                        <div>
                            <label className="block text-slate-400 text-sm mb-1">Mô tả chi tiết</label>
                            <textarea
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white resize-none focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                rows={3}
                                placeholder="Mô tả yêu cầu, phạm vi công việc..."
                            ></textarea>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-slate-400 text-sm mb-1">Loại công việc *</label>
                                <select
                                    required
                                    value={formData.categoryId}
                                    onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                >
                                    <option value="">Chọn loại công việc</option>
                                    {categories.map((cat) => (
                                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-slate-400 text-sm mb-1">Trọng số KPI (%) *</label>
                                <div className="flex items-center gap-2">
                                    <input
                                        type="number"
                                        required
                                        min="1"
                                        max="100"
                                        value={formData.weight}
                                        onChange={(e) => setFormData({ ...formData, weight: Number(e.target.value) })}
                                        className="flex-1 bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    />
                                    {selectedCategory && (
                                        <span className="text-slate-500 text-sm">
                                            (Mặc định: {selectedCategory.weight}%)
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Target & Timeline */}
                    <div className="bg-slate-800 rounded-xl border border-slate-700 p-6 space-y-4">
                        <h2 className="text-lg font-semibold text-white mb-4">Mục tiêu & Thời hạn</h2>

                        <div className="grid grid-cols-3 gap-4">
                            <div>
                                <label className="block text-slate-400 text-sm mb-1">Giá trị mục tiêu</label>
                                <input
                                    type="number"
                                    value={formData.targetValue}
                                    onChange={(e) => setFormData({ ...formData, targetValue: e.target.value })}
                                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    placeholder="VD: 100"
                                />
                            </div>
                            <div>
                                <label className="block text-slate-400 text-sm mb-1">Đơn vị</label>
                                <input
                                    type="text"
                                    value={formData.targetUnit}
                                    onChange={(e) => setFormData({ ...formData, targetUnit: e.target.value })}
                                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    placeholder="VD: bưu gửi"
                                />
                            </div>
                            <div>
                                <label className="block text-slate-400 text-sm mb-1">Chu kỳ</label>
                                <select
                                    value={formData.cycleType}
                                    onChange={(e) => setFormData({ ...formData, cycleType: e.target.value })}
                                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                >
                                    <option value="ONCE">Một lần</option>
                                    <option value="DAILY">Hàng ngày</option>
                                    <option value="WEEKLY">Hàng tuần</option>
                                    <option value="MONTHLY">Hàng tháng</option>
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-slate-400 text-sm mb-1">Ngày bắt đầu</label>
                                <input
                                    type="date"
                                    value={formData.startDate}
                                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-slate-400 text-sm mb-1">Hạn hoàn thành *</label>
                                <input
                                    type="date"
                                    required
                                    value={formData.deadline}
                                    onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-slate-400 text-sm mb-1">Mô tả mục tiêu chi tiết</label>
                            <textarea
                                value={formData.targetDesc}
                                onChange={(e) => setFormData({ ...formData, targetDesc: e.target.value })}
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white resize-none focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                rows={2}
                                placeholder="Mô tả rõ tiêu chí đánh giá hoàn thành..."
                            ></textarea>
                        </div>
                    </div>

                    {/* Assignment */}
                    <div className="bg-slate-800 rounded-xl border border-slate-700 p-6 space-y-4">
                        <h2 className="text-lg font-semibold text-white mb-4">Phân công</h2>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-slate-400 text-sm mb-1">Người chủ trì *</label>
                                <select
                                    required
                                    value={formData.leaderId}
                                    onChange={(e) => setFormData({ ...formData, leaderId: e.target.value })}
                                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                >
                                    <option value="">Chọn người chủ trì</option>
                                    {users.map((user) => (
                                        <option key={user.id} value={user.id}>
                                            {user.fullName} ({user.employeeCode})
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-slate-400 text-sm mb-1">Độ ưu tiên</label>
                                <select
                                    value={formData.priority}
                                    onChange={(e) => setFormData({ ...formData, priority: Number(e.target.value) })}
                                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                >
                                    <option value={0}>Bình thường</option>
                                    <option value={1}>Cao</option>
                                    <option value={2}>Khẩn cấp</option>
                                </select>
                            </div>
                        </div>

                        {/* Collaborators */}
                        <div>
                            <label className="block text-slate-400 text-sm mb-2">Người phối hợp</label>
                            <div className="flex gap-2 mb-3">
                                <select
                                    value={newCollaboratorId}
                                    onChange={(e) => setNewCollaboratorId(e.target.value)}
                                    className="flex-1 bg-slate-900 border border-slate-700 rounded-lg p-2 text-white"
                                >
                                    <option value="">Chọn người phối hợp</option>
                                    {users
                                        .filter((u) => u.id !== formData.leaderId && !collaborators.some((c) => c.userId === u.id))
                                        .map((user) => (
                                            <option key={user.id} value={user.id}>
                                                {user.fullName} ({user.employeeCode})
                                            </option>
                                        ))}
                                </select>
                                <input
                                    type="number"
                                    min="1"
                                    max="50"
                                    value={newCollaboratorWeight}
                                    onChange={(e) => setNewCollaboratorWeight(Number(e.target.value))}
                                    className="w-20 bg-slate-900 border border-slate-700 rounded-lg p-2 text-white text-center"
                                    placeholder="%"
                                />
                                <button
                                    type="button"
                                    onClick={addCollaborator}
                                    className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg"
                                >
                                    Thêm
                                </button>
                            </div>

                            {collaborators.length > 0 && (
                                <div className="space-y-2">
                                    {collaborators.map((collab) => (
                                        <div
                                            key={collab.userId}
                                            className="flex items-center justify-between bg-slate-900 rounded-lg p-3"
                                        >
                                            <span className="text-white">{collab.fullName}</span>
                                            <div className="flex items-center gap-3">
                                                <span className="text-amber-400">{collab.weight}%</span>
                                                <button
                                                    type="button"
                                                    onClick={() => removeCollaborator(collab.userId)}
                                                    className="text-red-400 hover:text-red-300"
                                                >
                                                    ✕
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                    <p className="text-slate-500 text-sm">
                                        Tổng trọng số phối hợp: {totalCollabWeight}%
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Submit */}
                    <div className="flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={() => router.back()}
                            className="px-6 py-3 text-slate-400 hover:text-white"
                        >
                            Hủy
                        </button>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium disabled:opacity-50"
                        >
                            {submitting ? 'Đang tạo...' : 'Giao công việc'}
                        </button>
                    </div>
                </form>
            )}
        </div>
    );
}
