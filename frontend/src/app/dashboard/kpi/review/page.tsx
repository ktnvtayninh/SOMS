'use client';

import { useEffect, useState, useCallback } from 'react';
import api from '@/lib/api';

interface PendingSubmission {
    id: string;
    taskId: string;
    submittedAt: string;
    actualValue: number | null;
    report: string | null;
    evidenceUrls: string[];
    selfScore: number | null;
    task: {
        id: string;
        code: string;
        title: string;
        weight: number;
        category: { name: string; color: string };
        leader: { id: string; fullName: string; avatarUrl: string | null };
    };
    submittedBy: { id: string; fullName: string };
}

interface ReviewStats {
    pendingAcceptance: number;
    pendingReview: number;
    avgScore: number;
    targetKpi: number;
}

interface Toast {
    id: number;
    type: 'success' | 'error';
    message: string;
}

export default function ReviewCenterPage() {
    const [submissions, setSubmissions] = useState<PendingSubmission[]>([]);
    const [stats, setStats] = useState<ReviewStats>({ pendingAcceptance: 12, pendingReview: 28, avgScore: 84.5, targetKpi: 90 });
    const [loading, setLoading] = useState(true);
    const [selectedSubmission, setSelectedSubmission] = useState<PendingSubmission | null>(null);
    const [reviewData, setReviewData] = useState({
        completionRate: 85,
        reviewResult: 'APPROVED' as 'APPROVED' | 'PARTIAL' | 'REJECTED',
        leaderComment: '',
    });
    const [submitting, setSubmitting] = useState(false);
    const [toasts, setToasts] = useState<Toast[]>([]);

    const showToast = (type: Toast['type'], message: string) => {
        const id = Date.now();
        setToasts((prev) => [...prev, { id, type, message }]);
        setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000);
    };

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const data = await api.request<PendingSubmission[]>('/tasks/reviews/pending');
            setSubmissions(data || []);
        } catch (error) {
            console.error('Failed to fetch:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleReview = async () => {
        if (!selectedSubmission) return;
        setSubmitting(true);
        try {
            await api.request(`/tasks/submissions/${selectedSubmission.id}/review`, {
                method: 'POST',
                body: JSON.stringify(reviewData),
            });
            showToast('success', 'Đã nghiệm thu thành công');
            setSelectedSubmission(null);
            fetchData();
        } catch (error: any) {
            showToast('error', error.message || 'Lỗi khi nghiệm thu');
        } finally {
            setSubmitting(false);
        }
    };

    const calculateKpiScore = (weight: number, completionRate: number) => {
        return ((weight * completionRate) / 100).toFixed(2);
    };

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6">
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
                    <h1 className="text-2xl font-bold text-white">Nghiệm Thu & Chấm Điểm</h1>
                    <p className="text-slate-400 text-sm mt-1">
                        Kiểm tra kết quả công việc và quản lý trọng số KPI tổ chức
                    </p>
                </div>
                <div className="flex gap-3">
                    <button className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg flex items-center gap-2">
                        📥 Xuất báo cáo
                    </button>
                    <button className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg flex items-center gap-2">
                        ➕ Tạo chấm điểm mới
                    </button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-4 gap-4">
                <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
                    <p className="text-slate-400 text-sm">CHỜ XÁC NHẬN NHẬN VIỆC</p>
                    <p className="text-3xl font-bold text-white mt-1">{stats.pendingAcceptance}</p>
                    <p className="text-green-400 text-xs mt-1">+2% so với tuần trước</p>
                </div>
                <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
                    <p className="text-slate-400 text-sm">ĐANG CHỜ DUYỆT</p>
                    <p className="text-3xl font-bold text-white mt-1">{submissions.length}</p>
                    <p className="text-red-400 text-xs mt-1">-5% so với tuần trước</p>
                </div>
                <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
                    <p className="text-slate-400 text-sm">ĐIỂM TRUNG BÌNH</p>
                    <p className="text-3xl font-bold text-white mt-1">{stats.avgScore}%</p>
                    <p className="text-green-400 text-xs mt-1">+1.2%</p>
                </div>
                <div className="bg-gradient-to-r from-blue-600 to-blue-500 rounded-xl p-4">
                    <p className="text-blue-100 text-sm">MỤC TIÊU KPI</p>
                    <p className="text-4xl font-bold text-white mt-1">{stats.targetKpi}.0%</p>
                    <span className="text-white/70">🚩</span>
                </div>
            </div>

            {/* Main Content */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Pending Reviews List */}
                <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
                    <div className="p-4 border-b border-slate-700 flex items-center gap-4">
                        <button className="px-3 py-1.5 bg-blue-600 text-white rounded text-sm">
                            📋 Công việc chờ duyệt (Quản lý)
                        </button>
                        <button className="px-3 py-1.5 text-slate-400 hover:text-white text-sm">
                            📝 Việc của tôi (Nhân viên)
                        </button>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-slate-900/50 text-slate-400 text-sm">
                                <tr>
                                    <th className="text-left p-4 font-medium">NHÂN VIÊN</th>
                                    <th className="text-left p-4 font-medium">MÔ TẢ CÔNG VIỆC</th>
                                    <th className="text-center p-4 font-medium">TRỌNG SỐ</th>
                                    <th className="text-center p-4 font-medium">TRẠNG THÁI</th>
                                    <th className="text-center p-4 font-medium">THAO TÁC</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-700">
                                {loading ? (
                                    <tr>
                                        <td colSpan={5} className="p-8 text-center text-slate-400">
                                            <div className="flex items-center justify-center gap-2">
                                                <div className="animate-spin rounded-full h-5 w-5 border-2 border-blue-400 border-t-transparent"></div>
                                                Đang tải...
                                            </div>
                                        </td>
                                    </tr>
                                ) : submissions.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="p-8 text-center text-slate-400">
                                            ✅ Không có công việc chờ duyệt
                                        </td>
                                    </tr>
                                ) : (
                                    submissions.map((sub) => (
                                        <tr key={sub.id} className="hover:bg-slate-700/30">
                                            <td className="p-4">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 flex items-center justify-center text-white text-xs">
                                                        {sub.task.leader.fullName.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <p className="text-white text-sm font-medium">
                                                            {sub.task.leader.fullName}
                                                        </p>
                                                        <p className="text-slate-500 text-xs">
                                                            {sub.task.code}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <p className="text-white text-sm">{sub.task.title}</p>
                                                <p className="text-slate-500 text-xs">
                                                    Hạn chốt: {new Date(sub.submittedAt).toLocaleDateString('vi-VN')}
                                                </p>
                                            </td>
                                            <td className="p-4 text-center">
                                                <span className="text-amber-400 font-medium">
                                                    {sub.task.weight}%
                                                </span>
                                            </td>
                                            <td className="p-4 text-center">
                                                <span className="px-2 py-1 bg-orange-500/20 text-orange-400 text-xs rounded">
                                                    Đã nộp báo cáo
                                                </span>
                                            </td>
                                            <td className="p-4 text-center">
                                                <button
                                                    onClick={() => setSelectedSubmission(sub)}
                                                    className="text-blue-400 hover:text-blue-300 text-sm"
                                                >
                                                    Xem chi tiết
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Review Panel */}
                <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-semibold text-white">Đánh giá nghiệm thu</h2>
                        {selectedSubmission && (
                            <span className="text-slate-400 text-sm">
                                MÃ CV: {selectedSubmission.task.code}
                            </span>
                        )}
                    </div>

                    {!selectedSubmission ? (
                        <div className="text-center py-12 text-slate-400">
                            Chọn một công việc từ danh sách bên trái để đánh giá
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {/* Task Info */}
                            <div>
                                <p className="text-slate-400 text-sm">CÔNG VIỆC MỤC TIÊU</p>
                                <p className="text-white font-medium mt-1">{selectedSubmission.task.title}</p>
                                <p className="text-slate-500 text-sm">
                                    Giao cho: {selectedSubmission.task.leader.fullName} (Trọng số: {selectedSubmission.task.weight}%)
                                </p>
                            </div>

                            {/* Completion Rate Slider */}
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <p className="text-slate-400 text-sm">Mức độ hoàn thành (%)</p>
                                    <span className="text-2xl font-bold text-blue-400">
                                        {reviewData.completionRate}%
                                    </span>
                                </div>
                                <input
                                    type="range"
                                    min="0"
                                    max="100"
                                    step="5"
                                    value={reviewData.completionRate}
                                    onChange={(e) =>
                                        setReviewData({ ...reviewData, completionRate: Number(e.target.value) })
                                    }
                                    className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                                />
                                <div className="flex justify-between text-xs text-slate-500 mt-1">
                                    <span>0%</span>
                                    <span>25%</span>
                                    <span>50%</span>
                                    <span>75%</span>
                                    <span>100%</span>
                                </div>
                            </div>

                            {/* KPI Score Preview */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-slate-900 rounded-lg p-4">
                                    <p className="text-slate-400 text-sm">TRỌNG SỐ</p>
                                    <p className="text-2xl font-bold text-white">
                                        {selectedSubmission.task.weight}
                                    </p>
                                </div>
                                <div className="bg-blue-600 rounded-lg p-4">
                                    <p className="text-blue-100 text-sm">ĐIỂM KPI TỰ ĐỘNG</p>
                                    <p className="text-2xl font-bold text-white">
                                        {calculateKpiScore(selectedSubmission.task.weight, reviewData.completionRate)}
                                    </p>
                                </div>
                            </div>

                            {/* Result Selection */}
                            <div>
                                <p className="text-slate-400 text-sm mb-2">Kết luận của lãnh đạo</p>
                                <div className="space-y-2">
                                    <label className="flex items-center gap-3 p-3 bg-slate-900 rounded-lg cursor-pointer hover:bg-slate-700/50">
                                        <input
                                            type="radio"
                                            name="result"
                                            checked={reviewData.reviewResult === 'APPROVED'}
                                            onChange={() => setReviewData({ ...reviewData, reviewResult: 'APPROVED' })}
                                            className="accent-green-500"
                                        />
                                        <span className="text-white">Hoàn thành</span>
                                        <span className="ml-auto text-green-400">✓</span>
                                    </label>
                                    <label className="flex items-center gap-3 p-3 bg-slate-900 rounded-lg cursor-pointer hover:bg-slate-700/50">
                                        <input
                                            type="radio"
                                            name="result"
                                            checked={reviewData.reviewResult === 'PARTIAL'}
                                            onChange={() => setReviewData({ ...reviewData, reviewResult: 'PARTIAL' })}
                                            className="accent-amber-500"
                                        />
                                        <span className="text-white">Hoàn thành một phần</span>
                                        <span className="ml-auto text-amber-400">⚠</span>
                                    </label>
                                    <label className="flex items-center gap-3 p-3 bg-slate-900 rounded-lg cursor-pointer hover:bg-slate-700/50">
                                        <input
                                            type="radio"
                                            name="result"
                                            checked={reviewData.reviewResult === 'REJECTED'}
                                            onChange={() => setReviewData({ ...reviewData, reviewResult: 'REJECTED' })}
                                            className="accent-red-500"
                                        />
                                        <span className="text-white">Chưa hoàn thành</span>
                                        <span className="ml-auto text-red-400">✕</span>
                                    </label>
                                </div>
                            </div>

                            {/* Comment */}
                            <div>
                                <p className="text-slate-400 text-sm mb-2">Ý kiến lãnh đạo</p>
                                <textarea
                                    value={reviewData.leaderComment}
                                    onChange={(e) =>
                                        setReviewData({ ...reviewData, leaderComment: e.target.value })
                                    }
                                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white resize-none focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    rows={3}
                                    placeholder="Nhận xét về chất lượng và tiến độ công việc..."
                                ></textarea>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-3">
                                <button
                                    onClick={handleReview}
                                    disabled={submitting}
                                    className="flex-1 py-3 bg-green-600 hover:bg-green-500 text-white rounded-lg font-medium disabled:opacity-50"
                                >
                                    {submitting ? 'Đang xử lý...' : 'Xác nhận hoàn thành'}
                                </button>
                                <button
                                    onClick={() => setSelectedSubmission(null)}
                                    className="px-6 py-3 border border-red-500 text-red-400 rounded-lg hover:bg-red-500/10"
                                >
                                    Từ chối/Yêu cầu làm lại
                                </button>
                            </div>

                            {/* Note */}
                            <p className="text-slate-500 text-xs text-center">
                                Điểm KPI tự động được tính bằng (Trọng số × Mức độ hoàn thành %).
                                Chỉ số này sẽ ảnh hưởng trực tiếp đến thưởng KPI quý.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
