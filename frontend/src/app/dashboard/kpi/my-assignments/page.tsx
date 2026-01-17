'use client';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import Link from 'next/link';

interface StatusInfo {
    label: string;
    color: string;
}

const STATUS_MAP: Record<string, StatusInfo> = {
    PENDING_ACCEPTANCE: { label: 'Chờ chấp nhận', color: 'bg-yellow-500/20 text-yellow-400' },
    ACCEPTED: { label: 'Đã chấp nhận', color: 'bg-blue-500/20 text-blue-400' },
    REJECTED: { label: 'Đã từ chối', color: 'bg-red-500/20 text-red-400' },
    IN_PROGRESS: { label: 'Đang thực hiện', color: 'bg-purple-500/20 text-purple-400' },
    SELF_EVALUATED: { label: 'Đã tự đánh giá', color: 'bg-orange-500/20 text-orange-400' },
    REVIEWED: { label: 'Đã review', color: 'bg-green-500/20 text-green-400' },
    CLOSED: { label: 'Đã đóng', color: 'bg-slate-500/20 text-slate-400' },
};

export default function MyAssignmentsPage() {
    const [assignments, setAssignments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchMyAssignments = async () => {
            setLoading(true);
            try {
                const data = await api.getMyAssignments();
                setAssignments(data || []);
            } catch (error) {
                console.error('Failed to fetch assignments:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchMyAssignments();
    }, []);

    // Group by status
    const pendingAssignments = assignments.filter(a => a.status === 'PENDING_ACCEPTANCE');
    const activeAssignments = assignments.filter(a => ['ACCEPTED', 'IN_PROGRESS'].includes(a.status));
    const completedAssignments = assignments.filter(a => ['SELF_EVALUATED', 'REVIEWED', 'CLOSED'].includes(a.status));

    if (loading) {
        return <div className="p-8 text-center text-slate-400">Đang tải...</div>;
    }

    return (
        <div className="p-6 max-w-5xl mx-auto">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-white">KPI của tôi</h1>
                <p className="text-slate-400 text-sm mt-1">Danh sách các KPI được giao cho bạn</p>
            </div>

            {/* Pending Section */}
            {pendingAssignments.length > 0 && (
                <div className="mb-8">
                    <h2 className="text-lg font-semibold text-yellow-400 mb-4 flex items-center gap-2">
                        ⏳ Chờ chấp nhận ({pendingAssignments.length})
                    </h2>
                    <div className="grid gap-4">
                        {pendingAssignments.map(assignment => (
                            <AssignmentCard key={assignment.id} assignment={assignment} />
                        ))}
                    </div>
                </div>
            )}

            {/* Active Section */}
            {activeAssignments.length > 0 && (
                <div className="mb-8">
                    <h2 className="text-lg font-semibold text-purple-400 mb-4 flex items-center gap-2">
                        🚀 Đang thực hiện ({activeAssignments.length})
                    </h2>
                    <div className="grid gap-4">
                        {activeAssignments.map(assignment => (
                            <AssignmentCard key={assignment.id} assignment={assignment} />
                        ))}
                    </div>
                </div>
            )}

            {/* Completed Section */}
            {completedAssignments.length > 0 && (
                <div className="mb-8">
                    <h2 className="text-lg font-semibold text-green-400 mb-4 flex items-center gap-2">
                        ✅ Đã hoàn thành ({completedAssignments.length})
                    </h2>
                    <div className="grid gap-4">
                        {completedAssignments.map(assignment => (
                            <AssignmentCard key={assignment.id} assignment={assignment} />
                        ))}
                    </div>
                </div>
            )}

            {assignments.length === 0 && (
                <div className="bg-slate-800 rounded-xl p-8 text-center border border-slate-700">
                    <p className="text-slate-400">Bạn chưa được giao KPI nào. Vui lòng liên hệ quản lý.</p>
                </div>
            )}
        </div>
    );
}

// Assignment Card Component
function AssignmentCard({ assignment }: { assignment: any }) {
    const statusInfo = STATUS_MAP[assignment.status];
    const totalProgress = assignment.targets?.reduce((sum: number, t: any) => {
        if (t.actualValue && t.targetValue) {
            return sum + (Number(t.actualValue) / Number(t.targetValue)) * Number(t.weight);
        }
        return sum;
    }, 0) || 0;

    return (
        <Link
            href={`/dashboard/kpi/assignments/${assignment.id}`}
            className="block bg-slate-800 rounded-xl border border-slate-700 p-5 hover:border-slate-600 transition-all hover:shadow-lg"
        >
            <div className="flex justify-between items-start mb-4">
                <div>
                    <h3 className="text-white font-semibold text-lg">{assignment.cycle?.name}</h3>
                    <p className="text-slate-400 text-sm">
                        {new Date(assignment.cycle?.startDate).toLocaleDateString('vi-VN')} - {new Date(assignment.cycle?.endDate).toLocaleDateString('vi-VN')}
                    </p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusInfo?.color}`}>
                    {statusInfo?.label}
                </span>
            </div>

            {/* Targets Preview */}
            <div className="space-y-2 mb-4">
                {assignment.targets?.slice(0, 3).map((target: any, i: number) => {
                    const progress = target.actualValue && target.targetValue
                        ? Math.min(100, (Number(target.actualValue) / Number(target.targetValue)) * 100)
                        : 0;
                    return (
                        <div key={i} className="flex items-center gap-3">
                            <span className="text-slate-400 text-sm w-32 truncate">{target.name}</span>
                            <div className="flex-1 h-2 bg-slate-700 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-blue-500 to-purple-500"
                                    style={{ width: `${progress}%` }}
                                />
                            </div>
                            <span className="text-slate-400 text-xs w-12 text-right">{Math.round(progress)}%</span>
                        </div>
                    );
                })}
            </div>

            {/* Overall Progress */}
            <div className="flex justify-between items-center pt-3 border-t border-slate-700">
                <span className="text-slate-500 text-sm">Tiến độ tổng</span>
                <div className="flex items-center gap-2">
                    <div className="w-24 h-2 bg-slate-700 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-gradient-to-r from-green-500 to-emerald-500"
                            style={{ width: `${Math.min(100, totalProgress)}%` }}
                        />
                    </div>
                    <span className="text-white font-medium">{Math.round(totalProgress)}%</span>
                </div>
            </div>

            {assignment.overallScore !== null && assignment.status === 'REVIEWED' && (
                <div className="mt-3 pt-3 border-t border-slate-700 flex justify-between items-center">
                    <span className="text-slate-500 text-sm">Điểm đánh giá</span>
                    <span className="text-2xl font-bold text-green-400">{Number(assignment.overallScore).toFixed(1)}</span>
                </div>
            )}
        </Link>
    );
}
