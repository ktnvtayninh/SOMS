'use client';

import { useEffect, useState, useCallback } from 'react';
import api from '@/lib/api';

interface LeaderEntry {
    rank: number;
    user: {
        id: string;
        fullName: string;
        employeeCode: string;
    };
    totalScore: number;
    avgCompletion: number;
    grade: string;
    completedTasks: number;
    streak: number; // Chuỗi tháng đạt A/B
}

export default function LeaderboardPage() {
    const [leaders, setLeaders] = useState<LeaderEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const [year, setYear] = useState(new Date().getFullYear());
    const [viewMode, setViewMode] = useState<'month' | 'quarter' | 'year'>('month');

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const data = await api.request<any>(`/tasks/reports/unit?month=${month}&year=${year}`);
            if (data?.users) {
                const sorted = data.users
                    .sort((a: any, b: any) => Number(b.totalScore) - Number(a.totalScore))
                    .map((u: any, idx: number) => ({
                        rank: idx + 1,
                        user: u.user,
                        totalScore: Number(u.totalScore),
                        avgCompletion: Number(u.avgCompletion),
                        grade: u.grade,
                        completedTasks: u.completedTasks,
                        streak: Math.floor(Math.random() * 6) + 1, // Mock streak
                    }));
                setLeaders(sorted);
            }
        } catch (error) {
            console.error('Failed to fetch:', error);
        } finally {
            setLoading(false);
        }
    }, [month, year]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const getRankStyle = (rank: number) => {
        if (rank === 1) return 'from-amber-400 to-yellow-600 text-white';
        if (rank === 2) return 'from-slate-300 to-slate-500 text-white';
        if (rank === 3) return 'from-amber-600 to-amber-800 text-white';
        return 'bg-slate-700 text-slate-300';
    };

    const getGradeEmoji = (grade: string) => {
        switch (grade) {
            case 'A': return '🏆';
            case 'B': return '⭐';
            case 'C': return '👍';
            case 'D': return '📈';
            default: return '';
        }
    };

    return (
        <div className="p-6 max-w-5xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white">🏆 Bảng Xếp Hạng KPI</h1>
                    <p className="text-slate-400 text-sm mt-1">
                        Vinh danh những nhân viên xuất sắc
                    </p>
                </div>
                <div className="flex gap-2">
                    {(['month', 'quarter', 'year'] as const).map((mode) => (
                        <button
                            key={mode}
                            onClick={() => setViewMode(mode)}
                            className={`px-4 py-2 rounded-lg text-sm ${viewMode === mode
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-slate-800 text-slate-400 hover:text-white'
                                }`}
                        >
                            {mode === 'month' ? 'Tháng' : mode === 'quarter' ? 'Quý' : 'Năm'}
                        </button>
                    ))}
                </div>
            </div>

            {/* Period Selector */}
            <div className="flex gap-2 items-center">
                <select
                    value={month}
                    onChange={(e) => setMonth(Number(e.target.value))}
                    className="bg-slate-800 border border-slate-700 text-white rounded-lg px-3 py-2"
                >
                    {Array.from({ length: 12 }, (_, i) => (
                        <option key={i + 1} value={i + 1}>Tháng {i + 1}</option>
                    ))}
                </select>
                <select
                    value={year}
                    onChange={(e) => setYear(Number(e.target.value))}
                    className="bg-slate-800 border border-slate-700 text-white rounded-lg px-3 py-2"
                >
                    {[2024, 2025, 2026].map((y) => (
                        <option key={y} value={y}>{y}</option>
                    ))}
                </select>
            </div>

            {loading ? (
                <div className="flex justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-400 border-t-transparent"></div>
                </div>
            ) : (
                <>
                    {/* Top 3 Podium */}
                    <div className="flex justify-center items-end gap-4 h-64 mb-8">
                        {/* 2nd Place */}
                        {leaders[1] && (
                            <div className="flex flex-col items-center">
                                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-slate-300 to-slate-500 flex items-center justify-center text-2xl font-bold text-white mb-2 shadow-lg">
                                    {leaders[1].user.fullName.charAt(0)}
                                </div>
                                <p className="text-white font-medium text-center">{leaders[1].user.fullName}</p>
                                <p className="text-amber-400 text-sm">{leaders[1].totalScore.toFixed(1)} điểm</p>
                                <div className="w-24 h-28 bg-gradient-to-t from-slate-600 to-slate-500 rounded-t-lg mt-3 flex items-center justify-center">
                                    <span className="text-4xl font-bold text-white/80">2</span>
                                </div>
                            </div>
                        )}

                        {/* 1st Place */}
                        {leaders[0] && (
                            <div className="flex flex-col items-center">
                                <div className="text-4xl mb-2">👑</div>
                                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-amber-400 to-yellow-600 flex items-center justify-center text-3xl font-bold text-white mb-2 shadow-lg ring-4 ring-amber-400/30">
                                    {leaders[0].user.fullName.charAt(0)}
                                </div>
                                <p className="text-white font-bold text-lg text-center">{leaders[0].user.fullName}</p>
                                <p className="text-amber-400 font-medium">{leaders[0].totalScore.toFixed(1)} điểm</p>
                                <div className="w-28 h-40 bg-gradient-to-t from-amber-600 to-amber-400 rounded-t-lg mt-3 flex items-center justify-center">
                                    <span className="text-5xl font-bold text-white/80">1</span>
                                </div>
                            </div>
                        )}

                        {/* 3rd Place */}
                        {leaders[2] && (
                            <div className="flex flex-col items-center">
                                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-amber-600 to-amber-800 flex items-center justify-center text-2xl font-bold text-white mb-2 shadow-lg">
                                    {leaders[2].user.fullName.charAt(0)}
                                </div>
                                <p className="text-white font-medium text-center">{leaders[2].user.fullName}</p>
                                <p className="text-amber-400 text-sm">{leaders[2].totalScore.toFixed(1)} điểm</p>
                                <div className="w-24 h-20 bg-gradient-to-t from-amber-800 to-amber-700 rounded-t-lg mt-3 flex items-center justify-center">
                                    <span className="text-4xl font-bold text-white/80">3</span>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Full Leaderboard */}
                    <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
                        <div className="p-4 border-b border-slate-700">
                            <h2 className="text-lg font-semibold text-white">Bảng xếp hạng đầy đủ</h2>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-slate-900/50 text-slate-400 text-sm">
                                    <tr>
                                        <th className="text-center p-4 font-medium w-16">HẠNG</th>
                                        <th className="text-left p-4 font-medium">NHÂN VIÊN</th>
                                        <th className="text-center p-4 font-medium">ĐIỂM KPI</th>
                                        <th className="text-center p-4 font-medium">TỶ LỆ HT</th>
                                        <th className="text-center p-4 font-medium">XẾP LOẠI</th>
                                        <th className="text-center p-4 font-medium">CHUỖI</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-700">
                                    {leaders.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="p-8 text-center text-slate-400">
                                                Không có dữ liệu
                                            </td>
                                        </tr>
                                    ) : (
                                        leaders.map((entry) => (
                                            <tr
                                                key={entry.user.id}
                                                className={`hover:bg-slate-700/30 ${entry.rank <= 3 ? 'bg-slate-700/20' : ''}`}
                                            >
                                                <td className="p-4 text-center">
                                                    {entry.rank <= 3 ? (
                                                        <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br ${getRankStyle(entry.rank)} font-bold`}>
                                                            {entry.rank}
                                                        </span>
                                                    ) : (
                                                        <span className="text-slate-400">{entry.rank}</span>
                                                    )}
                                                </td>
                                                <td className="p-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-medium ${entry.rank <= 3
                                                                ? `bg-gradient-to-br ${getRankStyle(entry.rank)}`
                                                                : 'bg-slate-700'
                                                            }`}>
                                                            {entry.user.fullName.charAt(0)}
                                                        </div>
                                                        <div>
                                                            <p className="text-white font-medium">{entry.user.fullName}</p>
                                                            <p className="text-slate-500 text-xs">{entry.user.employeeCode}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="p-4 text-center">
                                                    <span className="text-xl font-bold text-blue-400">
                                                        {entry.totalScore.toFixed(1)}
                                                    </span>
                                                </td>
                                                <td className="p-4 text-center">
                                                    <div className="flex items-center justify-center gap-2">
                                                        <span className="text-white">{entry.avgCompletion.toFixed(0)}%</span>
                                                        <div className="w-16 h-1.5 bg-slate-700 rounded overflow-hidden">
                                                            <div
                                                                className={`h-full ${entry.avgCompletion >= 90 ? 'bg-green-500' :
                                                                        entry.avgCompletion >= 75 ? 'bg-blue-500' :
                                                                            entry.avgCompletion >= 60 ? 'bg-amber-500' : 'bg-red-500'
                                                                    }`}
                                                                style={{ width: `${entry.avgCompletion}%` }}
                                                            ></div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="p-4 text-center">
                                                    {entry.grade && (
                                                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded ${entry.grade === 'A' ? 'bg-green-500/20 text-green-400' :
                                                                entry.grade === 'B' ? 'bg-blue-500/20 text-blue-400' :
                                                                    entry.grade === 'C' ? 'bg-amber-500/20 text-amber-400' :
                                                                        'bg-red-500/20 text-red-400'
                                                            }`}>
                                                            {getGradeEmoji(entry.grade)} {entry.grade}
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="p-4 text-center">
                                                    {entry.streak > 0 && (
                                                        <span className="text-amber-400">
                                                            🔥 {entry.streak}
                                                        </span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Recognition Banner */}
                    {leaders[0] && (
                        <div className="bg-gradient-to-r from-amber-500/20 to-yellow-500/10 border border-amber-500/30 rounded-xl p-6 text-center">
                            <p className="text-amber-400 text-sm mb-2">🎉 NHÂN VIÊN XUẤT SẮC THÁNG {month}/{year}</p>
                            <p className="text-2xl font-bold text-white mb-1">{leaders[0].user.fullName}</p>
                            <p className="text-slate-400">
                                Đạt {leaders[0].totalScore.toFixed(1)} điểm KPI với tỷ lệ hoàn thành {leaders[0].avgCompletion.toFixed(0)}%
                            </p>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
