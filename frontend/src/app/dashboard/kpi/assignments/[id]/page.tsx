'use client';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { useParams, useRouter } from 'next/navigation';

interface StatusInfo {
    label: string;
    color: string;
    canAccept?: boolean;
    canStart?: boolean;
    canEvaluate?: boolean;
    canReview?: boolean;
}

const STATUS_MAP: Record<string, StatusInfo> = {
    PENDING_ACCEPTANCE: { label: 'Chờ chấp nhận', color: 'bg-yellow-500/20 text-yellow-400', canAccept: true },
    ACCEPTED: { label: 'Đã chấp nhận', color: 'bg-blue-500/20 text-blue-400', canStart: true },
    REJECTED: { label: 'Đã từ chối', color: 'bg-red-500/20 text-red-400' },
    IN_PROGRESS: { label: 'Đang thực hiện', color: 'bg-purple-500/20 text-purple-400', canEvaluate: true },
    SELF_EVALUATED: { label: 'Đã tự đánh giá', color: 'bg-orange-500/20 text-orange-400', canReview: true },
    REVIEWED: { label: 'Đã review', color: 'bg-green-500/20 text-green-400' },
    CLOSED: { label: 'Đã đóng', color: 'bg-slate-500/20 text-slate-400' },
};

export default function AssignmentDetailPage() {
    const params = useParams();
    const router = useRouter();
    const assignmentId = params.id as string;

    const [assignment, setAssignment] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState<any>(null);

    const fetchAssignment = async () => {
        setLoading(true);
        try {
            const data = await api.getAssignmentById(assignmentId);
            setAssignment(data);
        } catch (error) {
            console.error('Failed to fetch assignment:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchUser = async () => {
        try {
            const profile = await api.getProfile();
            setUser(profile);
        } catch (error) {
            console.error('Failed to fetch user');
        }
    };

    useEffect(() => {
        fetchAssignment();
        fetchUser();
    }, [assignmentId]);

    const handleAccept = async () => {
        try {
            await api.acceptAssignment(assignmentId);
            fetchAssignment();
        } catch (error: any) {
            alert(error.message || 'Lỗi');
        }
    };

    const handleReject = async () => {
        const reason = prompt('Nhập lý do từ chối:');
        if (!reason) return;
        try {
            await api.rejectAssignment(assignmentId, reason);
            fetchAssignment();
        } catch (error: any) {
            alert(error.message || 'Lỗi');
        }
    };

    const handleStart = async () => {
        try {
            await api.startAssignmentProgress(assignmentId);
            fetchAssignment();
        } catch (error: any) {
            alert(error.message || 'Lỗi');
        }
    };

    const handleUpdateProgress = async (targetId: string) => {
        const value = prompt('Nhập giá trị thực đạt:');
        if (!value) return;
        try {
            await api.updateTargetProgress(targetId, Number(value));
            fetchAssignment();
        } catch (error: any) {
            alert(error.message || 'Lỗi');
        }
    };

    const handleSelfEvaluate = async () => {
        const note = prompt('Ghi chú tự đánh giá:') || '';
        const targetScores = assignment.targets.map((t: any) => ({
            targetId: t.id,
            score: Number(prompt(`Điểm cho "${t.name}" (0-100):`) || 0),
            note: ''
        }));
        try {
            await api.selfEvaluate(assignmentId, { note, targetScores });
            fetchAssignment();
        } catch (error: any) {
            alert(error.message || 'Lỗi');
        }
    };

    const handleReview = async () => {
        const note = prompt('Ghi chú review:') || '';
        const targetScores = assignment.targets.map((t: any) => ({
            targetId: t.id,
            score: Number(prompt(`Điểm cho "${t.name}" (0-100):`, t.score?.toString() || '0') || 0),
            note: ''
        }));
        try {
            await api.reviewAssignment(assignmentId, { note, targetScores });
            fetchAssignment();
        } catch (error: any) {
            alert(error.message || 'Lỗi');
        }
    };

    if (loading) return <div className="p-8 text-center text-slate-400">Đang tải...</div>;
    if (!assignment) return <div className="p-8 text-center text-red-400">Không tìm thấy KPI</div>;

    const isOwner = user?.id === assignment.user?.id;
    const isManager = ['ADMIN', 'LANH_DAO_TTVH', 'TRUONG_BCVH', 'PHO_BCVH'].includes(user?.role);
    const statusInfo = STATUS_MAP[assignment.status as keyof typeof STATUS_MAP];

    return (
        <div className="p-6 max-w-5xl mx-auto">
            <a href={`/dashboard/kpi/cycles/${assignment.cycle?.id}`} className="text-blue-400 hover:text-blue-300 text-sm mb-4 inline-block">
                ← Quay lại chu kỳ
            </a>

            {/* Header */}
            <div className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-2xl font-bold text-white">{assignment.user?.fullName}</h1>
                        <p className="text-slate-400 text-sm">{assignment.user?.employeeCode} • {assignment.cycle?.name}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusInfo?.color}`}>
                        {statusInfo?.label}
                    </span>
                </div>

                {/* Actions based on status */}
                <div className="flex gap-3 mt-4 pt-4 border-t border-slate-700">
                    {isOwner && statusInfo?.canAccept && (
                        <>
                            <button onClick={handleAccept} className="px-4 py-2 bg-green-600 hover:bg-green-500 text-white rounded-lg">
                                ✅ Chấp nhận KPI
                            </button>
                            <button onClick={handleReject} className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg">
                                ❌ Từ chối
                            </button>
                        </>
                    )}
                    {isOwner && statusInfo?.canStart && (
                        <button onClick={handleStart} className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg">
                            🚀 Bắt đầu thực hiện
                        </button>
                    )}
                    {isOwner && statusInfo?.canEvaluate && (
                        <button onClick={handleSelfEvaluate} className="px-4 py-2 bg-orange-600 hover:bg-orange-500 text-white rounded-lg">
                            📝 Tự đánh giá
                        </button>
                    )}
                    {isManager && statusInfo?.canReview && (
                        <button onClick={handleReview} className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg">
                            📋 Review & Chấm điểm
                        </button>
                    )}
                </div>

                {assignment.overallScore !== null && (
                    <div className="mt-4 pt-4 border-t border-slate-700">
                        <p className="text-slate-400 text-sm">Điểm tổng hợp</p>
                        <p className="text-4xl font-bold text-white">{Number(assignment.overallScore).toFixed(1)}<span className="text-lg text-slate-500">/100</span></p>
                    </div>
                )}
            </div>

            {/* Targets */}
            <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
                <div className="p-4 border-b border-slate-700">
                    <h2 className="text-lg font-semibold text-white">Các mục tiêu KPI</h2>
                </div>
                <div className="divide-y divide-slate-700">
                    {assignment.targets?.map((target: any) => {
                        const progress = target.actualValue && target.targetValue
                            ? Math.min(100, (Number(target.actualValue) / Number(target.targetValue)) * 100)
                            : 0;

                        return (
                            <div key={target.id} className="p-4">
                                <div className="flex justify-between items-start mb-2">
                                    <div>
                                        <h3 className="text-white font-medium">{target.name}</h3>
                                        <p className="text-slate-500 text-sm">Tỷ trọng: {target.weight}%</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-white font-semibold">
                                            {target.actualValue ? Number(target.actualValue).toLocaleString() : '-'} / {Number(target.targetValue).toLocaleString()} {target.unit}
                                        </p>
                                        {target.score !== null && (
                                            <p className="text-green-400 text-sm">Điểm: {target.score}</p>
                                        )}
                                    </div>
                                </div>
                                {/* Progress bar */}
                                <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all"
                                        style={{ width: `${progress}%` }}
                                    />
                                </div>
                                {isOwner && assignment.status === 'IN_PROGRESS' && (
                                    <button
                                        onClick={() => handleUpdateProgress(target.id)}
                                        className="mt-2 text-blue-400 hover:text-blue-300 text-sm"
                                    >
                                        📊 Cập nhật tiến độ
                                    </button>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Notes */}
            {(assignment.selfEvaluationNote || assignment.reviewNote) && (
                <div className="mt-6 grid md:grid-cols-2 gap-4">
                    {assignment.selfEvaluationNote && (
                        <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
                            <p className="text-slate-400 text-sm mb-1">Ghi chú tự đánh giá</p>
                            <p className="text-white">{assignment.selfEvaluationNote}</p>
                        </div>
                    )}
                    {assignment.reviewNote && (
                        <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
                            <p className="text-slate-400 text-sm mb-1">Ghi chú review</p>
                            <p className="text-white">{assignment.reviewNote}</p>
                        </div>
                    )}
                </div>
            )}

            {assignment.rejectionReason && (
                <div className="mt-4 bg-red-500/10 border border-red-500/30 rounded-xl p-4">
                    <p className="text-red-400 text-sm mb-1">Lý do từ chối</p>
                    <p className="text-white">{assignment.rejectionReason}</p>
                </div>
            )}
        </div>
    );
}
