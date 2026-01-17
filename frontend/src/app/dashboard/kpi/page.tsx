'use client';
import { useState, useEffect, useCallback } from 'react';
import { api } from '@/lib/api';
import LockOverlay from '@/components/LockOverlay';
import KpiAssignModal from './components/KpiAssignModal';

// --- Shipper View Component ---
function ShipperKpiView({ user }: { user: any }) {
    const [loading, setLoading] = useState(true);
    const [status, setStatus] = useState<any>(null);
    const [kpiData, setKpiData] = useState<any>(null);
    const [showExplainModal, setShowExplainModal] = useState(false);
    const [explanation, setExplanation] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const fetchKpiStatus = async () => {
        try {
            setLoading(true);
            const res = await api.request<any>('/kpi/my-status');
            setStatus(res.status);
            setKpiData(res.kpi);
        } catch (err) {
            console.error('Failed to fetch KPI status', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchKpiStatus();
    }, []);

    const handleConfirm = async () => {
        if (!kpiData?.id) return;
        try {
            setSubmitting(true);
            await api.request('/kpi/confirm', {
                method: 'POST',
                body: JSON.stringify({ kpiId: kpiData.id }),
            });
            await fetchKpiStatus();
        } catch (err) {
            alert('Lỗi khi xác nhận KPI');
        } finally {
            setSubmitting(false);
        }
    };

    const handleExplain = async () => {
        if (!explanation.trim() || !kpiData?.id) return;
        try {
            setSubmitting(true);
            await api.request('/kpi/explain', {
                method: 'POST',
                body: JSON.stringify({ kpiId: kpiData.id, content: explanation }),
            });
            setShowExplainModal(false);
            await fetchKpiStatus();
            alert('Đã gửi giải trình. Vui lòng chờ phê duyệt.');
        } catch (err) {
            alert('Lỗi khi gửi giải trình');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div className="text-center text-slate-400 py-8">Đang tải dữ liệu KPI...</div>;

    return (
        <div className="max-w-5xl mx-auto">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-white">KPI & Sản lượng Tháng</h1>
                <a
                    href="/dashboard/kpi/my-assignments"
                    className="px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white rounded-lg font-medium text-sm flex items-center gap-2"
                >
                    📋 KPI Chu kỳ
                </a>
            </div>

            <LockOverlay
                isLocked={status === 'LOCKED'}
                onExplainClick={() => setShowExplainModal(true)}
            />

            {status === 'NOT_ASSIGNED' ? (
                <div className="bg-slate-800 rounded-xl p-8 text-center border border-slate-700">
                    <p className="text-slate-400 text-lg">Bạn chưa được giao KPI cho tháng này.</p>
                </div>
            ) : (
                <div className="space-y-6">
                    <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
                        <div className="p-6 border-b border-slate-700 flex justify-between items-center">
                            <div>
                                <h2 className="text-lg font-semibold text-white">
                                    Tháng {kpiData?.month}/{kpiData?.year}
                                </h2>
                                <p className={`mt-1 text-sm ${kpiData?.isConfirmed ? 'text-green-400' : 'text-amber-400'}`}>
                                    {kpiData?.isConfirmed ? '✅ Đã xác nhận' : '⚠️ Chờ xác nhận'}
                                </p>
                            </div>

                            {!kpiData?.isConfirmed && status !== 'LOCKED' && (
                                <button
                                    onClick={handleConfirm}
                                    disabled={submitting}
                                    className="px-6 py-2 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white font-bold rounded-lg shadow-lg shadow-green-900/20 transition-all disabled:opacity-50"
                                >
                                    {submitting ? 'Đang xử lý...' : 'Xác nhận ngay'}
                                </button>
                            )}
                        </div>

                        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="bg-slate-900/50 p-6 rounded-xl border border-slate-700/50 relative overflow-hidden group">
                                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                    <svg className="w-24 h-24 text-blue-500" fill="currentColor" viewBox="0 0 24 24"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14z" /></svg>
                                </div>
                                <p className="text-slate-400 mb-2">Chỉ tiêu Sản lượng</p>
                                <p className="text-4xl font-bold text-white">
                                    {kpiData?.targetVolume?.toLocaleString()} <span className="text-lg text-slate-500 font-normal">bưu gửi</span>
                                </p>
                            </div>

                            <div className="bg-slate-900/50 p-6 rounded-xl border border-slate-700/50 relative overflow-hidden group">
                                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                    <svg className="w-24 h-24 text-amber-500" fill="currentColor" viewBox="0 0 24 24"><path d="M11.8 10.9c-2.27-.59-3-1.2-3-2.15 0-1.09 1.01-1.85 2.7-1.85 1.78 0 2.44.85 2.5 2.1h2.21c-.07-1.72-1.12-3.3-3.21-3.81V3h-3v2.16c-1.94.42-3.5 1.68-3.5 3.61 0 2.31 1.91 3.46 4.7 4.13 2.5.6 3 1.48 3 2.41 0 .69-.49 1.79-2.7 1.79-2.06 0-2.87-.92-2.98-2.1h-2.2c.12 2.19 1.76 3.42 3.68 3.83V21h3v-2.15c1.95-.37 3.5-1.5 3.5-3.55 0-2.84-2.43-3.81-4.7-4.4z" /></svg>
                                </div>
                                <p className="text-slate-400 mb-2">Chỉ tiêu Doanh thu</p>
                                <p className="text-4xl font-bold text-white">
                                    {Number(kpiData?.targetRevenue)?.toLocaleString()} <span className="text-lg text-slate-500 font-normal">VNĐ</span>
                                </p>
                            </div>
                        </div>

                        {kpiData?.explanationStatus && kpiData.explanationStatus !== 'NONE' && (
                            <div className="px-6 py-4 bg-slate-700/30 border-t border-slate-700">
                                <h3 className="text-sm font-semibold text-slate-300 mb-2">Trạng thái giải trình:</h3>
                                <div className="flex items-center gap-2">
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${kpiData.explanationStatus === 'APPROVED' ? 'bg-green-500/20 text-green-400' :
                                        kpiData.explanationStatus === 'REJECTED' ? 'bg-red-500/20 text-red-400' :
                                            'bg-yellow-500/20 text-yellow-400'
                                        }`}>
                                        {kpiData.explanationStatus}
                                    </span>
                                    {kpiData.explanation && <span className="text-slate-400 text-sm truncate max-w-md">"{kpiData.explanation}"</span>}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {showExplainModal && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-slate-800 rounded-xl max-w-lg w-full p-6 border border-slate-700 shadow-2xl">
                        <h3 className="text-xl font-bold text-white mb-4">Giải trình chậm xác nhận</h3>
                        <p className="text-slate-400 mb-4 text-sm">
                            Vui lòng cho biết lý do bạn không xác nhận KPI đúng hạn. Admin sẽ xem xét để mở khóa tài khoản.
                        </p>
                        <textarea
                            value={explanation}
                            onChange={(e) => setExplanation(e.target.value)}
                            className="w-full h-32 bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none mb-6"
                            placeholder="Nhập lý do..."
                        />
                        <div className="flex justify-end gap-3">
                            <button
                                onClick={() => setShowExplainModal(false)}
                                className="px-4 py-2 text-slate-400 hover:text-white transition-colors"
                            >
                                Đóng
                            </button>
                            <button
                                onClick={handleExplain}
                                disabled={!explanation.trim() || submitting}
                                className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
                            >
                                {submitting ? 'Đang gửi...' : 'Gửi giải trình'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

// --- Manager View Component ---
function ManagerKpiView({ user }: { user: any }) {
    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const [year, setYear] = useState(new Date().getFullYear());
    const [staffList, setStaffList] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedEmployee, setSelectedEmployee] = useState<any>(null); // For assigning KPI
    const [showAssignModal, setShowAssignModal] = useState(false);

    const fetchOrgKpis = useCallback(async () => {
        setLoading(true);
        try {
            const data = await api.getOrgKpis(month, year);
            setStaffList(data || []);
        } catch (error) {
            console.error(error);
            alert('Không thể tải danh sách KPI');
        } finally {
            setLoading(false);
        }
    }, [month, year]);

    useEffect(() => {
        fetchOrgKpis();
    }, [fetchOrgKpis]);

    const handleAssignClick = (employee: any) => {
        setSelectedEmployee(employee);
        setShowAssignModal(true);
    };

    const handleSaveKpi = async (data: { volume: number; revenue: number }) => {
        if (!selectedEmployee) return;

        await api.assignKpi({
            userId: selectedEmployee.user.id,
            month,
            year,
            volume: data.volume,
            revenue: data.revenue
        });

        await fetchOrgKpis(); // Reload list
        alert(`Đã giao KPI thành công cho ${selectedEmployee.user.fullName}`);
    };

    // Calculate Summary Stats
    const totalAssigned = staffList.filter(s => s.kpi).length;
    const totalConfirmed = staffList.filter(s => s.kpi?.isConfirmed).length;
    const totalLocked = staffList.filter(s => s.kpi?.isLocked).length;

    return (
        <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white">Quản lý KPI Đơn vị</h1>
                    <p className="text-slate-400 text-sm mt-1">Đơn vị: {user.organization?.name}</p>
                </div>

                <div className="flex items-center gap-3">
                    <a
                        href="/dashboard/kpi/cycles"
                        className="px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white rounded-lg font-medium text-sm flex items-center gap-2 transition-all shadow-lg"
                    >
                        📅 Chu kỳ KPI
                    </a>
                    <a
                        href="/dashboard/kpi/approvals"
                        className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium text-sm flex items-center gap-2"
                    >
                        📋 Duyệt giải trình
                    </a>
                </div>
            </div>

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                <div className="flex items-center gap-2 bg-slate-800 p-1 rounded-lg border border-slate-700">
                    <select
                        value={month}
                        onChange={(e) => setMonth(Number(e.target.value))}
                        className="bg-transparent text-white px-3 py-1.5 focus:outline-none"
                    >
                        {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
                            <option key={m} value={m} className="bg-slate-800">Tháng {m}</option>
                        ))}
                    </select>
                    <span className="text-slate-600">/</span>
                    <select
                        value={year}
                        onChange={(e) => setYear(Number(e.target.value))}
                        className="bg-transparent text-white px-3 py-1.5 focus:outline-none"
                    >
                        {[year - 1, year, year + 1].map(y => (
                            <option key={y} value={y} className="bg-slate-800">{y}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
                    <p className="text-slate-400 text-sm">Đã giao chỉ tiêu</p>
                    <p className="text-2xl font-bold text-white">{totalAssigned} / {staffList.length} <span className="text-sm font-normal text-slate-500">nhân viên</span></p>
                </div>
                <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
                    <p className="text-slate-400 text-sm">Đã xác nhận</p>
                    <p className="text-2xl font-bold text-green-400">{totalConfirmed}</p>
                </div>
                <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
                    <p className="text-slate-400 text-sm">Đang bị khóa</p>
                    <p className="text-2xl font-bold text-red-400">{totalLocked}</p>
                </div>
            </div>

            {/* Staff Table */}
            <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-900/50 text-slate-400 text-sm border-b border-slate-700">
                                <th className="p-4 font-medium">Nhân viên</th>
                                <th className="p-4 font-medium text-right">Chỉ tiêu Bưu gửi</th>
                                <th className="p-4 font-medium text-right">Chỉ tiêu Doanh thu</th>
                                <th className="p-4 font-medium text-center">Trạng thái</th>
                                <th className="p-4 font-medium text-right">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-700">
                            {loading ? (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-slate-500">Đang tải dữ liệu...</td>
                                </tr>
                            ) : staffList.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-slate-500">Không có nhân viên nào trong danh sách.</td>
                                </tr>
                            ) : (
                                staffList.map((item) => (
                                    <tr key={item.user.id} className="hover:bg-slate-700/30 transition-colors">
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 rounded-full bg-slate-700 flex items-center justify-center text-sm font-bold text-slate-300">
                                                    {item.user.fullName.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="text-white font-medium">{item.user.fullName}</p>
                                                    <p className="text-slate-500 text-xs">{item.user.employeeCode} • {item.user.role}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4 text-right font-medium text-white">
                                            {item.kpi ? item.kpi.targetVolume.toLocaleString() : '-'}
                                        </td>
                                        <td className="p-4 text-right font-medium text-white">
                                            {item.kpi ? Number(item.kpi.targetRevenue).toLocaleString() : '-'}
                                        </td>
                                        <td className="p-4 text-center">
                                            {!item.kpi ? (
                                                <span className="inline-block px-2 py-1 rounded text-xs bg-slate-700 text-slate-400">Chưa giao</span>
                                            ) : item.kpi.isLocked ? (
                                                <span className="inline-block px-2 py-1 rounded text-xs bg-red-500/20 text-red-400">🔒 Đã khóa</span>
                                            ) : item.kpi.isConfirmed ? (
                                                <span className="inline-block px-2 py-1 rounded text-xs bg-green-500/20 text-green-400">✅ Đã xác nhận</span>
                                            ) : (
                                                <span className="inline-block px-2 py-1 rounded text-xs bg-yellow-500/20 text-yellow-400">⚠️ Chờ xác nhận</span>
                                            )}
                                        </td>
                                        <td className="p-4 text-right">
                                            <button
                                                onClick={() => handleAssignClick(item)}
                                                className="px-3 py-1.5 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 text-sm font-medium rounded transition"
                                            >
                                                {item.kpi ? 'Sửa' : 'Giao KPI'}
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal */}
            <KpiAssignModal
                isOpen={showAssignModal}
                onClose={() => setShowAssignModal(false)}
                onSave={handleSaveKpi}
                employeeName={selectedEmployee?.user?.fullName || ''}
                initialData={selectedEmployee?.kpi ? {
                    volume: selectedEmployee.kpi.targetVolume,
                    revenue: Number(selectedEmployee.kpi.targetRevenue)
                } : undefined}
            />
        </div>
    );
}

// --- Main Page Component ---
export default function KpiPage() {
    const [user, setUser] = useState<any>(null);
    const [initLoading, setInitLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const loadUser = async () => {
            try {
                const profile = await api.getProfile();
                setUser(profile);
            } catch (err: any) {
                console.error('Failed to load user profile:', err);
                // Check if it's an auth error
                if (err.message?.includes('401') || err.message?.includes('Unauthorized')) {
                    // Redirect to login
                    if (typeof window !== 'undefined') {
                        window.location.href = '/login';
                    }
                    return;
                }
                setError('Không thể tải thông tin người dùng. Vui lòng thử lại.');
            } finally {
                setInitLoading(false);
            }
        };
        loadUser();
    }, []);

    if (initLoading) {
        return <div className="min-h-screen flex items-center justify-center text-slate-400">Đang tải...</div>;
    }

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <p className="text-red-400 mb-4">{error}</p>
                    <button
                        onClick={() => window.location.reload()}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg"
                    >
                        Thử lại
                    </button>
                </div>
            </div>
        );
    }

    if (!user) return null;

    // Use includes for role check to be flexible
    const isManager = ['ADMIN', 'LANH_DAO_TTVH', 'CHUYEN_VIEN_TTVH', 'TRUONG_BCVH', 'PHO_BCVH'].includes(user.role);

    return (
        <div className="p-6 min-h-screen">
            {isManager ? (
                <ManagerKpiView user={user} />
            ) : (
                <ShipperKpiView user={user} />
            )}
        </div>
    );
}
