'use client';
import { useState, useEffect, useCallback } from 'react';
import { api } from '@/lib/api';

interface User {
    id: string;
    employeeCode: string;
    fullName: string;
    email: string;
    phone: string;
    role: string;
    isActive: boolean;
    organization?: { name: string; id: string };
    orgId?: string;
    createdAt: string;
}

interface Toast {
    id: number;
    type: 'success' | 'error' | 'info';
    message: string;
}

const ROLES = [
    { value: 'ADMIN', label: 'Quản trị viên' },
    { value: 'LANH_DAO_TTVH', label: 'Lãnh đạo TTVH' },
    { value: 'CHUYEN_VIEN_TTVH', label: 'Chuyên viên TTVH' },
    { value: 'TRUONG_BCVH', label: 'Trưởng BCVH' },
    { value: 'PHO_BCVH', label: 'Phó BCVH' },
    { value: 'NVNV_BCP', label: 'NV Nghiệp vụ BCP' },
    { value: 'BUU_TA', label: 'Bưu tá' },
];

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

// Confirm Modal Component
function ConfirmModal({ message, onConfirm, onCancel }: {
    message: string;
    onConfirm: () => void;
    onCancel: () => void;
}) {
    return (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-slate-800 rounded-xl max-w-md w-full p-6 border border-slate-700 shadow-2xl">
                <p className="text-white text-lg mb-6">{message}</p>
                <div className="flex justify-end gap-3">
                    <button
                        onClick={onCancel}
                        className="px-4 py-2 text-slate-400 hover:text-white transition"
                    >
                        Hủy
                    </button>
                    <button
                        onClick={onConfirm}
                        className="px-6 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg font-medium"
                    >
                        Xác nhận
                    </button>
                </div>
            </div>
        </div>
    );
}

