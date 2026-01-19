'use client';

import { useEffect, useState, useCallback } from 'react';
import api from '@/lib/api';

interface User {
    id: string;
    employeeCode: string;
    fullName: string;
    email: string;
    phone?: string;
    role: string;
    jobTitle?: string;
    isActive: boolean;
    organization?: {
        id: string;
        name: string;
        code: string;
    };
    orgId?: string;
    createdAt: string;
}

interface Organization {
    id: string;
    name: string;
    code: string;
}

interface Toast {
    id: number;
    type: 'success' | 'error' | 'info';
    message: string;
}

const ROLE_LABELS: Record<string, string> = {
    ADMIN: 'Quản trị viên',
    LANH_DAO_TTVH: 'Lãnh đạo TTVH',
    CHUYEN_VIEN_TTVH: 'Chuyên viên TTVH',
    TRUONG_BCVH: 'Trưởng BCVH',
    PHO_BCVH: 'Phó BCVH',
    NVNV_BCP: 'NV Nghiệp vụ BCP',
    BUU_TA: 'Bưu tá',
};

const ITEMS_PER_PAGE = 10;

// Toast Component
function ToastContainer({ toasts, onRemove }: { toasts: Toast[]; onRemove: (id: number) => void }) {
    return (
        <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2">
            {toasts.map(toast => (
                <div
                    key={toast.id}
                    className={`px-4 py-3 rounded-lg shadow-lg flex items-center gap-3 min-w-[300px] animate-slide-in ${toast.type === 'success' ? 'bg-green-600 text-white' :
                        toast.type === 'error' ? 'bg-red-600 text-white' :
                            'bg-blue-600 text-white'
                        }`}
                >
                    <span className="text-lg">
                        {toast.type === 'success' ? '✓' : toast.type === 'error' ? '✕' : 'ℹ'}
                    </span>
                    <span className="flex-1">{toast.message}</span>
                    <button onClick={() => onRemove(toast.id)} className="opacity-70 hover:opacity-100">×</button>
                </div>
            ))}
        </div>
    );
}

