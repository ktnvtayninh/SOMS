'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';

interface Ticket {
    id: string;
    ticketCode: string;
    title: string;
    description?: string;
    status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
    priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
    source?: string;
    createdAt: string;
    createdBy?: { id: string; fullName: string };
    assignedTo?: { id: string; fullName: string };
    relatedUser?: { id: string; fullName: string };
    delivery?: { id: string; trackingId: string };
    type?: { id: string; name: string; code: string };
    _count?: { comments: number };
}

interface TicketType {
    id: string;
    code: string;
    name: string;
}

interface Stats {
    total: number;
    open: number;
    inProgress: number;
    resolved: number;
    urgent: number;
}

const STATUS_CONFIG: Record<string, { label: string; color: string; bgColor: string }> = {
    OPEN: { label: 'Mở', color: 'text-blue-400', bgColor: 'bg-blue-500' },
    IN_PROGRESS: { label: 'Đang xử lý', color: 'text-yellow-400', bgColor: 'bg-yellow-500' },
    RESOLVED: { label: 'Đã giải quyết', color: 'text-green-400', bgColor: 'bg-green-500' },
    CLOSED: { label: 'Đã đóng', color: 'text-slate-400', bgColor: 'bg-slate-500' },
};

const PRIORITY_CONFIG: Record<string, { label: string; color: string; icon: string }> = {
    LOW: { label: 'Thấp', color: 'text-slate-400', icon: '⬇️' },
    MEDIUM: { label: 'Trung bình', color: 'text-blue-400', icon: '➡️' },
    HIGH: { label: 'Cao', color: 'text-orange-400', icon: '⬆️' },
    URGENT: { label: 'Khẩn cấp', color: 'text-red-400', icon: '🔴' },
};

