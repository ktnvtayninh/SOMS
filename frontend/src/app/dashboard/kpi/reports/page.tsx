'use client';

import { useEffect, useState, useCallback } from 'react';
import api from '@/lib/api';

interface UserSummary {
    id: string;
    userId: string;
    month: number;
    year: number;
    totalTasks: number;
    completedTasks: number;
    totalScore: number;
    avgCompletion: number;
    grade: 'A' | 'B' | 'C' | 'D' | null;
    user: {
        id: string;
        fullName: string;
        employeeCode: string;
    };
}

interface UnitReport {
    month: number;
    year: number;
    totalUsers: number;
    gradeAB: number;
    avgScore: number;
    totalTasks: number;
    avgCompletion: number;
    users: UserSummary[];
}

const GRADE_COLORS: Record<string, string> = {
    A: 'bg-green-500',
    B: 'bg-blue-500',
    C: 'bg-amber-500',
    D: 'bg-red-500',
};

export default function UnitReportPage() {
    const [report, setReport] = useState<UnitReport | null>(null);
    const [loading, setLoading] = useState(true);
    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const [year, setYear] = useState(new Date().getFullYear());
    const [searchTerm, setSearchTerm] = useState('');
    const [gradeFilter, setGradeFilter] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    const fetchReport = useCallback(async () => {
        setLoading(true);
        try {
            const data = await api.request<UnitReport>(`/tasks/reports/unit?month=${month}&year=${year}`);
            setReport(data);
        } catch (error) {
            console.error('Failed to fetch report:', error);
        } finally {
            setLoading(false);
        }
    }, [month, year]);

    useEffect(() => {
        fetchReport();
    }, [fetchReport]);

    const filteredUsers = report?.users.filter((u) => {
        const matchesSearch = !searchTerm ||
            u.user.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            u.user.employeeCode.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesGrade = !gradeFilter || u.grade === gradeFilter;
        return matchesSearch && matchesGrade;
    }) || [];

    const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
    const paginatedUsers = filteredUsers.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, gradeFilter]);

    return (
        <div className="p-6 max-w-6xl mx-auto space-y-6">
            {/* Breadcrumb & Header */}
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-slate-400 text-sm">Báo cáo / Tổng hợp KPI Toàn Đơn Vị</p>
                    <h1 className="text-2xl font-bold text-white mt-1">Tổng Hợp KPI Nhân Viên Toàn Đơn Vị</h1>
                    <p className="text-slate-400 text-sm mt-1">
                        Phòng Công nghệ Thông tin - Tháng {month}/{year}
                    </p>
                </div>
                <button className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg font-medium flex items-center gap-2">
                    📄 Xuất tất cả báo cáo PDF
                </button>
            </div>

            {/* Filters */}
            <div className="bg-slate-800 rounded-xl border border-slate-700 p-4 flex flex-wrap gap-4 items-center">
                <div className="flex-1 min-w-[250px]">
                    <label className="text-slate-400 text-sm block mb-1">Tìm kiếm nhân viên</label>
                    <input
                        type="text"
                        placeholder="Nhập tên hoặc mã nhân viên..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                </div>
                <div>
                    <label className="text-slate-400 text-sm block mb-1">Xếp loại</label>
                    <select
                        value={gradeFilter}
                        onChange={(e) => setGradeFilter(e.target.value)}
                        className="bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white"
                    >
                        <option value="">Tất cả xếp loại</option>
                        <option value="A">Hạng A</option>
                        <option value="B">Hạng B</option>
                        <option value="C">Hạng C</option>
                        <option value="D">Hạng D</option>
                    </select>
                </div>
                <div>
                    <label className="text-slate-400 text-sm block mb-1">Tháng</label>
                    <div className="flex gap-2">
                        <select
                            value={month}
                            onChange={(e) => setMonth(Number(e.target.value))}
                            className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white"
                        >
                            {Array.from({ length: 12 }, (_, i) => (
                                <option key={i + 1} value={i + 1}>Tháng {i + 1}</option>
                            ))}
                        </select>
                        <select
                            value={year}
                            onChange={(e) => setYear(Number(e.target.value))}
                            className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white"
                        >
                            {[2024, 2025, 2026].map((y) => (
                                <option key={y} value={y}>{y}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* Main Table */}
            <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-slate-900/50 border-b border-slate-700">
                            <tr className="text-slate-400 text-sm">
                                <th className="text-left p-4 font-medium">MÃ NV</th>
                                <th className="text-left p-4 font-medium">HỌ TÊN</th>
                                <th className="text-center p-4 font-medium">TỔNG VIỆC</th>
                                <th className="text-center p-4 font-medium">HOÀN THÀNH</th>
                                <th className="text-center p-4 font-medium">TỶ LỆ %</th>
                                <th className="text-center p-4 font-medium">ĐIỂM KPI</th>
                                <th className="text-center p-4 font-medium">XẾP LOẠI</th>
                                <th className="text-center p-4 font-medium">THAO TÁC</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-700">
                            {loading ? (
                                <tr>
                                    <td colSpan={8} className="p-8 text-center text-slate-400">
                                        <div className="flex items-center justify-center gap-2">
                                            <div className="animate-spin rounded-full h-5 w-5 border-2 border-blue-400 border-t-transparent"></div>
                                            Đang tải...
                                        </div>
                                    </td>
                                </tr>
                            ) : paginatedUsers.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="p-8 text-center text-slate-400">
                                        Không có dữ liệu
                                    </td>
                                </tr>
                            ) : (
                                paginatedUsers.map((summary) => {
                                    const completionRate = summary.totalTasks > 0
                                        ? Math.round((summary.completedTasks / summary.totalTasks) * 100)
                                        : 0;

                                    return (
                                        <tr key={summary.id} className="hover:bg-slate-700/30">
                                            <td className="p-4 text-slate-400 text-sm">
                                                {summary.user.employeeCode}
                                            </td>
                                            <td className="p-4">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-400 to-blue-600 flex items-center justify-center text-white text-xs font-medium">
                                                        {summary.user.fullName.split(' ').map(n => n[0]).slice(-2).join('')}
                                                    </div>
                                                    <span className="text-white font-medium">
                                                        {summary.user.fullName}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="p-4 text-center text-white">
                                                {summary.totalTasks}
                                            </td>
                                            <td className="p-4 text-center text-white">
                                                {summary.completedTasks}
                                            </td>
                                            <td className="p-4 text-center">
                                                <div className="flex items-center justify-center gap-2">
                                                    <span className="text-slate-400 text-sm">{completionRate}%</span>
                                                    <div className="w-16 h-1.5 bg-slate-700 rounded overflow-hidden">
                                                        <div
                                                            className={`h-full ${completionRate >= 90 ? 'bg-green-500' :
                                                                    completionRate >= 75 ? 'bg-blue-500' :
                                                                        completionRate >= 60 ? 'bg-amber-500' : 'bg-red-500'
                                                                }`}
                                                            style={{ width: `${completionRate}%` }}
                                                        ></div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-4 text-center">
                                                <span className={`text-lg font-bold ${Number(summary.totalScore) >= 9 ? 'text-green-400' :
                                                        Number(summary.totalScore) >= 7 ? 'text-blue-400' :
                                                            Number(summary.totalScore) >= 5 ? 'text-amber-400' : 'text-red-400'
                                                    }`}>
                                                    {Number(summary.totalScore).toFixed(1)}
                                                </span>
                                            </td>
                                            <td className="p-4 text-center">
                                                {summary.grade ? (
                                                    <span className={`px-2 py-1 ${GRADE_COLORS[summary.grade]} text-white text-xs font-bold rounded`}>
                                                        HẠNG {summary.grade}
                                                    </span>
                                                ) : (
                                                    <span className="text-slate-500">-</span>
                                                )}
                                            </td>
                                            <td className="p-4 text-center">
                                                <button className="text-slate-400 hover:text-white p-1" title="Xem chi tiết">
                                                    👁️
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="flex items-center justify-between px-4 py-3 border-t border-slate-700">
                        <span className="text-sm text-slate-400">
                            Hiển thị {(currentPage - 1) * itemsPerPage + 1}-{Math.min(currentPage * itemsPerPage, filteredUsers.length)} trong số {filteredUsers.length} nhân viên
                        </span>
                        <div className="flex gap-1">
                            <button
                                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                disabled={currentPage === 1}
                                className="px-3 py-1 bg-slate-700 text-white rounded disabled:opacity-50"
                            >
                                ‹
                            </button>
                            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => i + 1).map((page) => (
                                <button
                                    key={page}
                                    onClick={() => setCurrentPage(page)}
                                    className={`px-3 py-1 rounded ${currentPage === page ? 'bg-blue-600 text-white' : 'bg-slate-700 text-white'
                                        }`}
                                >
                                    {page}
                                </button>
                            ))}
                            <button
                                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                disabled={currentPage === totalPages}
                                className="px-3 py-1 bg-slate-700 text-white rounded disabled:opacity-50"
                            >
                                ›
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Summary Stats */}
            {report && (
                <div className="grid grid-cols-4 gap-4">
                    <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
                        <p className="text-slate-400 text-sm">HIỆU SUẤT TRUNG BÌNH</p>
                        <p className="text-3xl font-bold text-white mt-1">
                            {Number(report.avgCompletion).toFixed(1)}%
                        </p>
                        <p className="text-green-400 text-xs mt-1">↑ 2.1%</p>
                    </div>
                    <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
                        <p className="text-slate-400 text-sm">XẾP LOẠI A/B</p>
                        <p className="text-3xl font-bold text-white mt-1">
                            {report.gradeAB}/{report.totalUsers}
                        </p>
                        <p className="text-slate-400 text-xs mt-1">Nhân viên</p>
                    </div>
                    <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
                        <p className="text-slate-400 text-sm">TỔNG ĐẦU VIỆC THÁNG</p>
                        <p className="text-3xl font-bold text-white mt-1">{report.totalTasks}</p>
                        <p className="text-slate-400 text-xs mt-1">Việc</p>
                    </div>
                    <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
                        <p className="text-slate-400 text-sm">TỶ LỆ HOÀN THÀNH</p>
                        <p className="text-3xl font-bold text-white mt-1">
                            {Number(report.avgCompletion).toFixed(1)}%
                        </p>
                        <p className="text-red-400 text-xs mt-1">↓ 0.5%</p>
                    </div>
                </div>
            )}
        </div>
    );
}