// Password Input Modal
function PasswordModal({ onSubmit, onCancel }: {
    onSubmit: (password: string) => void;
    onCancel: () => void;
}) {
    const [password, setPassword] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (password.trim()) {
            onSubmit(password);
        }
    };

    return (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-slate-800 rounded-xl max-w-md w-full p-6 border border-slate-700 shadow-2xl">
                <h3 className="text-xl font-bold text-white mb-4">Đặt lại mật khẩu</h3>
                <form onSubmit={handleSubmit}>
                    <input
                        type="password"
                        placeholder="Nhập mật khẩu mới"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none mb-4"
                        autoFocus
                    />
                    <div className="flex justify-end gap-3">
                        <button type="button" onClick={onCancel} className="px-4 py-2 text-slate-400 hover:text-white">
                            Hủy
                        </button>
                        <button
                            type="submit"
                            disabled={!password.trim()}
                            className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium disabled:opacity-50"
                        >
                            Đặt mật khẩu
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

const ITEMS_PER_PAGE = 10;

export default function AccountsPage() {
    const [users, setUsers] = useState<User[]>([]);
    const [orgs, setOrgs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [roleFilter, setRoleFilter] = useState('');
    const [orgFilter, setOrgFilter] = useState('');
    const [currentPage, setCurrentPage] = useState(1);

    // Toast state
    const [toasts, setToasts] = useState<Toast[]>([]);

    // Confirm modal state
    const [confirmModal, setConfirmModal] = useState<{
        show: boolean;
        message: string;
        onConfirm: () => void;
    } | null>(null);

    // Password modal state
    const [passwordModal, setPasswordModal] = useState<{
        show: boolean;
        userId: string;
    } | null>(null);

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

    const fetchUsers = useCallback(async () => {
        setLoading(true);
        try {
            const data = await api.request<User[]>('/users');
            setUsers(data || []);
        } catch (error) {
            console.error('Failed to fetch users:', error);
            showToast('error', 'Không thể tải danh sách tài khoản');
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchOrgs = useCallback(async () => {
        try {
            const data = await api.getOrganizations();
            setOrgs(data || []);
        } catch (error) {
            console.error('Failed to fetch orgs');
        }
    }, []);

    useEffect(() => {
        fetchUsers();
        fetchOrgs();
    }, [fetchUsers]);

    const handleCreateOrUpdate = async (formData: any) => {
        try {
            if (editingUser) {
                // Use PUT method as backend expects
                await api.request(`/users/${editingUser.id}`, {
                    method: 'PUT',
                    body: JSON.stringify(formData),
                });
                showToast('success', `Đã cập nhật tài khoản "${formData.fullName}" thành công`);
            } else {
                await api.request('/users', {
                    method: 'POST',
                    body: JSON.stringify(formData),
                });
                showToast('success', `Đã tạo tài khoản "${formData.fullName}" thành công`);
            }
            setShowModal(false);
            setEditingUser(null);
            fetchUsers();
        } catch (error: any) {
            showToast('error', error.message || 'Lỗi khi lưu tài khoản');
        }
    };

    const handleToggleActive = async (userId: string, currentStatus: boolean, userName: string) => {
        setConfirmModal({
            show: true,
            message: `Bạn có chắc muốn ${currentStatus ? 'vô hiệu hóa' : 'kích hoạt'} tài khoản "${userName}"?`,
            onConfirm: async () => {
                setConfirmModal(null);
                try {
                    // Use dedicated endpoints
                    const endpoint = currentStatus
                        ? `/users/${userId}/deactivate`
                        : `/users/${userId}/activate`;
                    await api.request(endpoint, { method: 'PUT' });
                    showToast('success', `Đã ${currentStatus ? 'vô hiệu hóa' : 'kích hoạt'} tài khoản thành công`);
                    fetchUsers();
                } catch (error: any) {
                    showToast('error', error.message || 'Lỗi khi thay đổi trạng thái');
                }
            }
        });
    };

    const handleResetPassword = async (userId: string) => {
        setPasswordModal({ show: true, userId });
    };

    const handlePasswordSubmit = async (password: string) => {
        if (!passwordModal) return;
        try {
            await api.request(`/users/${passwordModal.userId}/reset-password`, {
                method: 'POST',
                body: JSON.stringify({ password }),
            });
            showToast('success', 'Đã đặt lại mật khẩu thành công');
            setPasswordModal(null);
        } catch (error: any) {
            showToast('error', error.message || 'Lỗi đặt lại mật khẩu');
        }
    };

    const filteredUsers = users.filter(user => {
        const matchesSearch = !searchTerm ||
            user.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.employeeCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.email?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesRole = !roleFilter || user.role === roleFilter;
        const matchesOrg = !orgFilter || user.organization?.id === orgFilter || user.orgId === orgFilter;
        return matchesSearch && matchesRole && matchesOrg;
    });

    // Pagination
    const totalPages = Math.ceil(filteredUsers.length / ITEMS_PER_PAGE);
    const paginatedUsers = filteredUsers.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE
    );

    // Reset page when filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, roleFilter, orgFilter]);

    return (
        <div className="p-6 max-w-7xl mx-auto">
            {/* Toast Notifications */}
            <ToastContainer toasts={toasts} onRemove={removeToast} />

            {/* Confirm Modal */}
            {confirmModal?.show && (
                <ConfirmModal
                    message={confirmModal.message}
                    onConfirm={confirmModal.onConfirm}
                    onCancel={() => setConfirmModal(null)}
                />
            )}

            {/* Password Modal */}
            {passwordModal?.show && (
                <PasswordModal
                    onSubmit={handlePasswordSubmit}
                    onCancel={() => setPasswordModal(null)}
                />
            )}

            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-white">Khai báo Tài khoản</h1>
                    <p className="text-slate-400 text-sm mt-1">Quản lý tài khoản người dùng hệ thống</p>
                </div>
                <button
                    onClick={() => { setEditingUser(null); setShowModal(true); }}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium flex items-center gap-2"
                >
                    <span>➕</span> Tạo tài khoản
                </button>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-4 mb-6">
                <input
                    type="text"
                    placeholder="Tìm kiếm theo tên, mã NV, email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="flex-1 min-w-[250px] bg-slate-800 border border-slate-700 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
                <select
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    className="bg-slate-800 border border-slate-700 text-white rounded-lg px-4 py-2"
                >
                    <option value="">Tất cả vai trò</option>
                    {ROLES.map(r => (
                        <option key={r.value} value={r.value}>{r.label}</option>
                    ))}
                </select>
                <select
                    value={orgFilter}
                    onChange={(e) => setOrgFilter(e.target.value)}
                    className="bg-slate-800 border border-slate-700 text-white rounded-lg px-4 py-2"
                >
                    <option value="">Tất cả đơn vị</option>
                    {orgs.map(org => (
                        <option key={org.id} value={org.id}>{org.name}</option>
                    ))}
                </select>
            </div>

            {/* Users Table */}
            <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-900/50 text-slate-400 text-sm border-b border-slate-700">
                                <th className="p-4 font-medium">Nhân viên</th>
                                <th className="p-4 font-medium">Email / SĐT</th>
                                <th className="p-4 font-medium">Vai trò</th>
                                <th className="p-4 font-medium">Đơn vị</th>
                                <th className="p-4 font-medium text-center">Trạng thái</th>
                                <th className="p-4 font-medium text-right">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-700">
                            {loading ? (
                                <tr>
                                    <td colSpan={6} className="p-8 text-center text-slate-500">
                                        <div className="flex justify-center items-center gap-2">
                                            <div className="animate-spin rounded-full h-5 w-5 border-2 border-blue-400 border-t-transparent"></div>
                                            Đang tải...
                                        </div>
                                    </td>
                                </tr>
                            ) : paginatedUsers.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="p-8 text-center text-slate-500">Không có dữ liệu</td>
                                </tr>
                            ) : (
                                paginatedUsers.map(user => (
                                    <tr key={user.id} className="hover:bg-slate-700/30 transition-colors">
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold">
                                                    {user.fullName.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="text-white font-medium">{user.fullName}</p>
                                                    <p className="text-slate-500 text-xs">{user.employeeCode}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <p className="text-white text-sm">{user.email || '-'}</p>
                                            <p className="text-slate-500 text-xs">{user.phone || '-'}</p>
                                        </td>
                                        <td className="p-4">
                                            <span className="px-2 py-1 rounded text-xs bg-blue-500/20 text-blue-400">
                                                {ROLES.find(r => r.value === user.role)?.label || user.role}
                                            </span>
                                        </td>
                                        <td className="p-4 text-slate-300 text-sm">
                                            {user.organization?.name || '-'}
                                        </td>
                                        <td className="p-4 text-center">
                                            <span className={`px-2 py-1 rounded text-xs ${user.isActive
                                                ? 'bg-green-500/20 text-green-400'
                                                : 'bg-red-500/20 text-red-400'
                                                }`}>
                                                {user.isActive ? 'Hoạt động' : 'Vô hiệu'}
                                            </span>
                                        </td>
                                        <td className="p-4 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => { setEditingUser(user); setShowModal(true); }}
                                                    className="px-3 py-1.5 text-sm bg-slate-700 hover:bg-slate-600 text-white rounded transition"
                                                    title="Chỉnh sửa"
                                                >
                                                    ✏️ Sửa
                                                </button>
                                                <button
                                                    onClick={() => handleResetPassword(user.id)}
                                                    className="px-3 py-1.5 text-sm bg-amber-600/20 hover:bg-amber-600/30 text-amber-400 rounded transition"
                                                    title="Đặt lại mật khẩu"
                                                >
                                                    🔑
                                                </button>
                                                <button
                                                    onClick={() => handleToggleActive(user.id, user.isActive, user.fullName)}
                                                    className={`px-3 py-1.5 text-sm rounded transition ${user.isActive
                                                        ? 'bg-red-600/20 hover:bg-red-600/30 text-red-400'
                                                        : 'bg-green-600/20 hover:bg-green-600/30 text-green-400'
                                                        }`}
                                                    title={user.isActive ? 'Vô hiệu hóa' : 'Kích hoạt'}
                                                >
                                                    {user.isActive ? '🔒' : '🔓'}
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
                {totalPages > 1 && (
                    <div className="flex items-center justify-between px-4 py-3 border-t border-slate-700">
                        <div className="text-sm text-slate-400">
                            Hiển thị {(currentPage - 1) * ITEMS_PER_PAGE + 1} - {Math.min(currentPage * ITEMS_PER_PAGE, filteredUsers.length)} / {filteredUsers.length} tài khoản
                        </div>
                        <div className="flex gap-1">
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
                                                ? 'bg-blue-600 text-white'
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

            {/* Modal */}
            {showModal && (
                <AccountModal
                    user={editingUser}
                    onClose={() => { setShowModal(false); setEditingUser(null); }}
                    onSave={handleCreateOrUpdate}
                    onToast={showToast}
                />
            )}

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

// Account Modal Component
function AccountModal({ user, onClose, onSave, onToast }: {
    user: User | null;
    onClose: () => void;
    onSave: (data: any) => void;
    onToast: (type: 'success' | 'error' | 'info', message: string) => void;
}) {
    const [formData, setFormData] = useState({
        employeeCode: user?.employeeCode || '',
        fullName: user?.fullName || '',
        email: user?.email || '',
        phone: user?.phone || '',
        role: user?.role || 'BUU_TA',
        password: '',
        orgId: user?.organization?.id || user?.orgId || '',
    });
    const [orgs, setOrgs] = useState<any[]>([]);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const fetchOrgs = async () => {
            try {
                const data = await api.getOrganizations();
                setOrgs(data || []);
            } catch (error) {
                console.error('Failed to fetch orgs');
                onToast('error', 'Không thể tải danh sách đơn vị');
            }
        };
        fetchOrgs();
    }, [onToast]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        const submitData = { ...formData };
        if (user && !submitData.password) {
            delete (submitData as any).password;
        }
        await onSave(submitData);
        setSaving(false);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-slate-800 rounded-xl max-w-lg w-full p-6 border border-slate-700 shadow-2xl">
                <h3 className="text-xl font-bold text-white mb-6">
                    {user ? 'Chỉnh sửa tài khoản' : 'Tạo tài khoản mới'}
                </h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-slate-400 text-sm mb-1">Mã nhân viên</label>
                            <input
                                type="text"
                                required
                                value={formData.employeeCode}
                                onChange={(e) => setFormData({ ...formData, employeeCode: e.target.value })}
                                disabled={!!user}
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none disabled:opacity-50"
                            />
                        </div>
                        <div>
                            <label className="block text-slate-400 text-sm mb-1">Họ tên</label>
                            <input
                                type="text"
                                required
                                value={formData.fullName}
                                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-slate-400 text-sm mb-1">Email</label>
                            <input
                                type="email"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-slate-400 text-sm mb-1">Số điện thoại</label>
                            <input
                                type="tel"
                                value={formData.phone}
                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-slate-400 text-sm mb-1">Vai trò</label>
                            <select
                                required
                                value={formData.role}
                                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            >
                                {ROLES.map(r => (
                                    <option key={r.value} value={r.value}>{r.label}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-slate-400 text-sm mb-1">Đơn vị</label>
                            <select
                                required
                                value={formData.orgId}
                                onChange={(e) => setFormData({ ...formData, orgId: e.target.value })}
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            >
                                <option value="">-- Chọn đơn vị --</option>
                                {orgs.map(org => (
                                    <option key={org.id} value={org.id}>{org.name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="col-span-2">
                            <label className="block text-slate-400 text-sm mb-1">
                                {user ? 'Mật khẩu mới (để trống nếu không đổi)' : 'Mật khẩu'}
                            </label>
                            <input
                                type="password"
                                required={!user}
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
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
                            className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium disabled:opacity-50 flex items-center gap-2"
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
