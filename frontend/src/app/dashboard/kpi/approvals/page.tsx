'use client';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api';

export default function KpiApprovalPage() {
    const [pendingItems, setPendingItems] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState<string | null>(null);

    const fetchPending = async () => {
        try {
            setLoading(true);
            const res = await api.request<any[]>('/kpi/pending-explanations');
            setPendingItems(res || []);
        } catch (err) {
            console.error('Error fetching pending explanations:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPending();
    }, []);

    const handleApprove = async (id: string, approved: boolean) => {
        if (!confirm(approved ? 'Duyệt mở khóa cho nhân viên này?' : 'Từ chối giải trình này?')) return;

        try {
            setProcessingId(id);
            await api.request(`/kpi/approve/${id}`, {
                method: 'PUT',
                body: JSON.stringify({ approved }),
            });
            // Remove from list
            setPendingItems(prev => prev.filter(item => item.id !== id));
            alert(approved ? 'Đã duyệt thành công!' : 'Đã từ chối.');
        } catch (err) {
            alert('Có lỗi xảy ra.');
        } finally {
            setProcessingId(null);
        }
    };

    if (loading) return <div className="p-8 text-center text-slate-400">Đang tải dữ liệu...</div>;

    return (
        <div className="p-8 max-w-6xl mx-auto">
            <h1 className="text-2xl font-bold text-white mb-6">Phê duyệt Giải trình KPI</h1>

            {pendingItems.length === 0 ? (
                <div className="bg-slate-800 rounded-xl p-8 text-center border border-slate-700">
                    <p className="text-slate-400">Không có yêu cầu giải trình nào đang chờ duyệt.</p>
                </div>
            ) : (
                <div className="grid gap-4">
                    {pendingItems.map((item) => (
                        <div key={item.id} className="bg-slate-800 rounded-xl border border-slate-700 p-6 flex flex-col md:flex-row gap-6">
                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                    <span className="font-bold text-white text-lg">{item.user?.fullName}</span>
                                    <span className="px-2 py-0.5 bg-slate-700 text-slate-300 text-xs rounded">
                                        {item.user?.employeeCode}
                                    </span>
                                    <span className="text-slate-500 text-sm">
                                        {item.user?.organization?.name}
                                    </span>
                                </div>
                                <div className="text-sm text-slate-400 mb-4">
                                    Tháng {item.month}/{item.year} • Bị khóa lúc: {new Date(item.lockedAt).toLocaleString('vi-VN')}
                                </div>
                                <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700/50">
                                    <p className="text-sm text-slate-500 mb-1">Nội dung giải trình:</p>
                                    <p className="text-white italic">"{item.explanation}"</p>
                                </div>
                            </div>

                            <div className="flex flex-col justify-center gap-3 min-w-[150px]">
                                <button
                                    onClick={() => handleApprove(item.id, true)}
                                    disabled={processingId === item.id}
                                    className="px-4 py-2 bg-green-600 hover:bg-green-500 text-white rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                                >
                                    <span>✅</span> Duyệt & Mở khóa
                                </button>
                                <button
                                    onClick={() => handleApprove(item.id, false)}
                                    disabled={processingId === item.id}
                                    className="px-4 py-2 bg-red-600/20 hover:bg-red-600/30 text-red-500 border border-red-600/50 rounded-lg font-medium transition-colors disabled:opacity-50"
                                >
                                    Từ chối
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
