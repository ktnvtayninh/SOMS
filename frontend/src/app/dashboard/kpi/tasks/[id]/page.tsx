'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/api';
import Link from 'next/link';

interface TaskDetail {
    id: string;
    code: string;
    title: string;
    description: string | null;
    weight: number;
    targetValue: number | null;
    targetUnit: string | null;
    targetDesc: string | null;
    startDate: string;
    deadline: string;
    status: string;
    priority: number;
    cycleType: string;
    category: { id: string; name: string; color: string };
    leader: { id: string; fullName: string; email: string; avatarUrl: string | null };
    assignedBy: { id: string; fullName: string };
    organization: { name: string };
    parent: { id: string; code: string; title: string } | null;
    subTasks: any[];
    collaborators: { id: string; weight: number; user: { id: string; fullName: string; email: string } }[];
    submissions: any[];
}

interface Toast {
    id: number;
    type: 'success' | 'error';
    message: string;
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

export default function TaskDetailPage() {
    const { id } = useParams();
    const router = useRouter();
    const [task, setTask] = useState<TaskDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [showSubmitModal, setShowSubmitModal] = useState(false);
    const [toasts, setToasts] = useState<Toast[]>([]);
    const [submitting, setSubmitting] = useState(false);

    const [submitData, setSubmitData] = useState({
        actualValue: '',
        report: '',
        selfScore: '',
        evidenceUrls: [] as string[],
    });

    const showToast = (type: Toast['type'], message: string) => {
        const toastId = Date.now();
        setToasts((prev) => [...prev, { id: toastId, type, message }]);
        setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== toastId)), 4000);
    };

    const fetchTask = useCallback(async () => {
        setLoading(true);
        try {
            const data = await api.request<TaskDetail>(`/tasks/${id}`);
            setTask(data);
        } catch (error) {
            console.error('Failed to fetch task:', error);
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        if (id) fetchTask();
    }, [id, fetchTask]);

    const handleAccept = async () => {
        try {
            await api.request(`/tasks/${id}/accept`, { method: 'POST' });
            showToast('success', 'Đã nhận việc thành công');
            fetchTask();
        } catch (error: any) {
            showToast('error', error.message || 'Lỗi khi nhận việc');
        }
    };

    const handleStart = async () => {
        try {
            await api.request(`/tasks/${id}/start`, { method: 'POST' });
            showToast('success', 'Đã bắt đầu thực hiện');
            fetchTask();
        } catch (error: any) {
            showToast('error', error.message || 'Lỗi khi bắt đầu');
        }
    };

    const handleSubmitReport = async () => {
        setSubmitting(true);
        try {
            await api.request(`/tasks/${id}/submit`, {
                method: 'POST',
                body: JSON.stringify({
                    actualValue: submitData.actualValue ? Number(submitData.actualValue) : undefined,
                    report: submitData.report,
                    selfScore: submitData.selfScore ? Number(submitData.selfScore) : undefined,
                    evidenceUrls: submitData.evidenceUrls,
                }),
            });
            showToast('success', 'Đã nộp báo cáo thành công');
            setShowSubmitModal(false);
            fetchTask();
        } catch (error: any) {
            showToast('error', error.message || 'Lỗi khi nộp báo cáo');
        } finally {
            setSubmitting(false);
        }
    };

    const formatDate = (dateStr: string) => new Date(dateStr).toLocaleDateString('vi-VN');

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-400 border-t-transparent"></div>
            </div>
        );
    }

    if (!task) {
        return (
            <div className="p-6 text-center text-slate-400">
                Không tìm thấy công việc
            </div>
        );
    }

    const isOverdue = new Date(task.deadline) < new Date() && !['COMPLETED', 'REVIEWED'].includes(task.status);

    return (
        <div className="p-6 max-w-5xl mx-auto space-y-6">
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
            <div className="flex items-start justify-between">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <button onClick={() => router.back()} className="text-slate-400 hover:text-white">
                            ←
                        </button>
                        <span className="text-slate-500 text-sm">{task.code}</span>
                        <span
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: task.category.color }}
                        ></span>
                        <span className="text-slate-400 text-sm">{task.category.name}</span>
                    </div>
                    <h1 className="text-2xl font-bold text-white">{task.title}</h1>
                    {task.description && (
                        <p className="text-slate-400 mt-2">{task.description}</p>
                    )}
                </div>
                <span
                    className={`px-4 py-2 rounded-lg text-white font-medium ${STATUS_LABELS[task.status]?.color || 'bg-gray-500'}`}
                >
                    {STATUS_LABELS[task.status]?.label || task.status}
                </span>
            </div>

            {/* Info Cards */}
            <div className="grid grid-cols-4 gap-4">
                <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
                    <p className="text-slate-400 text-sm">Trọng số KPI</p>
                    <p className="text-3xl font-bold text-amber-400">{task.weight}%</p>
                </div>
                <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
                    <p className="text-slate-400 text-sm">Mục tiêu</p>
                    <p className="text-2xl font-bold text-white">
                        {task.targetValue || '-'} <span className="text-sm text-slate-400">{task.targetUnit}</span>
                    </p>
                </div>
                <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
                    <p className="text-slate-400 text-sm">Ngày bắt đầu</p>
                    <p className="text-xl font-medium text-white">{formatDate(task.startDate)}</p>
                </div>
                <div className={`rounded-xl border p-4 ${isOverdue ? 'bg-red-500/10 border-red-500/30' : 'bg-slate-800 border-slate-700'}`}>
                    <p className={`text-sm ${isOverdue ? 'text-red-400' : 'text-slate-400'}`}>Hạn hoàn thành</p>
                    <p className={`text-xl font-medium ${isOverdue ? 'text-red-400' : 'text-white'}`}>
                        {formatDate(task.deadline)}
                    </p>
                </div>
            </div>

            {/* Main Content */}
            <div className="grid grid-cols-3 gap-6">
                {/* Left: Details */}
                <div className="col-span-2 space-y-6">
                    {/* Target Description */}
                    {task.targetDesc && (
                        <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
                            <h3 className="text-white font-medium mb-2">Mô tả mục tiêu</h3>
                            <p className="text-slate-400">{task.targetDesc}</p>
                        </div>
                    )}

                    {/* Submissions History */}
                    <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
                        <div className="p-4 border-b border-slate-700">
                            <h3 className="text-white font-medium">Lịch sử nộp báo cáo</h3>
                        </div>
                        {task.submissions.length === 0 ? (
                            <div className="p-8 text-center text-slate-400">
                                Chưa có báo cáo nào
                            </div>
                        ) : (
                            <div className="divide-y divide-slate-700">
                                {task.submissions.map((sub: any) => (
                                    <div key={sub.id} className="p-4">
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="text-white font-medium">
                                                {sub.submittedBy?.fullName || 'Unknown'}
                                            </span>
                                            <span className="text-slate-500 text-sm">
                                                {formatDate(sub.submittedAt)}
                                            </span>
                                        </div>
                                        {sub.report && (
                                            <p className="text-slate-400 text-sm mb-2">{sub.report}</p>
                                        )}
                                        <div className="flex items-center gap-4 text-sm">
                                            {sub.actualValue && (
                                                <span className="text-blue-400">
                                                    Thực đạt: {sub.actualValue} {task.targetUnit}
                                                </span>
                                            )}
                                            {sub.reviewResult && (
                                                <span className={`px-2 py-0.5 rounded ${sub.reviewResult === 'APPROVED' ? 'bg-green-500/20 text-green-400' :
                                                        sub.reviewResult === 'PARTIAL' ? 'bg-amber-500/20 text-amber-400' :
                                                            'bg-red-500/20 text-red-400'
                                                    }`}>
                                                    {sub.reviewResult === 'APPROVED' ? 'Hoàn thành' :
                                                        sub.reviewResult === 'PARTIAL' ? 'Một phần' : 'Chưa đạt'}
                                                </span>
                                            )}
                                            {sub.kpiScore && (
                                                <span className="text-amber-400 font-medium">
                                                    Điểm: {Number(sub.kpiScore).toFixed(1)}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* SubTasks */}
                    {task.subTasks.length > 0 && (
                        <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
                            <div className="p-4 border-b border-slate-700 flex items-center justify-between">
                                <h3 className="text-white font-medium">Việc con ({task.subTasks.length})</h3>
                            </div>
                            <div className="divide-y divide-slate-700">
                                {task.subTasks.map((sub: any) => (
                                    <Link
                                        key={sub.id}
                                        href={`/dashboard/kpi/tasks/${sub.id}`}
                                        className="flex items-center justify-between p-3 hover:bg-slate-700/30"
                                    >
                                        <span className="text-white">{sub.title}</span>
                                        <div className="flex items-center gap-2">
                                            <span className="text-amber-400">{sub.weight}%</span>
                                            <span className={`px-2 py-0.5 text-xs rounded ${STATUS_LABELS[sub.status]?.color || 'bg-gray-500'} text-white`}>
                                                {STATUS_LABELS[sub.status]?.label || sub.status}
                                            </span>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Right: Sidebar */}
                <div className="space-y-4">
                    {/* Actions */}
                    <div className="bg-slate-800 rounded-xl border border-slate-700 p-4 space-y-3">
                        <h3 className="text-white font-medium mb-3">Thao tác</h3>

                        {task.status === 'ASSIGNED' && (
                            <button
                                onClick={handleAccept}
                                className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg"
                            >
                                Nhận việc
                            </button>
                        )}
                        {task.status === 'ACCEPTED' && (
                            <button
                                onClick={handleStart}
                                className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg"
                            >
                                Bắt đầu thực hiện
                            </button>
                        )}
                        {task.status === 'IN_PROGRESS' && (
                            <button
                                onClick={() => setShowSubmitModal(true)}
                                className="w-full py-2 bg-green-600 hover:bg-green-500 text-white rounded-lg"
                            >
                                Nộp báo cáo
                            </button>
                        )}
                    </div>

                    {/* People */}
                    <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
                        <h3 className="text-white font-medium mb-3">Phân công</h3>
                        <div className="space-y-3">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 flex items-center justify-center text-white font-medium">
                                    {task.leader.fullName.charAt(0)}
                                </div>
                                <div className="flex-1">
                                    <p className="text-white font-medium">{task.leader.fullName}</p>
                                    <p className="text-slate-500 text-xs">Chủ trì</p>
                                </div>
                            </div>
                            {task.collaborators.map((collab) => (
                                <div key={collab.id} className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-slate-300 font-medium">
                                        {collab.user.fullName.charAt(0)}
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-slate-300">{collab.user.fullName}</p>
                                        <p className="text-slate-500 text-xs">Phối hợp ({collab.weight}%)</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Assigned By */}
                    <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
                        <p className="text-slate-400 text-sm mb-1">Người giao việc</p>
                        <p className="text-white font-medium">{task.assignedBy.fullName}</p>
                    </div>
                </div>
            </div>

            {/* Submit Modal */}
            {showSubmitModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-slate-800 rounded-xl max-w-lg w-full p-6 border border-slate-700 shadow-2xl">
                        <h3 className="text-xl font-bold text-white mb-4">Nộp báo cáo công việc</h3>
                        <div className="space-y-4">
                            {task.targetValue && (
                                <div>
                                    <label className="block text-slate-400 text-sm mb-1">
                                        Giá trị thực đạt ({task.targetUnit})
                                    </label>
                                    <input
                                        type="number"
                                        value={submitData.actualValue}
                                        onChange={(e) => setSubmitData({ ...submitData, actualValue: e.target.value })}
                                        className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white"
                                        placeholder={`Mục tiêu: ${task.targetValue}`}
                                    />
                                </div>
                            )}
                            <div>
                                <label className="block text-slate-400 text-sm mb-1">Báo cáo kết quả</label>
                                <textarea
                                    value={submitData.report}
                                    onChange={(e) => setSubmitData({ ...submitData, report: e.target.value })}
                                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white resize-none"
                                    rows={4}
                                    placeholder="Mô tả công việc đã thực hiện, kết quả đạt được..."
                                ></textarea>
                            </div>
                            <div>
                                <label className="block text-slate-400 text-sm mb-1">Tự đánh giá (%)</label>
                                <input
                                    type="number"
                                    min="0"
                                    max="100"
                                    value={submitData.selfScore}
                                    onChange={(e) => setSubmitData({ ...submitData, selfScore: e.target.value })}
                                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white"
                                    placeholder="VD: 85"
                                />
                            </div>
                            <div>
                                <label className="block text-slate-400 text-sm mb-1">Tệp đính kèm (URLs)</label>
                                <input
                                    type="text"
                                    placeholder="Nhập URL, phân cách bằng dấu phẩy"
                                    onBlur={(e) => {
                                        const urls = e.target.value.split(',').map(u => u.trim()).filter(Boolean);
                                        setSubmitData({ ...submitData, evidenceUrls: urls });
                                    }}
                                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white"
                                />
                                <p className="text-slate-500 text-xs mt-1">
                                    VD: https://drive.google.com/file/..., https://...
                                </p>
                            </div>
                        </div>
                        <div className="flex justify-end gap-3 mt-6">
                            <button
                                onClick={() => setShowSubmitModal(false)}
                                className="px-4 py-2 text-slate-400 hover:text-white"
                            >
                                Hủy
                            </button>
                            <button
                                onClick={handleSubmitReport}
                                disabled={submitting}
                                className="px-6 py-2 bg-green-600 hover:bg-green-500 text-white rounded-lg disabled:opacity-50"
                            >
                                {submitting ? 'Đang nộp...' : 'Nộp báo cáo'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