export default function TicketsPage() {
    const [tickets, setTickets] = useState<Ticket[]>([]);
    const [stats, setStats] = useState<Stats | null>(null);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('');
    const [priorityFilter, setPriorityFilter] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [users, setUsers] = useState<any[]>([]);
    const [ticketTypes, setTicketTypes] = useState<TicketType[]>([]);
    const [organizations, setOrganizations] = useState<any[]>([]);
    const [orgFilter, setOrgFilter] = useState('');
    const [typeFilter, setTypeFilter] = useState('');

    // Modal states
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
    const [detailTicket, setDetailTicket] = useState<any>(null);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Create Type Modal State
    const [showCreateTypeModal, setShowCreateTypeModal] = useState(false);
    const [newTypeData, setNewTypeData] = useState({ name: '', description: '' });
    const [creatingType, setCreatingType] = useState(false);

    // Form states
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        priority: 'MEDIUM' as string,
        assignedToId: '' as string,
        typeId: '' as string,
    });
    const [newComment, setNewComment] = useState('');

    const fetchTickets = async () => {
        setLoading(true);
        try {
            const params: any = { page: currentPage, limit: 10 };
            if (statusFilter) params.status = statusFilter;
            if (priorityFilter) params.priority = priorityFilter;
            if (orgFilter) params.orgId = orgFilter;
            if (typeFilter) params.typeId = typeFilter;

            const query = new URLSearchParams(params).toString();
            const result = await api.request<{ items: Ticket[]; pagination: any }>(`/tickets?${query}`);
            setTickets(result.items || []);
            setTotalPages(result.pagination?.totalPages || 1);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const fetchOrganizations = async () => {
        try {
            const result = await api.request<any[]>('/organizations');
            setOrganizations(result);
        } catch (err) {
            console.error('Error fetching organizations:', err);
        }
    };

    const handleCreateType = async () => {
        if (!newTypeData.name.trim()) return;
        setCreatingType(true);
        try {
            await api.request('/tickets/types', {
                method: 'POST',
                body: JSON.stringify(newTypeData),
            });
            setShowCreateTypeModal(false);
            setNewTypeData({ name: '', description: '' });
            fetchTicketTypes(); // Refresh list
        } catch (err: any) {
            alert(err.message); // Simple alert for now
        } finally {
            setCreatingType(false);
        }
    };

    const fetchStats = async () => {
        try {
            const result = await api.request<Stats>('/tickets/stats');
            setStats(result);
        } catch (err) {
            console.error('Error fetching stats:', err);
        }
    };

    const fetchTicketTypes = async () => {
        try {
            const types = await api.request<TicketType[]>('/tickets/types');
            setTicketTypes(types);
        } catch (err) {
            console.error('Error fetching ticket types:', err);
        }
    };

    const fetchUsers = async () => {
        try {
            // Fetch users with roles: TRUONG_BCVH, PHO_BCVH, BUU_TA
            const response = await api.request<any[]>('/users');
            const filteredUsers = response.filter((u: any) =>
                ['TRUONG_BCVH', 'PHO_BCVH', 'BUU_TA'].includes(u.role)
            );
            setUsers(filteredUsers);
        } catch (err) {
            console.error('Error fetching users:', err);
        }
    };

    useEffect(() => {
        fetchTickets();
        fetchStats();
        fetchUsers();
        fetchTicketTypes();
        fetchOrganizations();
    }, [statusFilter, priorityFilter, orgFilter, typeFilter, currentPage]);

    const handleCreate = async () => {
        if (!formData.title.trim()) {
            setError('Vui lòng nhập tiêu đề ticket');
            return;
        }
        setSaving(true);
        try {
            const payload: any = {
                title: formData.title,
                description: formData.description,
                priority: formData.priority,
                typeId: formData.typeId || undefined,
            };
            if (formData.assignedToId) {
                payload.assignedToId = formData.assignedToId;
            }
            await api.request('/tickets', {
                method: 'POST',
                body: JSON.stringify(payload),
            });
            setShowCreateModal(false);
            setFormData({ title: '', description: '', priority: 'MEDIUM', assignedToId: '', typeId: '' });
            fetchTickets();
            fetchStats();
        } catch (err: any) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleStatusChange = async (id: string, status: string) => {
        try {
            await api.request(`/tickets/${id}`, {
                method: 'PUT',
                body: JSON.stringify({ status }),
            });
            fetchTickets();
            fetchStats();
        } catch (err: any) {
            setError(err.message);
        }
    };

    const handleUpdateAssignee = async (ticketId: string, assigneeId: string) => {
        try {
            await api.request(`/tickets/${ticketId}`, {
                method: 'PUT',
                body: JSON.stringify({ assignedToId: assigneeId || null }),
            });
            // Update selected ticket locally to reflect change immediately in UI
            if (selectedTicket && selectedTicket.id === ticketId) {
                const user = users.find(u => u.id === assigneeId);
                const updatedTicket = {
                    ...selectedTicket,
                    assignedTo: user ? { id: user.id, fullName: user.fullName } : undefined
                };
                setSelectedTicket(updatedTicket);

                // Also update detailTicket if it exists
                if (detailTicket) {
                    setDetailTicket({
                        ...detailTicket,
                        assignedTo: user ? { id: user.id, fullName: user.fullName } : null
                    });
                }
            }
            fetchTickets();
            fetchStats();
        } catch (err: any) {
            setError(err.message);
        }
    };

    const openDetail = async (ticket: Ticket) => {
        setSelectedTicket(ticket);
        setShowDetailModal(true);
        try {
            const detail = await api.request<any>(`/tickets/${ticket.id}`);
            setDetailTicket(detail);
        } catch (err: any) {
            setError(err.message);
        }
    };

    const handleAddComment = async () => {
        if (!newComment.trim() || !selectedTicket) return;
        setSaving(true);
        try {
            await api.request(`/tickets/${selectedTicket.id}/comments`, {
                method: 'POST',
                body: JSON.stringify({ content: newComment }),
            });
            setNewComment('');
            // Refresh detail
            const detail = await api.request<any>(`/tickets/${selectedTicket.id}`);
            setDetailTicket(detail);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white">Quản lý Ticket</h1>
                    <p className="text-slate-400 mt-1">
                        {stats ? `${stats.total} ticket, ${stats.open} đang mở` : 'Đang tải...'}
                    </p>
                </div>
                <button
                    onClick={() => setShowCreateModal(true)}
                    className="px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition font-medium flex items-center gap-2"
                >
                    <span>+</span> Tạo ticket mới
                </button>
            </div>

            {/* Error */}
            {error && (
                <div className="bg-red-500/20 text-red-400 border border-red-500/50 rounded-lg p-4">
                    {error}
                    <button onClick={() => setError(null)} className="ml-4 underline text-sm">Đóng</button>
                </div>
            )}

            {/* Stats Cards */}
            <div className="grid grid-cols-5 gap-4">
                {[
                    { key: 'open', label: 'Đang mở', value: stats?.open || 0, color: 'bg-blue-500' },
                    { key: 'inProgress', label: 'Đang xử lý', value: stats?.inProgress || 0, color: 'bg-yellow-500' },
                    { key: 'resolved', label: 'Đã giải quyết', value: stats?.resolved || 0, color: 'bg-green-500' },
                    { key: 'urgent', label: 'Khẩn cấp', value: stats?.urgent || 0, color: 'bg-red-500' },
                    { key: 'total', label: 'Tổng cộng', value: stats?.total || 0, color: 'bg-slate-500' },
                ].map((item) => (
                    <div key={item.key} className="bg-slate-800 rounded-xl border border-slate-700 p-4">
                        <div className="flex items-center gap-3">
                            <div className={`w-3 h-3 rounded-full ${item.color}`}></div>
                            <span className="text-slate-400 text-sm">{item.label}</span>
                        </div>
                        <p className="text-2xl font-bold text-white mt-2">{item.value}</p>
                    </div>
                ))}
            </div>

            {/* Filters */}
            <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
                <div className="flex items-center gap-6 flex-wrap">
                    <div className="flex items-center gap-2">
                        <label className="text-slate-400 text-sm">Loại Ticket:</label>
                        <select
                            value={typeFilter}
                            onChange={(e) => { setTypeFilter(e.target.value); setCurrentPage(1); }}
                            className="bg-slate-700 text-white rounded-lg px-4 py-2 border border-slate-600 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                        >
                            <option value="">Tất cả</option>
                            {ticketTypes.map((type) => (
                                <option key={type.id} value={type.id}>{type.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="flex items-center gap-2">
                        <label className="text-slate-400 text-sm">Trạng thái:</label>
                        <select
                            value={statusFilter}
                            onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
                            className="bg-slate-700 text-white rounded-lg px-4 py-2 border border-slate-600 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                        >
                            <option value="">Tất cả</option>
                            {Object.entries(STATUS_CONFIG).map(([key, { label }]) => (
                                <option key={key} value={key}>{label}</option>
                            ))}
                        </select>
                    </div>
                    <div className="flex items-center gap-2">
                        <label className="text-slate-400 text-sm">Độ ưu tiên:</label>
                        <select
                            value={priorityFilter}
                            onChange={(e) => { setPriorityFilter(e.target.value); setCurrentPage(1); }}
                            className="bg-slate-700 text-white rounded-lg px-4 py-2 border border-slate-600 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                        >
                            <option value="">Tất cả</option>
                            {Object.entries(PRIORITY_CONFIG).map(([key, { label }]) => (
                                <option key={key} value={key}>{label}</option>
                            ))}
                        </select>
                    </div>

                    <div className="flex items-center gap-2">
                        <label className="text-slate-400 text-sm">Đơn vị:</label>
                        <select
                            value={orgFilter}
                            onChange={(e) => { setOrgFilter(e.target.value); setCurrentPage(1); }}
                            className="bg-slate-700 text-white rounded-lg px-4 py-2 border border-slate-600 focus:ring-2 focus:ring-amber-500 focus:outline-none max-w-[200px]"
                        >
                            <option value="">Tất cả</option>
                            {organizations.map((org) => (
                                <option key={org.id} value={org.id}>{org.name}</option>
                            ))}
                        </select>
                    </div>

                    <button
                        onClick={fetchTickets}
                        className="p-2 bg-slate-700 text-slate-300 rounded-lg hover:bg-slate-600 hover:text-white transition"
                        title="Tải lại"
                    >
                        🔄
                    </button>
                </div>
            </div>

            {/* Tickets Table */}
            <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
                <table className="w-full">
                    <thead className="bg-slate-700">
                        <tr>
                            <th className="px-4 py-3 text-left text-sm font-medium text-slate-300">Mã ticket</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-slate-300">Tiêu đề</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-slate-300">Loại Ticket</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-slate-300">Người giao</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-slate-300">Người nhận việc</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-slate-300">Độ ưu tiên</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-slate-300">Trạng thái</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-slate-300">Ngày tạo</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-slate-300">Thao tác</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700">
                        {loading ? (
                            <tr>
                                <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                                    <span className="animate-spin mr-2">⏳</span> Đang tải...
                                </td>
                            </tr>
                        ) : tickets.length === 0 ? (
                            <tr>
                                <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                                    Không có ticket nào
                                </td>
                            </tr>
                        ) : (
                            tickets.map((ticket) => (
                                <tr key={ticket.id} className="hover:bg-slate-700/50 transition">
                                    <td className="px-4 py-3 text-amber-400 font-mono text-sm">
                                        {ticket.ticketCode}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div>
                                            <span className="text-white font-medium">{ticket.title}</span>
                                            {ticket._count?.comments ? (
                                                <span className="ml-2 text-slate-400 text-xs">
                                                    💬 {ticket._count.comments}
                                                </span>
                                            ) : null}
                                            {ticket.description && (
                                                <p className="text-slate-400 text-sm truncate max-w-xs">
                                                    {ticket.description}
                                                </p>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-slate-300">
                                        {ticket.type ? (
                                            <span className="px-2 py-1 rounded-full bg-slate-700 text-xs border border-slate-600">
                                                {ticket.type.name}
                                            </span>
                                        ) : (
                                            <span className="text-slate-500 italic text-xs">Phổ thông</span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3 text-slate-300">
                                        {ticket.createdBy?.fullName || '-'}
                                    </td>
                                    <td className="px-4 py-3 text-slate-300">
                                        {ticket.assignedTo ? (
                                            <span className="flex items-center gap-1">
                                                👤 {ticket.assignedTo.fullName}
                                            </span>
                                        ) : (
                                            <span className="text-slate-500 italic">Chưa giao</span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className={`font-medium ${PRIORITY_CONFIG[ticket.priority]?.color}`}>
                                            {PRIORITY_CONFIG[ticket.priority]?.icon} {PRIORITY_CONFIG[ticket.priority]?.label}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <select
                                            value={ticket.status}
                                            onChange={(e) => handleStatusChange(ticket.id, e.target.value)}
                                            className={`text-xs px-2 py-1 rounded-full font-medium ${STATUS_CONFIG[ticket.status]?.bgColor} text-white border-0 cursor-pointer`}
                                        >
                                            {Object.entries(STATUS_CONFIG).map(([key, { label }]) => (
                                                <option key={key} value={key} className="bg-slate-800 text-white">
                                                    {label}
                                                </option>
                                            ))}
                                        </select>
                                    </td>
                                    <td className="px-4 py-3 text-slate-400 text-sm">
                                        {new Date(ticket.createdAt).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                    </td>
                                    <td className="px-4 py-3">
                                        <button
                                            onClick={() => openDetail(ticket)}
                                            className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition text-sm"
                                        >
                                            Chi tiết
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="px-4 py-3 bg-slate-700/50 border-t border-slate-700 flex items-center justify-between">
                        <p className="text-sm text-slate-400">Trang {currentPage} / {totalPages}</p>
                        <div className="flex gap-2">
                            <button
                                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                disabled={currentPage === 1}
                                className="px-3 py-1 bg-slate-600 text-white rounded hover:bg-slate-500 disabled:opacity-50 transition"
                            >
                                ← Trước
                            </button>
                            <button
                                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                                disabled={currentPage === totalPages}
                                className="px-3 py-1 bg-slate-600 text-white rounded hover:bg-slate-500 disabled:opacity-50 transition"
                            >
                                Sau →
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Create Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-slate-800 rounded-xl border border-slate-700 p-6 w-full max-w-lg">
                        <h2 className="text-xl font-bold text-white mb-4">Tạo Ticket Mới</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-slate-400 text-sm mb-1">Tiêu đề *</label>
                                <input
                                    type="text"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    className="w-full bg-slate-700 text-white rounded-lg px-4 py-2 border border-slate-600 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                                    placeholder="Nhập tiêu đề ticket..."
                                />
                            </div>
                            <div>
                                <label className="block text-slate-400 text-sm mb-1">Mô tả</label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    rows={4}
                                    className="w-full bg-slate-700 text-white rounded-lg px-4 py-2 border border-slate-600 focus:ring-2 focus:ring-amber-500 focus:outline-none resize-none"
                                    placeholder="Mô tả chi tiết vấn đề..."
                                />
                            </div>
                            <div>
                                <div className="flex items-center justify-between mb-1">
                                    <label className="block text-slate-400 text-sm">Loại Ticket</label>
                                    <button
                                        type="button"
                                        onClick={() => setShowCreateTypeModal(true)}
                                        className="text-xs text-amber-500 hover:text-amber-400 font-medium"
                                    >
                                        + Thêm loại mới
                                    </button>
                                </div>
                                <select
                                    value={formData.typeId}
                                    onChange={(e) => setFormData({ ...formData, typeId: e.target.value })}
                                    className="w-full bg-slate-700 text-white rounded-lg px-4 py-2 border border-slate-600 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                                >
                                    <option value="">-- Chọn loại ticket --</option>
                                    {ticketTypes.map((type) => (
                                        <option key={type.id} value={type.id}>{type.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-slate-400 text-sm mb-1">Độ ưu tiên</label>
                                <select
                                    value={formData.priority}
                                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                                    className="w-full bg-slate-700 text-white rounded-lg px-4 py-2 border border-slate-600 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                                >
                                    {Object.entries(PRIORITY_CONFIG).map(([key, { label, icon }]) => (
                                        <option key={key} value={key}>{icon} {label}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-slate-400 text-sm mb-1">👤 Giao cho (Tùy chọn)</label>
                                <select
                                    value={formData.assignedToId}
                                    onChange={(e) => setFormData({ ...formData, assignedToId: e.target.value })}
                                    className="w-full bg-slate-700 text-white rounded-lg px-4 py-2 border border-slate-600 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                                >
                                    <option value="">-- Chưa giao --</option>
                                    <optgroup label="Trưởng/Phó BCVH">
                                        {users.filter(u => ['TRUONG_BCVH', 'PHO_BCVH'].includes(u.role)).map((user) => (
                                            <option key={user.id} value={user.id}>
                                                {user.fullName} ({user.role === 'TRUONG_BCVH' ? 'Trưởng' : 'Phó'} - {user.organization?.name})
                                            </option>
                                        ))}
                                    </optgroup>
                                    <optgroup label="Bưu tá">
                                        {users.filter(u => u.role === 'BUU_TA').map((user) => (
                                            <option key={user.id} value={user.id}>
                                                {user.fullName} - {user.organization?.name}
                                            </option>
                                        ))}
                                    </optgroup>
                                </select>
                                <p className="text-xs text-slate-500 mt-1">
                                    Chọn Trưởng/Phó BCVH hoặc Bưu tá để giao nhiệm vụ trực tiếp
                                </p>
                            </div>
                        </div>
                        <div className="flex justify-end gap-3 mt-6">
                            <button
                                onClick={() => setShowCreateModal(false)}
                                className="px-4 py-2 bg-slate-600 text-white rounded-lg hover:bg-slate-500 transition"
                            >
                                Hủy
                            </button>
                            <button
                                onClick={handleCreate}
                                disabled={saving}
                                className="px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition disabled:opacity-50"
                            >
                                {saving ? 'Đang tạo...' : 'Tạo Ticket'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Detail Modal */}
            {showDetailModal && selectedTicket && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 overflow-y-auto py-8">
                    <div className="bg-slate-800 rounded-xl border border-slate-700 p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <div className="flex items-start justify-between mb-4">
                            <div>
                                <span className="text-amber-400 font-mono text-sm">{selectedTicket.ticketCode}</span>
                                <h2 className="text-xl font-bold text-white">{selectedTicket.title}</h2>
                            </div>
                            <button
                                onClick={() => { setShowDetailModal(false); setDetailTicket(null); }}
                                className="text-slate-400 hover:text-white text-2xl"
                            >
                                ×
                            </button>
                        </div>

                        <div className="space-y-4">
                            {/* Info Grid */}
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <span className="text-slate-400">Trạng thái:</span>
                                    <span className={`ml-2 ${STATUS_CONFIG[selectedTicket.status]?.color}`}>
                                        {STATUS_CONFIG[selectedTicket.status]?.label}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-slate-400">Loại:</span>
                                    <span className="ml-2 text-white">
                                        {(detailTicket?.type || selectedTicket?.type)?.name || 'Phổ thông'}
                                    </span>
                                </div>
                                <div>
                                    <div>
                                        <span className={`px-2 py-1 rounded text-xs font-bold ${PRIORITY_CONFIG[(detailTicket || selectedTicket).priority]?.color} border border-current`}>
                                            {PRIORITY_CONFIG[(detailTicket || selectedTicket).priority]?.icon} {PRIORITY_CONFIG[(detailTicket || selectedTicket).priority]?.label}
                                        </span>
                                    </div>
                                </div>
                                <div>
                                    <span className="text-slate-400">Ngày tạo:</span>
                                    <span className="ml-2 text-white">
                                        {new Date(selectedTicket.createdAt).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                </div>
                            </div>

                            <div className="bg-slate-700/30 rounded-lg p-4 mb-6">
                                {detailTicket ? (
                                    <>
                                        <div className="grid grid-cols-2 gap-4 mb-4">
                                            <div>
                                                <p className="text-slate-400 text-sm">Người giao việc</p>
                                                <p className="text-white font-medium">{detailTicket.createdBy?.fullName || selectedTicket.createdBy?.fullName}</p>
                                                <p className="text-slate-500 text-xs">{detailTicket.createdBy?.email}</p>
                                            </div>
                                            <div>
                                                <p className="text-slate-400 text-sm mb-1">Người nhận việc</p>
                                                <select
                                                    value={(detailTicket || selectedTicket).assignedTo?.id || ''}
                                                    onChange={(e) => handleUpdateAssignee((detailTicket || selectedTicket).id, e.target.value)}
                                                    className="w-full bg-slate-600 text-white rounded px-2 py-1 text-sm border border-slate-500 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                                                >
                                                    <option value="">-- Chưa giao --</option>
                                                    <optgroup label="Trưởng/Phó BCVH">
                                                        {users.filter(u => ['TRUONG_BCVH', 'PHO_BCVH'].includes(u.role)).map((user) => (
                                                            <option key={user.id} value={user.id}>
                                                                {user.fullName} ({user.role === 'TRUONG_BCVH' ? 'Trưởng' : 'Phó'} - {user.organization?.name})
                                                            </option>
                                                        ))}
                                                    </optgroup>
                                                    <optgroup label="Bưu tá">
                                                        {users.filter(u => u.role === 'BUU_TA').map((user) => (
                                                            <option key={user.id} value={user.id}>
                                                                {user.fullName} - {user.organization?.name}
                                                            </option>
                                                        ))}
                                                    </optgroup>
                                                </select>
                                            </div>
                                        </div>
                                        <div className="mb-4">
                                            <p className="text-slate-400 text-sm mb-1">Mô tả chi tiết</p>
                                            <p className="text-white whitespace-pre-wrap">{detailTicket.description || selectedTicket.description || 'Không có mô tả'}</p>
                                        </div>
                                        {detailTicket.delivery && (
                                            <div className="p-3 bg-slate-700 rounded border border-slate-600">
                                                <p className="text-slate-400 text-sm">Đơn hàng liên quan</p>
                                                <p className="text-amber-400 font-mono font-bold mt-1">📦 {detailTicket.delivery.trackingId}</p>
                                            </div>
                                        )}
                                    </>
                                ) : (
                                    <div className="text-center py-4 text-slate-400">
                                        <span className="animate-spin mr-2">⏳</span> Đang tải thông tin chi tiết...
                                    </div>
                                )}
                            </div>


                            {/* Comments */}
                            <div>
                                <h4 className="text-slate-400 text-sm mb-2">
                                    Bình luận ({detailTicket?.comments?.length || 0})
                                </h4>
                                <div className="space-y-3 max-h-60 overflow-y-auto">
                                    {detailTicket?.comments?.map((comment: any) => (
                                        <div key={comment.id} className="bg-slate-700/50 rounded-lg p-3">
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="text-amber-400 text-sm font-medium">
                                                    {comment.user?.fullName}
                                                </span>
                                                <span className="text-slate-500 text-xs">
                                                    {new Date(comment.createdAt).toLocaleString('vi-VN')}
                                                </span>
                                            </div>
                                            <p className="text-white text-sm">{comment.content}</p>
                                        </div>
                                    ))}
                                    {(!detailTicket?.comments || detailTicket.comments.length === 0) && (
                                        <p className="text-slate-500 text-sm">Chưa có bình luận</p>
                                    )}
                                </div>

                                {/* Add Comment */}
                                <div className="mt-3 flex gap-2">
                                    <input
                                        type="text"
                                        value={newComment}
                                        onChange={(e) => setNewComment(e.target.value)}
                                        placeholder="Thêm bình luận..."
                                        className="flex-1 bg-slate-700 text-white rounded-lg px-4 py-2 border border-slate-600 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                                        onKeyPress={(e) => e.key === 'Enter' && handleAddComment()}
                                    />
                                    <button
                                        onClick={handleAddComment}
                                        disabled={saving || !newComment.trim()}
                                        className="px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition disabled:opacity-50"
                                    >
                                        Gửi
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            {/* Create Type Modal */}
            {showCreateTypeModal && (
                <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[60]">
                    <div className="bg-slate-800 rounded-xl border border-slate-700 p-6 w-full max-w-sm">
                        <h2 className="text-lg font-bold text-white mb-4">Thêm Loại Ticket Mới</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-slate-400 text-sm mb-1">Tên loại *</label>
                                <input
                                    type="text"
                                    value={newTypeData.name}
                                    onChange={(e) => setNewTypeData({ ...newTypeData, name: e.target.value })}
                                    className="w-full bg-slate-700 text-white rounded-lg px-4 py-2 border border-slate-600 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                                    placeholder="Ví dụ: Đổi trả hàng"
                                />
                            </div>
                            <div>
                                <label className="block text-slate-400 text-sm mb-1">Mô tả</label>
                                <textarea
                                    value={newTypeData.description}
                                    onChange={(e) => setNewTypeData({ ...newTypeData, description: e.target.value })}
                                    rows={3}
                                    className="w-full bg-slate-700 text-white rounded-lg px-4 py-2 border border-slate-600 focus:ring-2 focus:ring-amber-500 focus:outline-none resize-none"
                                    placeholder="Mô tả ngắn gọn..."
                                />
                            </div>
                        </div>
                        <div className="flex justify-end gap-3 mt-6">
                            <button
                                onClick={() => setShowCreateTypeModal(false)}
                                className="px-4 py-2 bg-slate-600 text-white rounded-lg hover:bg-slate-500 transition text-sm"
                            >
                                Hủy
                            </button>
                            <button
                                onClick={handleCreateType}
                                disabled={creatingType || !newTypeData.name.trim()}
                                className="px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition disabled:opacity-50 text-sm"
                            >
                                {creatingType ? 'Đang thêm...' : 'Thêm mới'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
