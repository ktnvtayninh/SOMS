'use client';

import { useEffect, useState, useCallback } from 'react';
import api from '@/lib/api';

interface WorkCategory {
    id: string;
    name: string;
    description: string | null;
    // Target Group
    targetWeight: number;
    targetValue: number | null;
    targetUnit: string | null;
    frequency: string;
    // Execution Group
    execWeight: number;
    scoreRule: 'LINEAR' | 'STEP';
    maxScore: number;
    // Display
    color: string;
    applicableOrgTypes: string[];
    isActive: boolean;
    sortOrder: number;
    weight: number;
    _count?: { tasks: number };
}

interface CategoryStats {
    totalCategories: number;
    totalWeight: number;
    linearRuleCount: number;
    stepRuleCount: number;
    categories: WorkCategory[];
}

interface Toast {
    id: number;
    type: 'success' | 'error';
    message: string;
}

const ORG_TYPES = [
    { value: 'ALL', label: 'Tất cả đơn vị' },
    { value: 'TTVH', label: 'Trung tâm Vận hành (TTVH)' },
    { value: 'BCVH', label: 'Bưu cục Vận hành (BCVH)' },
    { value: 'BCP', label: 'Bưu cục Phát (BCP)' },
    { value: 'PGD', label: 'Phòng Giao dịch (PGD)' },
];

const FREQUENCIES = [
    { value: 'DAILY', label: 'Hàng ngày' },
    { value: 'WEEKLY', label: 'Hàng tuần' },
    { value: 'MONTHLY', label: 'Hàng tháng' },
    { value: 'QUARTERLY', label: 'Hàng quý' },
];

