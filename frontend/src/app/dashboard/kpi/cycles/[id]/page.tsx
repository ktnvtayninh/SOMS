'use client';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { useParams } from 'next/navigation';

const STATUS_MAP = {
    PENDING_ACCEPTANCE: { label: 'Chờ chấp nhận', color: 'bg-yellow-500/20 text-yellow-400' },
    ACCEPTED: { label: 'Đã chấp nhận', color: 'bg-blue-500/20 text-blue-400' },
    REJECTED: { label: 'Từ chối', color: 'bg-red-500/20 text-red-400' },
    IN_PROGRESS: { label: 'Đang thực hiện', color: 'bg-purple-500/20 text-purple-400' },
    SELF_EVALUATED: { label: 'Đã tự đánh giá', color: 'bg-orange-500/20 text-orange-400' },
    REVIEWED: { label: 'Đã review', color: 'bg-green-500/20 text-green-400' },
    CLOSED: { label: 'Đã đóng', color: 'bg-slate-500/20 text-slate-400' },
};

export default function CycleDetailPage() {
    const params = useParams();
    const cycleId = params.id as string;

    const [cycle, setCycle] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [showAssignModal, setShowAssignModal] = useState(false);
    const [staffList, setStaffList] = useState<any[]>([]);

    const fetchCycle = async () => {
        setLoading(true);
        try {
            const data = await api.getCycleById(cycleId);
            setCycle(data);
        } catch (error) {
            console.error('Failed to fetch cycle:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchStaff = async () => {
        try {
            // Get staff list for assignment modal
            const data = await api.getOrgKpis(1, 2026); // Dummy month/year, we just need user list
            setStaffList(data || []);
        } catch (error) {
            console.error('Failed to fetch staff:', error);
        }
    };

    useEffect(() => {
        fetchCycle();
        fetchStaff();
    }, [cycleId]);

    const handleAssign = async (data: { userId: string; targets: any[] }) => {
        try {
            await api.createAssignment({
                cycleId,
                userId: data.userId,
                targets: data.targets
            });
            setShowAssignModal(false);
            fetchCycle();
        } catch (error: any) {
            alert(error.message || 'Lỗi khi giao KPI');
        }
    };

    if (loading) {
        return <div className="p-8 text-center text-slate-400">Đang tải...</div>;
    }

    if (!cycle) {
        return <div className="p-8 text-center text-red-400">Không tìm thấy chu kỳ KPI</div>;
    }

    return (
        <div className="p-6 max-w-7xl mx-auto">
            {/* Header */}
            <div className="mb-6">
                <a href="/dashboard/kpi/cycles" className="text-blue-400 hover:text-blue-300 text-sm mb-2 inline-block">
                    ← Quay lại danh sách chu kỳ
                </a>
                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-2xl font-bold text-white">{cycle.name}</h1>
                        <p className="text-slate-400 text-sm mt-1">
                            {new Date(cycle.startDate).toLocaleDateString('vi-VN')} - {new Date(cycle.endDate).toLocaleDateString('vi-VN')}
                        </p>
                    </div>
                    {cycle.status === 'ACTIVE' && (
                        <button
                            onClick={() => setShowAssignModal(true)}
                            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium"
                        >
                            ➕ Giao KPI
                        </button>
                    )}
                </div>
            </div>

            {/* Deadlines */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
                    <p className="text-slate-500 text-xs">Hạn giao KPI</p>
                    <p className="text-white">{new Date(cycle.assignmentDeadline).toLocaleString('vi-VN')}</p>
                </div>
                <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
                    <p className="text-slate-500 text-xs">Hạn nhận KPI</p>
                    <p className="text-white">{new Date(cycle.acceptanceDeadline).toLocaleString('vi-VN')}</p>
                </div>
                <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
                    <p className="text-slate-500 text-xs">Hạn tự đánh giá</p>
                    <p className="text-white">{new Date(cycle.evaluationDeadline).toLocaleString('vi-VN')}</p>
                </div>
                <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
                    <p className="text-slate-500 text-xs">Hạn review</p>
                    <p className="text-white">{new Date(cycle.reviewDeadline).toLocaleString('vi-VN')}</p>
                </div>
            </div>

            {/* Assignments Table */}
            <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
                <div className="p-4 border-b border-slate-700">
                    <h2 className="text-lg font-semibold text-white">Danh sách KPI đã giao ({cycle.assignments?.length || 0})</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-900/50 text-slate-400 text-sm border-b border-slate-700">
                                <th className="p-4 font-medium">Nhân viên</th>
                                <th className="p-4 font-medium">Mục tiêu</th>
                                <th className="p-4 font-medium text-center">Trạng thái</th>
                                <th className="p-4 font-medium text-right">Điểm tổng</th>
                                <th className="p-4 font-medium text-right">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-700">
                            {(!cycle.assignments || cycle.assignments.length === 0) ? (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-slate-500">
                                        Chưa giao KPI cho nhân viên nào
                                    </td>
                                </tr>
                            ) : (
                                cycle.assignments.map((assignment: any) => (
                                    <tr key={assignment.id} className="hover:bg-slate-700/30">
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 rounded-full bg-slate-700 flex items-center justify-center text-sm font-bold text-slate-300">
                                                    {assignment.user?.fullName?.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="text-white font-medium">{assignment.user?.fullName}</p>
                                                    <p className="text-slate-500 text-xs">{assignment.user?.employeeCode}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex flex-wrap gap-1">
                                                {assignment.targets?.map((t: any, i: number) => (
                                                    <span key={i} className="text-xs bg-slate-700 text-slate-300 px-2 py-0.5 rounded">
                                                        {t.name} ({t.weight}%)
                                                    </span>
                                                ))}
                                            </div>
                                        </td>
                                        <td className="p-4 text-center">
                                            <span className={`px-2 py-1 rounded text-xs font-medium ${STATUS_MAP[assignment.status as keyof typeof STATUS_MAP]?.color}`}>
                                                {STATUS_MAP[assignment.status as keyof typeof STATUS_MAP]?.label}
                                            </span>
                                        </td>
                                        <td className="p-4 text-right">
                                            {assignment.overallScore !== null ? (
                                                <span className="text-white font-semibold">{Number(assignment.overallScore).toFixed(1)}</span>
                                            ) : (
                                                <span className="text-slate-500">-</span>
                                            )}
                                        </td>
                                        <td className="p-4 text-right">
                                            <a
                                                href={`/dashboard/kpi/assignments/${assignment.id}`}
                                                className="text-blue-400 hover:text-blue-300 text-sm"
                                            >
                                                Chi tiết →
                                            </a>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Assign Modal */}
            {showAssignModal && (
                <AssignKpiModal
                    onClose={() => setShowAssignModal(false)}
                    onSave={handleAssign}
                    staffList={staffList}
                    existingAssignments={cycle.assignments?.map((a: any) => a.user?.id) || []}
                />
            )}
        </div>
    );
}

// Assign KPI Modal
function AssignKpiModal({ onClose, onSave, staffList, existingAssignments }: {
    onClose: () => void;
    onSave: (data: { userId: string; targets: any[] }) => void;
    staffList: any[];
    existingAssignments: string[];
}) {
    const [selectedUser, setSelectedUser] = useState('');
    const [targets, setTargets] = useState([
        { name: 'Sản lượng phát', description: '', targetValue: 0, unit: 'bưu gửi', weight: 40 },
        { name: 'Doanh thu', description: '', targetValue: 0, unit: 'VNĐ', weight: 40 },
        { name: 'Chất lượng', description: '', targetValue: 0, unit: '%', weight: 20 },
    ]);
    const [saving, setSaving] = useState(false);

    const availableStaff = staffList.filter(s => !existingAssignments.includes(s.user.id));

    const totalWeight = targets.reduce((sum, t) => sum + Number(t.weight), 0);

    const addTarget = () => {
        setTargets([...targets, { name: '', description: '', targetValue: 0, unit: '', weight: 0 }]);
    };

    const removeTarget = (index: number) => {
        setTargets(targets.filter((_, i) => i !== index));
    };

    const updateTarget = (index: number, field: string, value: any) => {
        const newTargets = [...targets];
        (newTargets[index] as any)[field] = value;
        setTargets(newTargets);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (totalWeight !== 100) {
            alert('Tổng tỷ trọng phải bằng 100%');
            return;
        }
        setSaving(true);
        await onSave({ userId: selectedUser, targets });
        setSaving(false);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto">
            <div className="bg-slate-800 rounded-xl max-w-3xl w-full p-6 border border-slate-700 shadow-2xl my-8">
                <h3 className="text-xl font-bold text-white mb-6">Giao KPI cho nhân viên</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Select Employee */}
                    <div>
                        <label className="block text-slate-400 text-sm mb-1">Chọn nhân viên</label>
                        <select
                            required
                            value={selectedUser}
                            onChange={(e) => setSelectedUser(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        >
                            <option value="">-- Chọn nhân viên --</option>
                            {availableStaff.map((s) => (
                                <option key={s.user.id} value={s.user.id}>
                                    {s.user.fullName} ({s.user.employeeCode})
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Targets */}
                    <div>
                        <div className="flex justify-between items-center mb-2">
                            <label className="text-slate-400 text-sm">Mục tiêu KPI</label>
                            <span className={`text-sm ${totalWeight === 100 ? 'text-green-400' : 'text-red-400'}`}>
                                Tổng tỷ trọng: {totalWeight}%
                            </span>
                        </div>
                        <div className="space-y-3">
                            {targets.map((target, index) => (
                                <div key={index} className="bg-slate-900 p-3 rounded-lg border border-slate-700">
                                    <div className="grid grid-cols-12 gap-2">
                                        <input
                                            type="text"
                                            placeholder="Tên mục tiêu"
                                            required
                                            value={target.name}
                                            onChange={(e) => updateTarget(index, 'name', e.target.value)}
                                            className="col-span-4 bg-slate-800 border border-slate-600 rounded p-2 text-white text-sm"
                                        />
                                        <input
                                            type="number"
                                            placeholder="Chỉ tiêu"
                                            required
                                            value={target.targetValue}
                                            onChange={(e) => updateTarget(index, 'targetValue', Number(e.target.value))}
                                            className="col-span-3 bg-slate-800 border border-slate-600 rounded p-2 text-white text-sm"
                                        />
                                        <input
                                            type="text"
                                            placeholder="Đơn vị"
                                            required
                                            value={target.unit}
                                            onChange={(e) => updateTarget(index, 'unit', e.target.value)}
                                            className="col-span-2 bg-slate-800 border border-slate-600 rounded p-2 text-white text-sm"
                                        />
                                        <div className="col-span-2 flex items-center gap-1">
                                            <input
                                                type="number"
                                                placeholder="%"
                                                required
                                                min="0"
                                                max="100"
                                                value={target.weight}
                                                onChange={(e) => updateTarget(index, 'weight', Number(e.target.value))}
                                                className="w-full bg-slate-800 border border-slate-600 rounded p-2 text-white text-sm"
                                            />
                                            <span className="text-slate-400">%</span>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => removeTarget(index)}
                                            className="col-span-1 text-red-400 hover:text-red-300"
                                        >
                                            🗑️
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <button
                            type="button"
                            onClick={addTarget}
                            className="mt-2 text-blue-400 hover:text-blue-300 text-sm"
                        >
                            + Thêm mục tiêu
                        </button>
                    </div>

                    <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-700">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-slate-400 hover:text-white">
                            Hủy
                        </button>
                        <button
                            type="submit"
                            disabled={saving || totalWeight !== 100 || !selectedUser}
                            className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium disabled:opacity-50"
                        >
                            {saving ? 'Đang giao...' : 'Giao KPI'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
