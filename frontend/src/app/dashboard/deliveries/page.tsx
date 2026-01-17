'use client';

import { useEffect, useState, useRef } from 'react';
import api from '@/lib/api';

interface Delivery {
    id: string;
    trackingCode: string;
    recipientName: string;
    recipientPhone: string;
    recipientAddress: string;
    status: 'PENDING' | 'IN_TRANSIT' | 'DELIVERED' | 'FAILED';
    createdAt: string;
    shipper?: {
        fullName: string;
    };
}

interface Pagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
    PENDING: { label: 'Chờ xử lý', color: 'bg-yellow-500' },
    IN_TRANSIT: { label: 'Đang giao', color: 'bg-blue-500' },
    DELIVERED: { label: 'Thành công', color: 'bg-green-500' },
    FAILED: { label: 'Thất bại', color: 'bg-red-500' },
};

export default function DeliveriesPage() {
    const [deliveries, setDeliveries] = useState<Delivery[]>([]);
    const [pagination, setPagination] = useState<Pagination | null>(null);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [importing, setImporting] = useState(false);
    const [importResult, setImportResult] = useState<string | null>(null);

    const fetchDeliveries = async () => {
        setLoading(true);
        try {
            const result = await api.getDeliveries({
                status: statusFilter || undefined,
                page: currentPage,
                limit: 20,
            });
            setDeliveries(result.items || []);
            setPagination(result.pagination);
        } catch (error) {
            console.error('Error fetching deliveries:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDeliveries();
    }, [statusFilter, currentPage]);

    const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setImporting(true);
        setImportResult(null);
        try {
            const result = await api.importDeliveries(file);
            setImportResult(`Import thành công: ${result.imported || 0} đơn hàng`);
            fetchDeliveries();
        } catch (error: any) {
            setImportResult(`Lỗi: ${error.message}`);
        } finally {
            setImporting(false);
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    const handleStatusChange = async (id: string, newStatus: string) => {
        try {
            await api.updateDeliveryStatus(id, newStatus);
            fetchDeliveries();
        } catch (error) {
            console.error('Error updating status:', error);
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white">Quản lý Đơn hàng</h1>
                    <p className="text-slate-400 mt-1">
                        {pagination ? `${pagination.total} đơn hàng` : 'Đang tải...'}
                    </p>
                </div>
                <div className="flex gap-3">
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleImport}
                        accept=".xlsx,.xls,.csv"
                        className="hidden"
                    />
                    <button
                        onClick={() => fileInputRef.current?.click()}
                        disabled={importing}
                        className="px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition font-medium disabled:opacity-50 flex items-center gap-2"
                    >
                        {importing ? (
                            <>
                                <span className="animate-spin">⏳</span>
                                Đang import...
                            </>
                        ) : (
                            <>📥 Import Excel</>
                        )}
                    </button>
                </div>
            </div>

            {/* Import Result */}
            {importResult && (
                <div
                    className={`p-4 rounded-lg ${importResult.startsWith('Lỗi')
                        ? 'bg-red-500/20 text-red-400 border border-red-500/50'
                        : 'bg-green-500/20 text-green-400 border border-green-500/50'
                        }`}
                >
                    {importResult}
                    <button
                        onClick={() => setImportResult(null)}
                        className="ml-4 text-sm underline"
                    >
                        Đóng
                    </button>
                </div>
            )}

            {/* Filters */}
            <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
                <div className="flex items-center gap-4">
                    <label className="text-slate-400 text-sm">Trạng thái:</label>
                    <select
                        value={statusFilter}
                        onChange={(e) => {
                            setStatusFilter(e.target.value);
                            setCurrentPage(1);
                        }}
                        className="bg-slate-700 text-white rounded-lg px-4 py-2 border border-slate-600 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                    >
                        <option value="">Tất cả</option>
                        <option value="PENDING">Chờ xử lý</option>
                        <option value="IN_TRANSIT">Đang giao</option>
                        <option value="DELIVERED">Thành công</option>
                        <option value="FAILED">Thất bại</option>
                    </select>
                </div>
            </div>

            {/* Table */}
            <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-slate-700">
                            <tr>
                                <th className="px-4 py-3 text-left text-sm font-medium text-slate-300">Mã vận đơn</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-slate-300">Người nhận</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-slate-300">Điện thoại</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-slate-300">Địa chỉ</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-slate-300">Bưu tá</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-slate-300">Trạng thái</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-slate-300">Ngày tạo</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-700">
                            {loading ? (
                                <tr>
                                    <td colSpan={7} className="px-4 py-8 text-center">
                                        <div className="flex items-center justify-center gap-2 text-slate-400">
                                            <span className="animate-spin">⏳</span>
                                            Đang tải...
                                        </div>
                                    </td>
                                </tr>
                            ) : deliveries.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                                        Không có đơn hàng nào
                                    </td>
                                </tr>
                            ) : (
                                deliveries.map((delivery) => (
                                    <tr key={delivery.id} className="hover:bg-slate-700/50 transition">
                                        <td className="px-4 py-3 text-white font-mono text-sm">
                                            {delivery.trackingCode}
                                        </td>
                                        <td className="px-4 py-3 text-white">{delivery.recipientName}</td>
                                        <td className="px-4 py-3 text-slate-300">{delivery.recipientPhone}</td>
                                        <td className="px-4 py-3 text-slate-300 max-w-xs truncate">
                                            {delivery.recipientAddress}
                                        </td>
                                        <td className="px-4 py-3 text-amber-400">
                                            {delivery.shipper?.fullName || '-'}
                                        </td>
                                        <td className="px-4 py-3">
                                            <select
                                                value={delivery.status}
                                                onChange={(e) => handleStatusChange(delivery.id, e.target.value)}
                                                className={`text-xs px-2 py-1 rounded-full font-medium ${STATUS_LABELS[delivery.status]?.color} text-white border-0 cursor-pointer appearance-none pr-6`}
                                                style={{
                                                    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='white' viewBox='0 0 20 20'%3E%3Cpath d='M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z'/%3E%3C/svg%3E")`,
                                                    backgroundRepeat: 'no-repeat',
                                                    backgroundPosition: 'right 0.25rem center',
                                                    backgroundSize: '1rem'
                                                }}
                                            >
                                                <option value="PENDING" className="bg-slate-800 text-yellow-400">Chờ xử lý</option>
                                                <option value="IN_TRANSIT" className="bg-slate-800 text-blue-400">Đang giao</option>
                                                <option value="DELIVERED" className="bg-slate-800 text-green-400">Thành công</option>
                                                <option value="FAILED" className="bg-slate-800 text-red-400">Thất bại</option>
                                            </select>
                                        </td>
                                        <td className="px-4 py-3 text-slate-400 text-sm">
                                            {new Date(delivery.createdAt).toLocaleDateString('vi-VN')}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {pagination && pagination.totalPages > 1 && (
                    <div className="px-4 py-3 bg-slate-700/50 border-t border-slate-700 flex items-center justify-between">
                        <p className="text-sm text-slate-400">
                            Trang {pagination.page} / {pagination.totalPages}
                        </p>
                        <div className="flex gap-2">
                            <button
                                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                disabled={currentPage === 1}
                                className="px-3 py-1 bg-slate-600 text-white rounded hover:bg-slate-500 disabled:opacity-50 disabled:cursor-not-allowed transition"
                            >
                                ← Trước
                            </button>
                            <button
                                onClick={() => setCurrentPage((p) => Math.min(pagination.totalPages, p + 1))}
                                disabled={currentPage === pagination.totalPages}
                                className="px-3 py-1 bg-slate-600 text-white rounded hover:bg-slate-500 disabled:opacity-50 disabled:cursor-not-allowed transition"
                            >
                                Sau →
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
