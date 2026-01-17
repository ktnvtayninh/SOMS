'use client';
import { useState, useEffect, useCallback } from 'react';
import { api } from '@/lib/api';

const CYCLE_TYPES = [
    { value: 'WEEKLY', label: 'Tuần' },
    { value: 'MONTHLY', label: 'Tháng' },
    { value: 'QUARTERLY', label: 'Quý' },
    { value: 'YEARLY', label: 'Năm' },
];

const STATUS_MAP = {
    DRAFT: { label: 'Nháp', color: 'bg-slate-500/20 text-slate-400' },
    ACTIVE: { label: 'Đang hoạt động', color: 'bg-green-500/20 text-green-400' },
    CLOSED: { label: 'Đã đóng', color: 'bg-red-500/20 text-red-400' },
};

export default function KpiCyclesPage() {
    const [cycles, setCycles] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [statusFilter, setStatusFilter] = useState<string>('');

    const fetchCycles = useCallback(async () => {
        setLoading(true);
        try {
            const data = await api.getCycles(statusFilter as any || undefined);
            setCycles(data || []);
        } catch (error) {
            console.error('Failed to fetch cycles:', error);
        } finally {
            setLoading(false);
        }
    }, [statusFilter]);

    useEffect(() => {
        fetchCycles();
    }, [fetchCycles]);

    const handleCreateCycle = async (formData: any) => {
        try {
            await api.createCycle(formData);
            setShowCreateModal(false);
            fetchCycles();
        } catch (error) {
            alert('Lỗi khi tạo chu kỳ KPI');
        }
    };

    const handleStatusChange = async (cycleId: string, newStatus: 'DRAFT' | 'ACTIVE' | 'CLOSED') => {
        try {
            await api.updateCycleStatus(cycleId, newStatus);
            fetchCycles();
        } catch (error) {
            alert('Lỗi khi cập nhật trạng thái');
        }
    };

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-white">Quản lý Chu kỳ KPI</h1>
                    <p className="text-slate-400 text-sm mt-1">Tạo và quản lý các chu kỳ đánh giá KPI</p>
                </div>
                <button
                    onClick={() => setShowCreateModal(true)}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
                >
                    <span>➕</span> Tạo Chu kỳ mới
                </button>
            </div>

            {/* Filters */}
            <div className="flex gap-4 mb-6">
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="bg-slate-800 border border-slate-700 text-white rounded-lg px-3 py-2"
                >
                    <option value="">Tất cả trạng thái</option>
                    <option value="DRAFT">Nháp</option>
                    <option value="ACTIVE">Đang hoạt động</option>
                    <option value="CLOSED">Đã đóng</option>
                </select>
            </div>

            {/* Cycles List */}
            {loading ? (
                <div className="text-center py-8 text-slate-400">Đang tải...</div>
            ) : cycles.length === 0 ? (
                <div className="bg-slate-800 rounded-xl p-8 text-center border border-slate-700">
                    <p className="text-slate-400">Chưa có chu kỳ KPI nào. Bấm "Tạo Chu kỳ mới" để bắt đầu.</p>
                </div>
            ) : (
                <div className="grid gap-4">
                    {cycles.map((cycle) => (
                        <div key={cycle.id} className="bg-slate-800 rounded-xl border border-slate-700 p-6">
                            <div className="flex justify-between items-start">
                                <div>
                                    <div className="flex items-center gap-3 mb-2">
                                        <h3 className="text-lg font-semibold text-white">{cycle.name}</h3>
                                        <span className={`px-2 py-1 rounded text-xs font-medium ${STATUS_MAP[cycle.status as keyof typeof STATUS_MAP]?.color}`}>
                                            {STATUS_MAP[cycle.status as keyof typeof STATUS_MAP]?.label}
                                        </span>
                                        <span className="px-2 py-1 rounded text-xs bg-blue-500/20 text-blue-400">
                                            {CYCLE_TYPES.find(t => t.value === cycle.cycleType)?.label}
                                        </span>
                                    </div>
                                    <p className="text-slate-400 text-sm">
                                        {new Date(cycle.startDate).toLocaleDateString('vi-VN')} - {new Date(cycle.endDate).toLocaleDateString('vi-VN')}
                                    </p>
                                    {cycle.description && (
                                        <p className="text-slate-500 text-sm mt-2">{cycle.description}</p>
                                    )}
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-slate-400 text-sm">{cycle._count?.assignments || 0} nhân viên</span>
                                    <div className="relative group">
                                        <button className="p-2 hover:bg-slate-700 rounded transition-colors">⋮</button>
                                        <div className="absolute right-0 top-full mt-1 bg-slate-700 rounded-lg shadow-xl border border-slate-600 py-1 min-w-[150px] hidden group-hover:block z-10">
                                            {cycle.status === 'DRAFT' && (
                                                <button
                                                    onClick={() => handleStatusChange(cycle.id, 'ACTIVE')}
                                                    className="w-full px-4 py-2 text-left text-sm hover:bg-slate-600 text-green-400"
                                                >
                                                    🚀 Kích hoạt
                                                </button>
                                            )}
                                            {cycle.status === 'ACTIVE' && (
                                                <button
                                                    onClick={() => handleStatusChange(cycle.id, 'CLOSED')}
                                                    className="w-full px-4 py-2 text-left text-sm hover:bg-slate-600 text-red-400"
                                                >
                                                    🔒 Đóng chu kỳ
                                                </button>
                                            )}
                                            <a
                                                href={`/dashboard/kpi/cycles/${cycle.id}`}
                                                className="block w-full px-4 py-2 text-left text-sm hover:bg-slate-600 text-white"
                                            >
                                                📋 Xem chi tiết
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Deadline Info */}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 pt-4 border-t border-slate-700">
                                <div>
                                    <p className="text-slate-500 text-xs">Hạn giao KPI</p>
                                    <p className="text-white text-sm">{new Date(cycle.assignmentDeadline).toLocaleDateString('vi-VN')}</p>
                                </div>
                                <div>
                                    <p className="text-slate-500 text-xs">Hạn nhận KPI</p>
                                    <p className="text-white text-sm">{new Date(cycle.acceptanceDeadline).toLocaleDateString('vi-VN')}</p>
                                </div>
                                <div>
                                    <p className="text-slate-500 text-xs">Hạn tự đánh giá</p>
                                    <p className="text-white text-sm">{new Date(cycle.evaluationDeadline).toLocaleDateString('vi-VN')}</p>
                                </div>
                                <div>
                                    <p className="text-slate-500 text-xs">Hạn review</p>
                                    <p className="text-white text-sm">{new Date(cycle.reviewDeadline).toLocaleDateString('vi-VN')}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Create Modal */}
            {showCreateModal && (
                <CreateCycleModal
                    onClose={() => setShowCreateModal(false)}
                    onSave={handleCreateCycle}
                />
            )}
        </div>
    );
}

// Create Cycle Modal Component
function CreateCycleModal({ onClose, onSave }: { onClose: () => void; onSave: (data: any) => void }) {
    const [formData, setFormData] = useState({
        name: '',
        cycleType: 'MONTHLY',
        startDate: '',
        endDate: '',
        assignmentDeadline: '',
        acceptanceDeadline: '',
        evaluationDeadline: '',
        reviewDeadline: '',
        description: '',
    });
    const [saving, setSaving] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        await onSave(formData);
        setSaving(false);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto">
            <div className="bg-slate-800 rounded-xl max-w-2xl w-full p-6 border border-slate-700 shadow-2xl my-8">
                <h3 className="text-xl font-bold text-white mb-6">Tạo Chu kỳ KPI mới</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-2">
                            <label className="block text-slate-400 text-sm mb-1">Tên chu kỳ</label>
                            <input
                                type="text"
                                required
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                placeholder="VD: KPI Tháng 1/2026"
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-slate-400 text-sm mb-1">Loại chu kỳ</label>
                            <select
                                value={formData.cycleType}
                                onChange={(e) => setFormData({ ...formData, cycleType: e.target.value })}
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            >
                                {CYCLE_TYPES.map(t => (
                                    <option key={t.value} value={t.value}>{t.label}</option>
                                ))}
                            </select>
                        </div>
                        <div className="col-span-2">
                            <label className="block text-slate-400 text-sm mb-1">Mô tả</label>
                            <textarea
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                rows={2}
                                placeholder="Mô tả về chu kỳ KPI..."
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none"
                            />
                        </div>

                        <div className="col-span-2 text-slate-300 font-medium mt-2">Thời gian chu kỳ</div>
                        <div>
                            <label className="block text-slate-400 text-sm mb-1">Ngày bắt đầu</label>
                            <input
                                type="date"
                                required
                                value={formData.startDate}
                                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-slate-400 text-sm mb-1">Ngày kết thúc</label>
                            <input
                                type="date"
                                required
                                value={formData.endDate}
                                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            />
                        </div>

                        <div className="col-span-2 text-slate-300 font-medium mt-2">Các mốc deadline</div>
                        <div>
                            <label className="block text-slate-400 text-sm mb-1">Hạn giao KPI</label>
                            <input
                                type="datetime-local"
                                required
                                value={formData.assignmentDeadline}
                                onChange={(e) => setFormData({ ...formData, assignmentDeadline: e.target.value })}
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-slate-400 text-sm mb-1">Hạn nhận KPI</label>
                            <input
                                type="datetime-local"
                                required
                                value={formData.acceptanceDeadline}
                                onChange={(e) => setFormData({ ...formData, acceptanceDeadline: e.target.value })}
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-slate-400 text-sm mb-1">Hạn tự đánh giá</label>
                            <input
                                type="datetime-local"
                                required
                                value={formData.evaluationDeadline}
                                onChange={(e) => setFormData({ ...formData, evaluationDeadline: e.target.value })}
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-slate-400 text-sm mb-1">Hạn review</label>
                            <input
                                type="datetime-local"
                                required
                                value={formData.reviewDeadline}
                                onChange={(e) => setFormData({ ...formData, reviewDeadline: e.target.value })}
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            />
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-700">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-slate-400 hover:text-white transition-colors"
                        >
                            Hủy
                        </button>
                        <button
                            type="submit"
                            disabled={saving}
                            className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
                        >
                            {saving ? 'Đang tạo...' : 'Tạo Chu kỳ'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
