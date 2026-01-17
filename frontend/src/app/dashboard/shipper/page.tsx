'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';

interface ShipperStats {
    todayDeliveries: number;
    todayDelivered: number;
    todayFailed: number;
    todayPending: number;
    monthDeliveries: number;
    successRate: number;
}

interface WalletInfo {
    currentBalance: number;
    totalEarnedMonth: number;
    pendingAmount: number;
}

interface DailyKpi {
    id: string;
    confirmationDate: string;
    totalDeliveries: number;
    successfulDeliveries: number;
    failedDeliveries: number;
    calculatedIncome: number;
    zoneLevel: string;
    isConfirmed: boolean;
    isDisputed: boolean;
}

interface Transaction {
    id: string;
    transactionType: string;
    amount: number;
    description: string;
    createdAt: string;
}

export default function ShipperDashboardPage() {
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState<ShipperStats | null>(null);
    const [wallet, setWallet] = useState<WalletInfo | null>(null);
    const [todayKpi, setTodayKpi] = useState<DailyKpi | null>(null);
    const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);
    const [user, setUser] = useState<any>(null);
    const [confirming, setConfirming] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                // Get user profile
                const profile = await api.getProfile();
                setUser(profile);

                // Get shipper today stats
                const todayStats = await api.request<ShipperStats>(`/users/${profile.id}/shipper-stats`);
                setStats(todayStats);

                // Get wallet info
                const walletData = await api.request<WalletInfo>(`/users/${profile.id}/wallet`);
                setWallet(walletData);

                // Get today's KPI
                try {
                    const kpi = await api.request<DailyKpi>(`/kpi/daily/${profile.id}`);
                    setTodayKpi(kpi);
                } catch {
                    // No KPI yet today
                }

                // Get recent transactions
                try {
                    const transactions = await api.request<{ items: Transaction[] }>(`/users/${profile.id}/transactions?limit=5`);
                    setRecentTransactions(transactions.items || []);
                } catch {
                    // No transactions
                }
            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const handleConfirmKpi = async () => {
        if (!todayKpi || !user) return;
        setConfirming(true);
        try {
            await api.request(`/kpi/daily/${user.id}/confirm`, {
                method: 'POST',
                body: JSON.stringify({ date: new Date().toISOString().split('T')[0] }),
            });
            setTodayKpi({ ...todayKpi, isConfirmed: true });
            setSuccess('Đã xác nhận KPI thành công!');
            setTimeout(() => setSuccess(null), 3000);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setConfirming(false);
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
    };

    const today = new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 flex items-center justify-center p-4">
                <div className="text-center">
                    <div className="text-4xl mb-4 animate-bounce">📦</div>
                    <p className="text-slate-400">Đang tải dữ liệu...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 pb-20">
            {/* Header */}
            <div className="bg-gradient-to-r from-amber-500 to-orange-500 p-4 pb-16 relative">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-amber-100 text-sm">Xin chào,</p>
                        <h1 className="text-white text-xl font-bold">{user?.fullName || 'Bưu tá'}</h1>
                    </div>
                    <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                        <span className="text-2xl">👤</span>
                    </div>
                </div>
                <p className="text-amber-100 text-sm mt-2">{today}</p>
            </div>

            {/* Wallet Card - Floating */}
            <div className="px-4 -mt-12 relative z-10">
                <div className="bg-slate-800 rounded-2xl border border-slate-700 p-4 shadow-xl">
                    <div className="flex items-center justify-between mb-4">
                        <span className="text-slate-400 text-sm">💰 Số dư ví</span>
                        <span className="text-xs px-2 py-1 bg-green-500/20 text-green-400 rounded-full">Khả dụng</span>
                    </div>
                    <p className="text-3xl font-bold text-white mb-2">
                        {wallet ? formatCurrency(wallet.currentBalance) : '---'}
                    </p>
                    <div className="flex justify-between text-sm">
                        <div>
                            <p className="text-slate-400">Thu nhập tháng</p>
                            <p className="text-green-400 font-medium">{wallet ? formatCurrency(wallet.totalEarnedMonth) : '---'}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-slate-400">Chờ thanh toán</p>
                            <p className="text-amber-400 font-medium">{wallet ? formatCurrency(wallet.pendingAmount || 0) : '---'}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Messages */}
            {error && (
                <div className="px-4 mt-4">
                    <div className="bg-red-500/20 text-red-400 border border-red-500/50 rounded-lg p-3 text-sm">
                        {error}
                        <button onClick={() => setError(null)} className="ml-2 underline">×</button>
                    </div>
                </div>
            )}
            {success && (
                <div className="px-4 mt-4">
                    <div className="bg-green-500/20 text-green-400 border border-green-500/50 rounded-lg p-3 text-sm">
                        ✅ {success}
                    </div>
                </div>
            )}

            {/* Today Stats */}
            <div className="px-4 mt-6">
                <h2 className="text-white font-semibold mb-3">📊 Sản lượng hôm nay</h2>
                <div className="grid grid-cols-2 gap-3">
                    <div className="bg-slate-800 rounded-xl border border-slate-700 p-4 text-center">
                        <p className="text-3xl font-bold text-white">{stats?.todayDeliveries || 0}</p>
                        <p className="text-slate-400 text-sm">Tổng đơn</p>
                    </div>
                    <div className="bg-slate-800 rounded-xl border border-slate-700 p-4 text-center">
                        <p className="text-3xl font-bold text-green-400">{stats?.todayDelivered || 0}</p>
                        <p className="text-slate-400 text-sm">Thành công</p>
                    </div>
                    <div className="bg-slate-800 rounded-xl border border-slate-700 p-4 text-center">
                        <p className="text-3xl font-bold text-red-400">{stats?.todayFailed || 0}</p>
                        <p className="text-slate-400 text-sm">Thất bại</p>
                    </div>
                    <div className="bg-slate-800 rounded-xl border border-slate-700 p-4 text-center">
                        <p className="text-3xl font-bold text-amber-400">{stats?.todayPending || 0}</p>
                        <p className="text-slate-400 text-sm">Đang chờ</p>
                    </div>
                </div>
            </div>

            {/* KPI Confirmation */}
            <div className="px-4 mt-6">
                <h2 className="text-white font-semibold mb-3">📈 Xác nhận KPI hôm nay</h2>
                <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
                    {todayKpi ? (
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <div>
                                    <p className="text-slate-400 text-sm">Sản lượng</p>
                                    <p className="text-white font-bold">{todayKpi.successfulDeliveries} / {todayKpi.totalDeliveries}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-slate-400 text-sm">Thu nhập dự kiến</p>
                                    <p className="text-green-400 font-bold">{formatCurrency(todayKpi.calculatedIncome)}</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                <div className={`px-3 py-1 rounded-full text-sm ${todayKpi.zoneLevel === 'GREEN' ? 'bg-green-500/20 text-green-400' :
                                        todayKpi.zoneLevel === 'YELLOW' ? 'bg-yellow-500/20 text-yellow-400' :
                                            'bg-red-500/20 text-red-400'
                                    }`}>
                                    {todayKpi.zoneLevel === 'GREEN' ? '🟢 Vùng Xanh' :
                                        todayKpi.zoneLevel === 'YELLOW' ? '🟡 Vùng Vàng' : '🔴 Vùng Đỏ'}
                                </div>
                            </div>

                            {todayKpi.isConfirmed ? (
                                <div className="bg-green-500/20 text-green-400 rounded-lg p-3 text-center">
                                    ✅ Đã xác nhận KPI
                                </div>
                            ) : todayKpi.isDisputed ? (
                                <div className="bg-red-500/20 text-red-400 rounded-lg p-3 text-center">
                                    ⚠️ Đang khiếu nại
                                </div>
                            ) : (
                                <div className="flex gap-2">
                                    <button
                                        onClick={handleConfirmKpi}
                                        disabled={confirming}
                                        className="flex-1 px-4 py-3 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition disabled:opacity-50"
                                    >
                                        {confirming ? '⏳ Đang xử lý...' : '✅ Xác nhận KPI'}
                                    </button>
                                    <button className="px-4 py-3 bg-red-500/20 text-red-400 rounded-lg font-medium hover:bg-red-500/30 transition">
                                        ❌ Khiếu nại
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="text-center py-8 text-slate-400">
                            <span className="text-4xl block mb-2">📭</span>
                            Chưa có dữ liệu KPI hôm nay
                        </div>
                    )}
                </div>
            </div>

            {/* Quick Stats */}
            <div className="px-4 mt-6">
                <h2 className="text-white font-semibold mb-3">📅 Tháng này</h2>
                <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
                    <div className="flex justify-between items-center">
                        <div>
                            <p className="text-slate-400 text-sm">Tổng đơn tháng</p>
                            <p className="text-2xl font-bold text-white">{stats?.monthDeliveries || 0}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-slate-400 text-sm">Tỷ lệ thành công</p>
                            <p className="text-2xl font-bold text-green-400">{stats?.successRate || 0}%</p>
                        </div>
                    </div>
                    {/* Progress bar */}
                    <div className="mt-4">
                        <div className="w-full bg-slate-700 rounded-full h-2">
                            <div
                                className="bg-gradient-to-r from-green-500 to-emerald-400 h-2 rounded-full transition-all"
                                style={{ width: `${stats?.successRate || 0}%` }}
                            ></div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Recent Transactions */}
            <div className="px-4 mt-6">
                <div className="flex items-center justify-between mb-3">
                    <h2 className="text-white font-semibold">💸 Giao dịch gần đây</h2>
                    <button className="text-amber-400 text-sm">Xem tất cả →</button>
                </div>
                <div className="bg-slate-800 rounded-xl border border-slate-700 divide-y divide-slate-700">
                    {recentTransactions.length > 0 ? (
                        recentTransactions.map((tx) => (
                            <div key={tx.id} className="p-4 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${tx.amount > 0 ? 'bg-green-500/20' : 'bg-red-500/20'
                                        }`}>
                                        <span>{tx.amount > 0 ? '📈' : '📉'}</span>
                                    </div>
                                    <div>
                                        <p className="text-white text-sm font-medium">{tx.description}</p>
                                        <p className="text-slate-400 text-xs">
                                            {new Date(tx.createdAt).toLocaleDateString('vi-VN')}
                                        </p>
                                    </div>
                                </div>
                                <p className={`font-bold ${tx.amount > 0 ? 'text-green-400' : 'text-red-400'}`}>
                                    {tx.amount > 0 ? '+' : ''}{formatCurrency(tx.amount)}
                                </p>
                            </div>
                        ))
                    ) : (
                        <div className="p-8 text-center text-slate-400">
                            <span className="text-3xl block mb-2">📭</span>
                            Chưa có giao dịch
                        </div>
                    )}
                </div>
            </div>

            {/* Bottom Navigation */}
            <div className="fixed bottom-0 left-0 right-0 bg-slate-900 border-t border-slate-700 px-4 py-2 flex justify-around">
                <button className="flex flex-col items-center py-2 px-4 text-amber-400">
                    <span className="text-xl">🏠</span>
                    <span className="text-xs mt-1">Trang chủ</span>
                </button>
                <button className="flex flex-col items-center py-2 px-4 text-slate-400 hover:text-white transition">
                    <span className="text-xl">📦</span>
                    <span className="text-xs mt-1">Đơn hàng</span>
                </button>
                <button className="flex flex-col items-center py-2 px-4 text-slate-400 hover:text-white transition">
                    <span className="text-xl">📊</span>
                    <span className="text-xs mt-1">Thống kê</span>
                </button>
                <button className="flex flex-col items-center py-2 px-4 text-slate-400 hover:text-white transition">
                    <span className="text-xl">👤</span>
                    <span className="text-xs mt-1">Cá nhân</span>
                </button>
            </div>
        </div>
    );
}
