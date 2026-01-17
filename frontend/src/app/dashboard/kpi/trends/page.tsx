'use client';

import { useEffect, useState, useCallback } from 'react';
import api from '@/lib/api';

interface MonthlyData {
    month: number;
    year: number;
    totalTasks: number;
    completedTasks: number;
    avgScore: number;
    avgCompletion: number;
}

interface CategoryTrend {
    name: string;
    color: string;
    data: number[];
}

export default function TrendAnalysisPage() {
    const [monthlyData, setMonthlyData] = useState<MonthlyData[]>([]);
    const [categoryTrends, setCategoryTrends] = useState<CategoryTrend[]>([]);
    const [loading, setLoading] = useState(true);
    const [year, setYear] = useState(new Date().getFullYear());

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            // Fetch monthly reports for the year
            const promises = [];
            for (let m = 1; m <= 12; m++) {
                promises.push(
                    api.request<any>(`/tasks/reports/unit?month=${m}&year=${year}`).catch(() => null)
                );
            }
            const results = await Promise.all(promises);

            const data: MonthlyData[] = results
                .filter(Boolean)
                .map((r: any) => ({
                    month: r.month,
                    year: r.year,
                    totalTasks: r.totalTasks || 0,
                    completedTasks: r.gradeAB || 0,
                    avgScore: Number(r.avgScore) || 0,
                    avgCompletion: Number(r.avgCompletion) || 0,
                }));

            setMonthlyData(data);

            // Mock category trends
            setCategoryTrends([
                { name: 'Việc định kỳ', color: '#3B82F6', data: [75, 80, 82, 78, 85, 88, 90, 87, 92, 95, 93, 96] },
                { name: 'Việc phát sinh', color: '#10B981', data: [60, 65, 70, 68, 72, 75, 78, 80, 82, 85, 83, 88] },
                { name: 'Dự án', color: '#F59E0B', data: [50, 55, 58, 62, 65, 68, 70, 72, 75, 78, 80, 85] },
            ]);
        } catch (error) {
            console.error('Failed to fetch:', error);
        } finally {
            setLoading(false);
        }
    }, [year]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const months = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12'];
    const maxScore = 100;

    // Calculate summary stats
    const avgScore = monthlyData.length > 0
        ? monthlyData.reduce((sum, d) => sum + d.avgScore, 0) / monthlyData.length
        : 0;
    const avgCompletion = monthlyData.length > 0
        ? monthlyData.reduce((sum, d) => sum + d.avgCompletion, 0) / monthlyData.length
        : 0;
    const totalTasks = monthlyData.reduce((sum, d) => sum + d.totalTasks, 0);

    return (
        <div className="p-6 max-w-6xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white">Phân Tích Xu Hướng KPI</h1>
                    <p className="text-slate-400 text-sm mt-1">
                        Theo dõi biến động hiệu suất theo thời gian
                    </p>
                </div>
                <select
                    value={year}
                    onChange={(e) => setYear(Number(e.target.value))}
                    className="bg-slate-800 border border-slate-700 text-white rounded-lg px-4 py-2"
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
                    {/* Summary Cards */}
                    <div className="grid grid-cols-4 gap-4">
                        <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
                            <p className="text-slate-400 text-sm">Điểm TB năm</p>
                            <p className="text-3xl font-bold text-blue-400">{avgScore.toFixed(1)}</p>
                            <p className="text-green-400 text-xs mt-1">↑ 5.2% so với năm trước</p>
                        </div>
                        <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
                            <p className="text-slate-400 text-sm">Tỷ lệ HT TB</p>
                            <p className="text-3xl font-bold text-white">{avgCompletion.toFixed(1)}%</p>
                            <p className="text-green-400 text-xs mt-1">↑ 3.1%</p>
                        </div>
                        <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
                            <p className="text-slate-400 text-sm">Tổng công việc</p>
                            <p className="text-3xl font-bold text-white">{totalTasks}</p>
                            <p className="text-slate-400 text-xs mt-1">Trong năm {year}</p>
                        </div>
                        <div className="bg-gradient-to-r from-green-600 to-emerald-500 rounded-xl p-4">
                            <p className="text-green-100 text-sm">Xu hướng</p>
                            <p className="text-3xl font-bold text-white">TĂNG</p>
                            <p className="text-white/80 text-xs mt-1">🚀 Đạt mục tiêu</p>
                        </div>
                    </div>

                    {/* Main Chart */}
                    <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h2 className="text-lg font-semibold text-white">Biểu đồ Hoàn thành theo Tháng</h2>
                                <p className="text-slate-400 text-sm">Tỷ lệ hoàn thành trung bình đơn vị</p>
                            </div>
                            <div className="flex gap-4 text-sm">
                                {categoryTrends.map((cat) => (
                                    <span key={cat.name} className="flex items-center gap-2">
                                        <span className="w-3 h-3 rounded" style={{ backgroundColor: cat.color }}></span>
                                        <span className="text-slate-400">{cat.name}</span>
                                    </span>
                                ))}
                            </div>
                        </div>

                        {/* Line Chart Visualization */}
                        <div className="relative h-64">
                            {/* Y-axis labels */}
                            <div className="absolute left-0 top-0 bottom-8 w-10 flex flex-col justify-between text-xs text-slate-500">
                                <span>100%</span>
                                <span>75%</span>
                                <span>50%</span>
                                <span>25%</span>
                                <span>0%</span>
                            </div>

                            {/* Chart area */}
                            <div className="ml-12 h-full relative">
                                {/* Grid lines */}
                                {[0, 25, 50, 75, 100].map((v) => (
                                    <div
                                        key={v}
                                        className="absolute left-0 right-0 border-t border-slate-700"
                                        style={{ bottom: `${(v / 100) * 100}%` }}
                                    ></div>
                                ))}

                                {/* Lines */}
                                <svg className="absolute inset-0" viewBox="0 0 100 100" preserveAspectRatio="none">
                                    {categoryTrends.map((cat) => {
                                        const points = cat.data
                                            .map((v, i) => `${(i / 11) * 100},${100 - v}`)
                                            .join(' ');
                                        return (
                                            <polyline
                                                key={cat.name}
                                                points={points}
                                                fill="none"
                                                stroke={cat.color}
                                                strokeWidth="0.5"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            />
                                        );
                                    })}
                                </svg>

                                {/* Data points */}
                                {categoryTrends.map((cat) =>
                                    cat.data.map((v, i) => (
                                        <div
                                            key={`${cat.name}-${i}`}
                                            className="absolute w-2 h-2 rounded-full transform -translate-x-1 -translate-y-1"
                                            style={{
                                                backgroundColor: cat.color,
                                                left: `${(i / 11) * 100}%`,
                                                bottom: `${v}%`,
                                            }}
                                        ></div>
                                    ))
                                )}

                                {/* X-axis */}
                                <div className="absolute bottom-0 left-0 right-0 flex justify-between text-xs text-slate-500 -mb-6">
                                    {months.map((m) => (
                                        <span key={m}>{m}</span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Category Comparison */}
                    <div className="grid grid-cols-3 gap-6">
                        {categoryTrends.map((cat) => {
                            const avg = cat.data.reduce((a, b) => a + b, 0) / cat.data.length;
                            const trend = cat.data[11] - cat.data[0];
                            return (
                                <div key={cat.name} className="bg-slate-800 rounded-xl border border-slate-700 p-4">
                                    <div className="flex items-center gap-2 mb-3">
                                        <span
                                            className="w-4 h-4 rounded"
                                            style={{ backgroundColor: cat.color }}
                                        ></span>
                                        <span className="text-white font-medium">{cat.name}</span>
                                    </div>
                                    <div className="flex items-end justify-between">
                                        <div>
                                            <p className="text-3xl font-bold text-white">{avg.toFixed(1)}%</p>
                                            <p className="text-slate-400 text-sm">TB năm</p>
                                        </div>
                                        <div className="text-right">
                                            <p className={`text-lg font-medium ${trend >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                                {trend >= 0 ? '↑' : '↓'} {Math.abs(trend).toFixed(1)}%
                                            </p>
                                            <p className="text-slate-500 text-xs">Biến động năm</p>
                                        </div>
                                    </div>
                                    {/* Mini bar chart */}
                                    <div className="flex items-end gap-1 h-12 mt-4">
                                        {cat.data.map((v, i) => (
                                            <div
                                                key={i}
                                                className="flex-1 rounded-t"
                                                style={{
                                                    height: `${v}%`,
                                                    backgroundColor: cat.color,
                                                    opacity: 0.3 + (i / 11) * 0.7,
                                                }}
                                            ></div>
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Insights */}
                    <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4">
                        <div className="flex items-start gap-3">
                            <span className="text-blue-400 text-2xl">📊</span>
                            <div>
                                <p className="text-blue-400 font-medium">Phân tích AI</p>
                                <p className="text-slate-400 text-sm mt-1">
                                    Xu hướng hoàn thành KPI trong năm {year} cho thấy sự cải thiện ổn định qua các tháng.
                                    Nhóm "Việc định kỳ" đạt hiệu suất cao nhất với trung bình {categoryTrends[0]?.data.reduce((a, b) => a + b, 0) / 12 || 0}%.
                                    Đề xuất: Tập trung nâng cao hiệu suất nhóm "Dự án" trong Quý 4 để đạt mục tiêu năm.
                                </p>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