export default function CategoriesPage() {
    const [stats, setStats] = useState<CategoryStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState<WorkCategory | null>(null);
    const [saving, setSaving] = useState(false);
    const [toasts, setToasts] = useState<Toast[]>([]);

    const [formData, setFormData] = useState({
        name: '',
        description: '',
        // Target Group
        targetWeight: 10,
        targetValue: '',
        targetUnit: '',
        frequency: 'MONTHLY',
        // Execution Group
        execWeight: 10,
        scoreRule: 'LINEAR',
        maxScore: 100,
        // Display
        color: '#3B82F6',
        applicableOrgTypes: ['ALL'] as string[],
    });

    const showToast = (type: Toast['type'], message: string) => {
        const id = Date.now();
        setToasts((prev) => [...prev, { id, type, message }]);
        setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000);
    };

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const data = await api.request<CategoryStats>('/tasks/categories/stats');
            setStats(data);
        } catch (error) {
            console.error('Failed to fetch categories:', error);
            showToast('error', 'Không thể tải danh mục');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const openModal = (category?: WorkCategory) => {
        if (category) {
            setEditing(category);
            setFormData({
                name: category.name,
                description: category.description || '',
                targetWeight: Number(category.targetWeight) || 10,
                targetValue: category.targetValue?.toString() || '',
                targetUnit: category.targetUnit || '',
                frequency: category.frequency || 'MONTHLY',
                execWeight: Number(category.execWeight) || 10,
                scoreRule: category.scoreRule || 'LINEAR',
                maxScore: Number(category.maxScore) || 100,
                color: category.color || '#3B82F6',
                applicableOrgTypes: category.applicableOrgTypes?.length ? category.applicableOrgTypes : ['ALL'],
            });
        } else {
            setEditing(null);
            setFormData({
                name: '',
                description: '',
                targetWeight: 10,
                targetValue: '',
                targetUnit: '',
                frequency: 'MONTHLY',
                execWeight: 10,
                scoreRule: 'LINEAR',
                maxScore: 100,
                color: '#3B82F6',
                applicableOrgTypes: ['ALL'],
            });
        }
        setShowModal(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            const payload = {
                ...formData,
                targetWeight: Number(formData.targetWeight),
                targetValue: formData.targetValue ? Number(formData.targetValue) : null,
                execWeight: Number(formData.execWeight),
                maxScore: Number(formData.maxScore),
                weight: Number(formData.targetWeight) + Number(formData.execWeight), // Legacy compatibility
            };

            if (editing) {
                await api.request(`/tasks/categories/${editing.id}`, {
                    method: 'PUT',
                    body: JSON.stringify(payload),
                });
                showToast('success', 'Đã cập nhật danh mục');
            } else {
                await api.request('/tasks/categories', {
                    method: 'POST',
                    body: JSON.stringify(payload),
                });
                showToast('success', 'Đã tạo danh mục mới');
            }
            setShowModal(false);
            fetchData();
        } catch (error: any) {
            showToast('error', error.message || 'Lỗi khi lưu');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Bạn có chắc muốn xóa danh mục này?')) return;
        try {
            await api.request(`/tasks/categories/${id}`, { method: 'DELETE' });
            showToast('success', 'Đã xóa danh mục');
            fetchData();
        } catch (error: any) {
            showToast('error', error.message || 'Lỗi khi xóa');
        }
    };

    const toggleOrgType = (value: string) => {
        if (value === 'ALL') {
            setFormData({ ...formData, applicableOrgTypes: ['ALL'] });
        } else {
            let newTypes = formData.applicableOrgTypes.filter(t => t !== 'ALL');
            if (newTypes.includes(value)) {
                newTypes = newTypes.filter(t => t !== value);
            } else {
                newTypes.push(value);
            }
            if (newTypes.length === 0) newTypes = ['ALL'];
            setFormData({ ...formData, applicableOrgTypes: newTypes });
        }
    };

    const colors = [
        '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6',
        '#EC4899', '#14B8A6', '#F97316',
    ];

    return (
        <div className="p-6 max-w-6xl mx-auto space-y-6">
            {/* Toasts */}
            <div className="fixed top-4 right-4 z-50 space-y-2">
                {toasts.map((t) => (
                    <div
                        key={t.id}
                        className={`px-4 py-3 rounded-lg shadow-lg ${t.type === 'success' ? 'bg-green-600' : 'bg-red-600'
                            } text-white flex items-center gap-2`}
                    >
                        <span>{t.type === 'success' ? '✓' : '✕'}</span>
                        <span>{t.message}</span>
                    </div>
                ))}
            </div>

            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-slate-400 text-sm">Cấu hình hệ thống / Danh mục loại công việc</p>
                    <h1 className="text-2xl font-bold text-white mt-1">Danh mục loại công việc</h1>
                    <p className="text-slate-400 text-sm mt-1">
                        Thiết lập trọng số mục tiêu, thực hiện và đối tượng áp dụng cho các nhóm công việc
                    </p>
                </div>
                <button
                    onClick={() => openModal()}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium flex items-center gap-2"
                >
                    ➕ Thêm loại mới
                </button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-4 gap-4">
                <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
                    <p className="text-slate-400 text-sm">Tổng số loại</p>
                    <p className="text-3xl font-bold text-white">{stats?.totalCategories || 0}</p>
                </div>
                <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
                    <p className="text-slate-400 text-sm">Tổng trọng số (%)</p>
                    <p className="text-3xl font-bold text-blue-400">{stats?.totalWeight || 0}%</p>
                </div>
                <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
                    <p className="text-slate-400 text-sm">Quy tắc tuyến tính</p>
                    <p className="text-3xl font-bold text-white">{stats?.linearRuleCount || 0}</p>
                </div>
                <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
                    <p className="text-slate-400 text-sm">Quy tắc theo mốc</p>
                    <p className="text-3xl font-bold text-white">{stats?.stepRuleCount || 0}</p>
                </div>
            </div>

            {/* Categories Table */}
            <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-slate-900/50 border-b border-slate-700">
                            <tr className="text-slate-400 text-sm">
                                <th className="text-left p-4 font-medium">TÊN LOẠI CÔNG VIỆC</th>
                                <th className="text-center p-4 font-medium">MỤC TIÊU</th>
                                <th className="text-center p-4 font-medium">THỰC HIỆN</th>
                                <th className="text-center p-4 font-medium">ĐỐI TƯỢNG</th>
                                <th className="text-center p-4 font-medium">TẦN SUẤT</th>
                                <th className="text-right p-4 font-medium">THAO TÁC</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-700">
                            {loading ? (
                                <tr>
                                    <td colSpan={6} className="p-8 text-center text-slate-400">
                                        <div className="flex items-center justify-center gap-2">
                                            <div className="animate-spin rounded-full h-5 w-5 border-2 border-blue-400 border-t-transparent"></div>
                                            Đang tải...
                                        </div>
                                    </td>
                                </tr>
                            ) : stats?.categories.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="p-8 text-center text-slate-400">
                                        Chưa có danh mục nào
                                    </td>
                                </tr>
                            ) : (
                                stats?.categories.map((cat) => (
                                    <tr key={cat.id} className="hover:bg-slate-700/30">
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <span
                                                    className="w-3 h-3 rounded-full"
                                                    style={{ backgroundColor: cat.color }}
                                                ></span>
                                                <div>
                                                    <p className="text-white font-medium">{cat.name}</p>
                                                    {cat.description && (
                                                        <p className="text-slate-500 text-sm">{cat.description}</p>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4 text-center">
                                            <div className="text-sm">
                                                <p className="text-amber-400 font-medium">{Number(cat.targetWeight) || cat.weight}%</p>
                                                {cat.targetValue && (
                                                    <p className="text-slate-400 text-xs">{cat.targetValue} {cat.targetUnit}</p>
                                                )}
                                            </div>
                                        </td>
                                        <td className="p-4 text-center">
                                            <div className="text-sm">
                                                <p className="text-blue-400 font-medium">{Number(cat.execWeight) || 10}%</p>
                                                <span className={`text-xs px-1.5 py-0.5 rounded ${cat.scoreRule === 'LINEAR' ? 'bg-blue-500/20 text-blue-400' : 'bg-green-500/20 text-green-400'
                                                    }`}>
                                                    {cat.scoreRule === 'LINEAR' ? 'Tuyến tính' : 'Theo mốc'}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="p-4 text-center">
                                            <div className="flex flex-wrap gap-1 justify-center">
                                                {(cat.applicableOrgTypes || ['ALL']).map((type) => (
                                                    <span key={type} className="px-1.5 py-0.5 bg-slate-700 text-slate-300 text-xs rounded">
                                                        {type}
                                                    </span>
                                                ))}
                                            </div>
                                        </td>
                                        <td className="p-4 text-center">
                                            <span className="text-slate-300 text-sm">
                                                {FREQUENCIES.find(f => f.value === cat.frequency)?.label || cat.frequency || 'Hàng tháng'}
                                            </span>
                                        </td>
                                        <td className="p-4 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => openModal(cat)}
                                                    className="p-2 text-slate-400 hover:text-white transition"
                                                    title="Sửa"
                                                >
                                                    ✏️
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(cat.id)}
                                                    className="p-2 text-slate-400 hover:text-red-400 transition"
                                                    title="Xóa"
                                                >
                                                    🗑️
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="p-4 border-t border-slate-700 text-sm text-slate-400">
                    Hiển thị {stats?.categories.length || 0} trên tổng số {stats?.totalCategories || 0} loại công việc
                </div>
            </div>

            {/* Tip Box */}
            <div className="bg-slate-800/50 rounded-xl border border-slate-700 p-4 flex items-start gap-3">
                <span className="text-blue-400 text-xl">💡</span>
                <div>
                    <p className="text-white font-medium">Hướng dẫn cấu hình</p>
                    <p className="text-slate-400 text-sm">
                        <strong>Nhóm Mục tiêu:</strong> Định nghĩa chỉ tiêu cần đạt (VD: 100 bưu gửi/ngày).
                        <strong> Nhóm Thực hiện:</strong> Cách tính điểm và điểm tối đa.
                        <strong> Đối tượng:</strong> Chọn đơn vị được áp dụng loại công việc này.
                    </p>
                </div>
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto">
                    <div className="bg-slate-800 rounded-xl max-w-2xl w-full p-6 border border-slate-700 shadow-2xl my-8">
                        <h3 className="text-xl font-bold text-white mb-4">
                            {editing ? 'Chỉnh sửa loại công việc' : 'Thêm loại công việc mới'}
                        </h3>
                        <form onSubmit={handleSubmit} className="space-y-5">
                            {/* Basic Info */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="col-span-2">
                                    <label className="block text-slate-400 text-sm mb-1">Tên loại *</label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                        placeholder="VD: Chất lượng phát 8 giờ"
                                    />
                                </div>
                                <div className="col-span-2">
                                    <label className="block text-slate-400 text-sm mb-1">Mô tả</label>
                                    <input
                                        type="text"
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                        placeholder="Mô tả ngắn về loại công việc"
                                    />
                                </div>
                            </div>

                            {/* Target Group */}
                            <div className="border border-slate-700 rounded-lg p-4">
                                <h4 className="text-amber-400 font-medium mb-3 flex items-center gap-2">
                                    🎯 Nhóm Mục tiêu
                                </h4>
                                <div className="grid grid-cols-4 gap-3">
                                    <div>
                                        <label className="block text-slate-400 text-xs mb-1">Trọng số (%)</label>
                                        <input
                                            type="number"
                                            min="0"
                                            max="100"
                                            value={formData.targetWeight}
                                            onChange={(e) => setFormData({ ...formData, targetWeight: Number(e.target.value) })}
                                            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-slate-400 text-xs mb-1">Chỉ tiêu</label>
                                        <input
                                            type="number"
                                            value={formData.targetValue}
                                            onChange={(e) => setFormData({ ...formData, targetValue: e.target.value })}
                                            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white text-sm"
                                            placeholder="VD: 100"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-slate-400 text-xs mb-1">Đơn vị tính</label>
                                        <input
                                            type="text"
                                            value={formData.targetUnit}
                                            onChange={(e) => setFormData({ ...formData, targetUnit: e.target.value })}
                                            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white text-sm"
                                            placeholder="VD: bưu gửi"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-slate-400 text-xs mb-1">Tần suất</label>
                                        <select
                                            value={formData.frequency}
                                            onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
                                            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white text-sm"
                                        >
                                            {FREQUENCIES.map((f) => (
                                                <option key={f.value} value={f.value}>{f.label}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            </div>

                            {/* Execution Group */}
                            <div className="border border-slate-700 rounded-lg p-4">
                                <h4 className="text-blue-400 font-medium mb-3 flex items-center gap-2">
                                    ⚡ Nhóm Thực hiện
                                </h4>
                                <div className="grid grid-cols-3 gap-3">
                                    <div>
                                        <label className="block text-slate-400 text-xs mb-1">Trọng số (%)</label>
                                        <input
                                            type="number"
                                            min="0"
                                            max="100"
                                            value={formData.execWeight}
                                            onChange={(e) => setFormData({ ...formData, execWeight: Number(e.target.value) })}
                                            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-slate-400 text-xs mb-1">Quy tắc tính điểm</label>
                                        <select
                                            value={formData.scoreRule}
                                            onChange={(e) => setFormData({ ...formData, scoreRule: e.target.value })}
                                            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white text-sm"
                                        >
                                            <option value="LINEAR">Tuyến tính</option>
                                            <option value="STEP">Theo mốc (Step)</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-slate-400 text-xs mb-1">Điểm tối đa</label>
                                        <input
                                            type="number"
                                            min="0"
                                            max="1000"
                                            value={formData.maxScore}
                                            onChange={(e) => setFormData({ ...formData, maxScore: Number(e.target.value) })}
                                            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white text-sm"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Applicable Org Types */}
                            <div className="border border-slate-700 rounded-lg p-4">
                                <h4 className="text-green-400 font-medium mb-3 flex items-center gap-2">
                                    🏢 Đối tượng áp dụng
                                </h4>
                                <select
                                    value={formData.applicableOrgTypes[0] || 'ALL'}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        if (val === 'ALL') {
                                            setFormData({ ...formData, applicableOrgTypes: ['ALL'] });
                                        } else {
                                            setFormData({ ...formData, applicableOrgTypes: [val] });
                                        }
                                    }}
                                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white"
                                >
                                    {ORG_TYPES.map((org) => (
                                        <option key={org.value} value={org.value}>{org.label}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Color picker */}
                            <div>
                                <label className="block text-slate-400 text-sm mb-2">Màu hiển thị</label>
                                <div className="flex gap-2">
                                    {colors.map((color) => (
                                        <button
                                            key={color}
                                            type="button"
                                            onClick={() => setFormData({ ...formData, color })}
                                            className={`w-8 h-8 rounded-full border-2 ${formData.color === color ? 'border-white' : 'border-transparent'
                                                }`}
                                            style={{ backgroundColor: color }}
                                        />
                                    ))}
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex justify-end gap-3 pt-4 border-t border-slate-700">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="px-4 py-2 text-slate-400 hover:text-white transition"
                                >
                                    Hủy
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium disabled:opacity-50"
                                >
                                    {saving ? 'Đang lưu...' : 'Lưu'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