// Confirm Modal
function ConfirmModal({ title, message, onConfirm, onCancel }: {
    title: string;
    message: string;
    onConfirm: () => void;
    onCancel: () => void;
}) {
    return (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-slate-800 rounded-xl max-w-md w-full p-6 border border-slate-700 shadow-2xl">
                <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
                <p className="text-slate-400 mb-6">{message}</p>
                <div className="flex justify-end gap-3">
                    <button onClick={onCancel} className="px-4 py-2 text-slate-400 hover:text-white transition">
                        Hủy
                    </button>
                    <button
                        onClick={onConfirm}
                        className="px-6 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg font-medium"
                    >
                        Xác nhận xóa
                    </button>
                </div>
            </div>
        </div>
    );
}
function UserModal({ user, organizations, jobTitles, onClose, onSave, saving }: {
    user: User | null;
    organizations: Organization[];
    jobTitles: string[];
    onClose: () => void;
    onSave: (data: any) => void;
    saving: boolean;
}) {
    // ... (rest of simple state)
    const [formData, setFormData] = useState({
        employeeCode: user?.employeeCode || '',
        fullName: user?.fullName || '',
        email: user?.email || '',
        phone: user?.phone || '',
        role: user?.role || 'BUU_TA',
        orgId: user?.organization?.id || user?.orgId || '',
        jobTitle: user?.jobTitle || '',
        password: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // Create a copy of formData
        const submitData: any = { ...formData };

        // Remove password if not set (for both create and update)
        if (user && !submitData.password) {
            delete submitData.password;
        }

        // Remove immutable fields for update
        if (user) {
            delete submitData.employeeCode;
        }

        onSave(submitData);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-slate-800 rounded-xl max-w-lg w-full p-6 border border-slate-700 shadow-2xl h-[90vh] overflow-y-auto">
                {/* ... header ... */}
                <h3 className="text-xl font-bold text-white mb-6">
                    {user ? 'Chỉnh sửa nhân viên' : 'Thêm nhân viên mới'}
                </h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* ... other fields ... */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-slate-400 text-sm mb-1">Mã nhân viên *</label>
                            <input
                                type="text"
                                required
                                value={formData.employeeCode}
                                onChange={(e) => setFormData({ ...formData, employeeCode: e.target.value })}
                                disabled={!!user}
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-amber-500 focus:outline-none disabled:opacity-50"
                                placeholder="VD: NV001"
                            />
                        </div>
                        <div>
                            <label className="block text-slate-400 text-sm mb-1">Họ và tên *</label>
                            <input
                                type="text"
                                required
                                value={formData.fullName}
                                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-amber-500 focus:outline-none"
                                placeholder="Nguyễn Văn A"
                            />
                        </div>
                        <div>
                            <label className="block text-slate-400 text-sm mb-1">Email *</label>
                            <input
                                type="email"
                                required
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-amber-500 focus:outline-none"
                                placeholder="email@example.com"
                            />
                        </div>
                        <div>
                            <label className="block text-slate-400 text-sm mb-1">Số điện thoại</label>
                            <input
                                type="tel"
                                value={formData.phone}
                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-amber-500 focus:outline-none"
                                placeholder="0909111222"
                            />
                        </div>
                        <div>
                            <label className="block text-slate-400 text-sm mb-1">Chức danh</label>
                            <input
                                list="job-titles"
                                type="text"
                                value={formData.jobTitle}
                                onChange={(e) => setFormData({ ...formData, jobTitle: e.target.value })}
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-amber-500 focus:outline-none"
                                placeholder="VD: Chuyên Viên"
                            />
                            <datalist id="job-titles">
                                {jobTitles.map((title) => (
                                    <option key={title} value={title} />
                                ))}
                            </datalist>
                        </div>
                        <div>
                            <label className="block text-slate-400 text-sm mb-1">Vai trò *</label>
                            <select
                                required
                                value={formData.role}
                                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-amber-500 focus:outline-none"
                            >
                                {Object.entries(ROLE_LABELS).map(([value, label]) => (
                                    <option key={value} value={value}>{label}</option>
                                ))}
                            </select>
                        </div>
                        <div className="col-span-2">
                            <label className="block text-slate-400 text-sm mb-1">Đơn vị *</label>
                            <select
                                required
                                value={formData.orgId}
                                onChange={(e) => setFormData({ ...formData, orgId: e.target.value })}
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-amber-500 focus:outline-none"
                            >
                                <option value="">-- Chọn đơn vị --</option>
                                {organizations.map(org => (
                                    <option key={org.id} value={org.id}>{org.name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="col-span-2">
                            <label className="block text-slate-400 text-sm mb-1">
                                {user ? 'Mật khẩu mới (để trống nếu không đổi)' : 'Mật khẩu *'}
                            </label>
                            <input
                                type="password"
                                required={!user}
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-amber-500 focus:outline-none"
                                placeholder="••••••••"
                            />
                        </div>
                    </div>
                    <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-700">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-slate-400 hover:text-white transition">
                            Hủy
                        </button>
                        <button
                            type="submit"
                            disabled={saving}
                            className="px-6 py-2 bg-amber-500 hover:bg-amber-400 text-white rounded-lg font-medium disabled:opacity-50 flex items-center gap-2"
                        >
                            {saving && <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>}
                            {saving ? 'Đang lưu...' : 'Lưu'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default function UsersPage() {
    const [users, setUsers] = useState<User[]>([]);
    const [organizations, setOrganizations] = useState<Organization[]>([]);
    const [jobTitles, setJobTitles] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const [orgFilter, setOrgFilter] = useState('');
    const [roleFilter, setRoleFilter] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);

    // ... (modal state)
    const [showModal, setShowModal] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [saving, setSaving] = useState(false);
    const [toasts, setToasts] = useState<Toast[]>([]);
    const [confirmModal, setConfirmModal] = useState<{ show: boolean; user: User | null; } | null>(null);

    // ... (toast helpers)
    const showToast = (type: Toast['type'], message: string) => {
        const id = Date.now();
        setToasts(prev => [...prev, { id, type, message }]);
        setTimeout(() => {
            setToasts(prev => prev.filter(t => t.id !== id));
        }, 4000);
    };

    const removeToast = (id: number) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    };

    const fetchData = useCallback(async () => {
        try {
            const [orgs, titles] = await Promise.all([
                api.getOrganizations(),
                api.getJobTitles()
            ]);
            setOrganizations(orgs);
            setJobTitles(titles);
        } catch (error) {
            console.error('Error fetching initial data:', error);
        }
    }, []);

    const fetchUsers = useCallback(async () => {
        setLoading(true);
        try {
            const result = await api.getUsers({
                orgId: orgFilter || undefined,
                role: roleFilter || undefined,
            });
            setUsers(result);
        } catch (error) {
            console.error('Error fetching users:', error);
            showToast('error', 'Không thể tải danh sách nhân viên');
        } finally {
            setLoading(false);
        }
    }, [orgFilter, roleFilter]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    // ... (filter, pagination logic same as before)
    const filteredUsers = users.filter(user => {
        if (!searchTerm) return true;
        const term = searchTerm.toLowerCase();
        return (
            user.fullName.toLowerCase().includes(term) ||
            user.email.toLowerCase().includes(term) ||
            user.employeeCode?.toLowerCase().includes(term) ||
            user.phone?.toLowerCase().includes(term) ||
            user.jobTitle?.toLowerCase().includes(term)
        );
    });

    const totalPages = Math.ceil(filteredUsers.length / ITEMS_PER_PAGE);
    const paginatedUsers = filteredUsers.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE
    );

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, orgFilter, roleFilter]);

    const handleCreateOrUpdate = async (formData: any) => {
        setSaving(true);
        try {
            if (editingUser) {
                await api.request(`/users/${editingUser.id}`, {
                    method: 'PUT',
                    body: JSON.stringify(formData),
                });
                showToast('success', `Đã cập nhật nhân viên "${formData.fullName}" thành công`);
            } else {
                await api.request('/users', {
                    method: 'POST',
                    body: JSON.stringify(formData),
                });
                showToast('success', `Đã thêm nhân viên "${formData.fullName}" thành công`);
            }
            setShowModal(false);
            setEditingUser(null);
            fetchUsers();
            // Refresh job titles to include new one if any
            api.getJobTitles().then(setJobTitles);
        } catch (error: any) {
            showToast('error', error.message || 'Lỗi khi lưu nhân viên');
        } finally {
            setSaving(false);
        }
    };

    // ... (rest of methods: handleDelete, confirmDelete, handleEdit, handleAdd)
    const handleDelete = async (user: User) => {
        setConfirmModal({ show: true, user });
    };

    const confirmDelete = async () => {
        if (!confirmModal?.user) return;
        try {
            await api.request(`/users/${confirmModal.user.id}`, {
                method: 'DELETE',
            });
            showToast('success', `Đã xóa nhân viên "${confirmModal.user.fullName}" thành công`);
            setConfirmModal(null);
            fetchUsers();
        } catch (error: any) {
            showToast('error', error.message || 'Lỗi khi xóa nhân viên');
        }
    };

    const handleEdit = (user: User) => {
        setEditingUser(user);
        setShowModal(true);
    };

    const handleAdd = () => {
        setEditingUser(null);
        setShowModal(true);
    };

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6">
            <ToastContainer toasts={toasts} onRemove={removeToast} />

            {confirmModal?.show && confirmModal.user && (
                <ConfirmModal
                    title="Xác nhận xóa"
                    message={`Bạn có chắc muốn xóa nhân viên "${confirmModal.user.fullName}"? Hành động này không thể hoàn tác.`}
                    onConfirm={confirmDelete}
                    onCancel={() => setConfirmModal(null)}
                />
            )}

            {showModal && (
                <UserModal
                    user={editingUser}
                    organizations={organizations}
                    jobTitles={jobTitles}
                    onClose={() => { setShowModal(false); setEditingUser(null); }}
                    onSave={handleCreateOrUpdate}
                    saving={saving}
                />
            )}

            {/* ... Header, Filters, Table ... */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white">Quản lý Nhân sự</h1>
                    <p className="text-slate-400 mt-1">{filteredUsers.length} nhân viên</p>
                </div>
                <button
                    onClick={handleAdd}
                    className="px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition font-medium flex items-center gap-2"
                >
                    <span>➕</span> Thêm nhân viên
                </button>
            </div>

            <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
                <div className="flex flex-wrap items-center gap-4">
                    <input
                        type="text"
                        placeholder="Tìm kiếm theo tên, email, mã NV, SĐT, chức danh..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="flex-1 min-w-[250px] bg-slate-700 text-white rounded-lg px-4 py-2 border border-slate-600 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                    />
                    <div className="flex items-center gap-2">
                        <label className="text-slate-400 text-sm">Đơn vị:</label>
                        <select
                            value={orgFilter}
                            onChange={(e) => setOrgFilter(e.target.value)}
                            className="bg-slate-700 text-white rounded-lg px-4 py-2 border border-slate-600 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                        >
                            <option value="">Tất cả</option>
                            {organizations.map((org) => (
                                <option key={org.id} value={org.id}>
                                    {org.name}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="flex items-center gap-2">
                        <label className="text-slate-400 text-sm">Vai trò:</label>
                        <select
                            value={roleFilter}
                            onChange={(e) => setRoleFilter(e.target.value)}
                            className="bg-slate-700 text-white rounded-lg px-4 py-2 border border-slate-600 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                        >
                            <option value="">Tất cả</option>
                            {Object.entries(ROLE_LABELS).map(([key, label]) => (
                                <option key={key} value={key}>
                                    {label}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-slate-900/50 border-b border-slate-700">
                            <tr>
                                <th className="px-4 py-3 text-left text-sm font-medium text-slate-400">Họ tên</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-slate-400">Email</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-slate-400">Điện thoại</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-slate-400">Đơn vị</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-slate-400">Chức danh</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-slate-400">Vai trò</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-slate-400">Ngày tạo</th>
                                <th className="px-4 py-3 text-right text-sm font-medium text-slate-400">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-700">
                            {loading ? (
                                <tr>
                                    <td colSpan={8} className="px-4 py-8 text-center">
                                        <div className="flex items-center justify-center gap-2 text-slate-400">
                                            <div className="animate-spin rounded-full h-5 w-5 border-2 border-amber-400 border-t-transparent"></div>
                                            Đang tải...
                                        </div>
                                    </td>
                                </tr>
                            ) : paginatedUsers.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="px-4 py-8 text-center text-slate-400">
                                        Không có nhân viên nào
                                    </td>
                                </tr>
                            ) : (
                                paginatedUsers.map((user) => (
                                    <tr key={user.id} className="hover:bg-slate-700/30 transition">
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 flex items-center justify-center text-white font-medium">
                                                    {user.fullName.charAt(0)}
                                                </div>
                                                <div>
                                                    <span className="text-white font-medium">{user.fullName}</span>
                                                    {user.employeeCode && (
                                                        <p className="text-slate-500 text-xs">{user.employeeCode}</p>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-slate-300">{user.email}</td>
                                        <td className="px-4 py-3 text-slate-300">{user.phone || '-'}</td>
                                        <td className="px-4 py-3">
                                            <span className="px-2 py-1 bg-slate-600 rounded text-sm text-slate-200">
                                                {user.organization?.name || '-'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-slate-300">
                                            {user.jobTitle || '-'}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded text-sm">
                                                {ROLE_LABELS[user.role] || user.role}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-slate-400 text-sm">
                                            {new Date(user.createdAt).toLocaleDateString('vi-VN')}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => handleEdit(user)}
                                                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded text-sm transition"
                                                >
                                                    Sửa
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(user)}
                                                    className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white rounded text-sm transition"
                                                >
                                                    Xóa
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {/* ... pagination logic ... */}
                {totalPages > 1 && (
                    <div className="flex items-center justify-between px-4 py-3 border-t border-slate-700">
                        <div className="text-sm text-slate-400">
                            Hiển thị {(currentPage - 1) * ITEMS_PER_PAGE + 1} - {Math.min(currentPage * ITEMS_PER_PAGE, filteredUsers.length)} / {filteredUsers.length} nhân viên
                        </div>
                        <div className="flex gap-1">
                            {/* ... buttons ... */}
                            <button
                                onClick={() => setCurrentPage(1)}
                                disabled={currentPage === 1}
                                className="px-3 py-1.5 text-sm bg-slate-700 hover:bg-slate-600 text-white rounded disabled:opacity-50 disabled:hover:bg-slate-700"
                            >
                                «
                            </button>
                            <button
                                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                disabled={currentPage === 1}
                                className="px-3 py-1.5 text-sm bg-slate-700 hover:bg-slate-600 text-white rounded disabled:opacity-50 disabled:hover:bg-slate-700"
                            >
                                ‹
                            </button>
                            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                let pageNum;
                                if (totalPages <= 5) {
                                    pageNum = i + 1;
                                } else if (currentPage <= 3) {
                                    pageNum = i + 1;
                                } else if (currentPage >= totalPages - 2) {
                                    pageNum = totalPages - 4 + i;
                                } else {
                                    pageNum = currentPage - 2 + i;
                                }
                                return (
                                    <button
                                        key={pageNum}
                                        onClick={() => setCurrentPage(pageNum)}
                                        className={`px-3 py-1.5 text-sm rounded ${currentPage === pageNum
                                            ? 'bg-amber-500 text-white'
                                            : 'bg-slate-700 hover:bg-slate-600 text-white'
                                            }`}
                                    >
                                        {pageNum}
                                    </button>
                                );
                            })}
                            <button
                                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                disabled={currentPage === totalPages}
                                className="px-3 py-1.5 text-sm bg-slate-700 hover:bg-slate-600 text-white rounded disabled:opacity-50 disabled:hover:bg-slate-700"
                            >
                                ›
                            </button>
                            <button
                                onClick={() => setCurrentPage(totalPages)}
                                disabled={currentPage === totalPages}
                                className="px-3 py-1.5 text-sm bg-slate-700 hover:bg-slate-600 text-white rounded disabled:opacity-50 disabled:hover:bg-slate-700"
                            >
                                »
                            </button>
                        </div>
                    </div>
                )}
            </div>

            <style jsx global>{`
                @keyframes slide-in {
                    from {
                        transform: translateX(100%);
                        opacity: 0;
                    }
                    to {
                        transform: translateX(0);
                        opacity: 1;
                    }
                }
                .animate-slide-in {
                    animation: slide-in 0.3s ease-out;
                }
            `}</style>
        </div>
    );
}
