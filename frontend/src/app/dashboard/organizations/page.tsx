'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';

interface Organization {
    id: string;
    name: string;
    code: string;
    orgType: 'TTVH' | 'BCVH' | 'BCP';
    parentId?: string;
    parent?: Organization;
    children?: Organization[];
    address?: string;
    phone?: string;
    latitude?: number;
    longitude?: number;
    _count?: { users: number; deliveries?: number; zones?: number };
}

interface User {
    id: string;
    role: string;
    orgId?: string;
    organization?: { id: string; orgType: string; parentId?: string };
}

const ORG_TYPE_CONFIG: Record<string, { label: string; color: string; bgColor: string; icon: string }> = {
    TTVH: { label: 'Trung tâm Vận hành', color: 'text-amber-400', bgColor: 'bg-amber-500', icon: '🏛️' },
    BCVH: { label: 'Bưu cục Vận hành', color: 'text-blue-400', bgColor: 'bg-blue-500', icon: '📮' },
    BCP: { label: 'Bưu cục Phát', color: 'text-green-400', bgColor: 'bg-green-500', icon: '📦' },
};

export default function OrganizationsPage() {
    const [organizations, setOrganizations] = useState<Organization[]>([]);
    const [hierarchy, setHierarchy] = useState<Organization[]>([]);
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState<'list' | 'tree'>('tree');
    const [typeFilter, setTypeFilter] = useState('');
    const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());
    const [currentUser, setCurrentUser] = useState<User | null>(null);

    // Modal states
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [selectedOrg, setSelectedOrg] = useState<Organization | null>(null);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    // Confirm modal state
    const [confirmModal, setConfirmModal] = useState<{
        show: boolean;
        title: string;
        message: string;
        type: 'danger' | 'warning' | 'info';
        onConfirm: () => void;
    }>({ show: false, title: '', message: '', type: 'danger', onConfirm: () => { } });

    // Form state
    const [formData, setFormData] = useState({
        code: '',
        name: '',
        orgType: 'BCVH' as string,
        parentId: '',
        address: '',
        phone: '',
        latitude: '',
        longitude: '',
    });

    // Check if user is admin (can see all)
    const isAdmin = currentUser?.role === 'ADMIN' || currentUser?.role === 'LANH_DAO_TTVH';

    // Get user's TTVH ID
    const getUserTTVHId = (): string | null => {
        if (!currentUser?.organization) return null;
        if (currentUser.organization.orgType === 'TTVH') return currentUser.organization.id;
        if (currentUser.organization.parentId) return currentUser.organization.parentId;
        return null;
    };

    const fetchData = async () => {
        setLoading(true);
        try {
            // Get current user first
            const user = await api.getProfile();
            setCurrentUser(user);

            const [orgs, tree] = await Promise.all([
                api.getOrganizations(typeFilter || undefined),
                api.getOrganizationHierarchy(),
            ]);

            // Filter by user's TTVH if not admin
            const userTTVH = user.organization?.orgType === 'TTVH' ? user.organization.id : user.organization?.parentId;
            const isUserAdmin = user.role === 'ADMIN' || user.role === 'LANH_DAO_TTVH';

            const filterByTTVH = (items: Organization[]): Organization[] => {
                if (isUserAdmin) return items;
                return items.filter(o => {
                    if (o.orgType === 'TTVH') return o.id === userTTVH;
                    if (o.orgType === 'BCVH') return o.parentId === userTTVH;
                    if (o.orgType === 'BCP') {
                        const parent = orgs.find(p => p.id === o.parentId);
                        return parent?.parentId === userTTVH;
                    }
                    return false;
                });
            };

            const filterTreeByTTVH = (items: Organization[]): Organization[] => {
                if (isUserAdmin) return items;
                return items.filter(o => o.id === userTTVH).map(o => ({
                    ...o,
                    children: o.children || []
                }));
            };

            setOrganizations(filterByTTVH(orgs));
            setHierarchy(filterTreeByTTVH(tree));

            // Expand all by default
            const allIds = new Set<string>();
            const collectIds = (items: Organization[]) => {
                items.forEach((o) => {
                    allIds.add(o.id);
                    if (o.children) collectIds(o.children);
                });
            };
            collectIds(filterTreeByTTVH(tree));
            setExpandedNodes(allIds);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [typeFilter]);

    const toggleNode = (id: string) => {
        setExpandedNodes((prev) => {
            const next = new Set(prev);
            if (next.has(id)) {
                next.delete(id);
            } else {
                next.add(id);
            }
            return next;
        });
    };

    const openCreate = () => {
        setFormData({ code: '', name: '', orgType: 'BCVH', parentId: '', address: '', phone: '', latitude: '', longitude: '' });
        setShowCreateModal(true);
    };

    const openEdit = (org: Organization) => {
        setSelectedOrg(org);
        setFormData({
            code: org.code,
            name: org.name,
            orgType: org.orgType,
            parentId: org.parentId || '',
            address: org.address || '',
            phone: org.phone || '',
            latitude: org.latitude?.toString() || '',
            longitude: org.longitude?.toString() || '',
        });
        setShowEditModal(true);
    };

    const openDetail = (org: Organization) => {
        setSelectedOrg(org);
        setShowDetailModal(true);
    };

    const handleCreate = async () => {
        if (!formData.code.trim() || !formData.name.trim()) {
            setError('Vui lòng nhập mã và tên đơn vị');
            return;
        }
        // Validate parent based on org type
        if (formData.orgType === 'BCVH' && !formData.parentId) {
            setError('Bưu cục Vận hành phải chọn Trung tâm Vận hành làm đơn vị cha');
            return;
        }
        if (formData.orgType === 'BCP' && !formData.parentId) {
            setError('Bưu cục Phát phải chọn Bưu cục Vận hành làm đơn vị cha');
            return;
        }
        setSaving(true);
        try {
            const payload = {
                ...formData,
                latitude: formData.latitude ? parseFloat(formData.latitude) : undefined,
                longitude: formData.longitude ? parseFloat(formData.longitude) : undefined,
            };
            await api.request('/organizations', {
                method: 'POST',
                body: JSON.stringify(payload),
            });
            setShowCreateModal(false);
            fetchData();
        } catch (err: any) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleUpdate = async () => {
        if (!selectedOrg || !formData.name.trim()) {
            setError('Vui lòng nhập tên đơn vị');
            return;
        }
        setSaving(true);
        try {
            await api.request(`/organizations/${selectedOrg.id}`, {
                method: 'PUT',
                body: JSON.stringify({
                    name: formData.name,
                    address: formData.address,
                    phone: formData.phone,
                    latitude: formData.latitude ? parseFloat(formData.latitude) : undefined,
                    longitude: formData.longitude ? parseFloat(formData.longitude) : undefined,
                }),
            });
            setShowEditModal(false);
            setSelectedOrg(null);
            fetchData();
        } catch (err: any) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const showConfirm = (title: string, message: string, onConfirm: () => void, type: 'danger' | 'warning' | 'info' = 'danger') => {
        setConfirmModal({ show: true, title, message, type, onConfirm });
    };

    const closeConfirm = () => {
        setConfirmModal({ ...confirmModal, show: false });
    };

    const showSuccessToast = (message: string) => {
        setSuccess(message);
        setTimeout(() => setSuccess(null), 3000);
    };

    const handleDeleteClick = (org: Organization) => {
        showConfirm(
            'Xóa Đơn vị',
            `Bạn có chắc chắn muốn xóa đơn vị "${org.name}" (${org.code})?\n\nLưu ý: Thao tác này không thể hoàn tác.`,
            async () => {
                closeConfirm();
                try {
                    await api.request(`/organizations/${org.id}`, { method: 'DELETE' });
                    showSuccessToast(`Đã xóa đơn vị "${org.name}" thành công!`);
                    fetchData();
                } catch (err: any) {
                    setError(err.message);
                }
            },
            'danger'
        );
    };

    // Get parent options based on selected org type
    const getParentOptions = (): Organization[] => {
        const result: Organization[] = [];
        const flatten = (items: Organization[]) => {
            items.forEach((o) => {
                result.push(o);
                if (o.children) flatten(o.children);
            });
        };
        flatten(hierarchy);

        // Filter based on orgType
        if (formData.orgType === 'BCVH') {
            // BCVH can only have TTVH as parent
            return result.filter(o => o.orgType === 'TTVH');
        }
        if (formData.orgType === 'BCP') {
            // BCP can only have BCVH as parent
            return result.filter(o => o.orgType === 'BCVH');
        }
        // TTVH has no parent
        return [];
    };

    // Auto-select parent when type changes
    const handleOrgTypeChange = (newType: string) => {
        const options = hierarchy;
        let defaultParent = '';

        if (newType === 'BCVH') {
            // Auto-select first TTVH or user's TTVH
            const ttvhList = options.filter(o => o.orgType === 'TTVH');
            if (!isAdmin && currentUser?.organization) {
                const userTTVH = currentUser.organization.orgType === 'TTVH'
                    ? currentUser.organization.id
                    : currentUser.organization.parentId;
                if (userTTVH) defaultParent = userTTVH;
            } else if (ttvhList.length === 1) {
                defaultParent = ttvhList[0].id;
            }
        } else if (newType === 'BCP') {
            // Find BCVHs
            const bcvhList: Organization[] = [];
            options.forEach(ttvh => {
                if (ttvh.children) bcvhList.push(...ttvh.children.filter(c => c.orgType === 'BCVH'));
            });
            if (bcvhList.length === 1) {
                defaultParent = bcvhList[0].id;
            }
        }

        setFormData({ ...formData, orgType: newType, parentId: defaultParent });
    };

    const renderTreeNode = (org: Organization, level: number = 0) => {
        const hasChildren = org.children && org.children.length > 0;
        const isExpanded = expandedNodes.has(org.id);
        const config = ORG_TYPE_CONFIG[org.orgType] || ORG_TYPE_CONFIG.BCVH;

        return (
            <div key={org.id}>
                <div
                    className={`flex items-center gap-3 py-3 px-4 hover:bg-slate-700/50 transition border-l-4 ${config.bgColor.replace('bg-', 'border-')}`}
                    style={{ paddingLeft: `${level * 24 + 16}px` }}
                >
                    {hasChildren ? (
                        <button onClick={() => toggleNode(org.id)} className="text-slate-400 w-4 hover:text-white">
                            {isExpanded ? '▼' : '►'}
                        </button>
                    ) : (
                        <span className="w-4" />
                    )}

                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${config.bgColor}`}>
                        <span className="text-white">{config.icon}</span>
                    </div>

                    <div className="flex-1 cursor-pointer" onClick={() => openDetail(org)}>
                        <div className="flex items-center gap-2">
                            <span className="text-white font-medium">{org.name}</span>
                            <span className="text-xs px-2 py-0.5 rounded bg-slate-600 text-slate-300">
                                {org.code}
                            </span>
                        </div>
                        <p className="text-slate-400 text-sm">
                            {config.label}
                            {org._count?.users !== undefined && (
                                <span className="ml-2">• {org._count.users} nhân viên</span>
                            )}
                        </p>
                    </div>

                    <div className="flex gap-2">
                        <button
                            onClick={() => openDetail(org)}
                            className="px-3 py-1 bg-slate-600 text-white rounded hover:bg-slate-500 transition text-sm"
                        >
                            Chi tiết
                        </button>
                        <button
                            onClick={() => openEdit(org)}
                            className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition text-sm"
                        >
                            Sửa
                        </button>
                        <button
                            onClick={() => handleDeleteClick(org)}
                            className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 transition text-sm"
                        >
                            Xóa
                        </button>
                    </div>
                </div>

                {hasChildren && isExpanded && (
                    <div>
                        {org.children!.map((child) => renderTreeNode(child, level + 1))}
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white">Quản lý Đơn vị</h1>
                    <p className="text-slate-400 mt-1">{organizations.length} đơn vị</p>
                </div>
                <button
                    onClick={openCreate}
                    className="px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition font-medium flex items-center gap-2"
                >
                    <span>+</span> Thêm đơn vị
                </button>
            </div>

            {/* Error */}
            {error && (
                <div className="bg-red-500/20 text-red-400 border border-red-500/50 rounded-lg p-4">
                    {error}
                    <button onClick={() => setError(null)} className="ml-4 underline text-sm">Đóng</button>
                </div>
            )}

            {/* Filters & View Mode */}
            <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <label className="text-slate-400 text-sm">Loại:</label>
                        <select
                            value={typeFilter}
                            onChange={(e) => setTypeFilter(e.target.value)}
                            className="bg-slate-700 text-white rounded-lg px-4 py-2 border border-slate-600 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                        >
                            <option value="">Tất cả</option>
                            {Object.entries(ORG_TYPE_CONFIG).map(([key, { label }]) => (
                                <option key={key} value={key}>{label}</option>
                            ))}
                        </select>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setViewMode('tree')}
                            className={`px-4 py-2 rounded-lg transition ${viewMode === 'tree' ? 'bg-amber-500 text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}
                        >
                            🌳 Cây
                        </button>
                        <button
                            onClick={() => setViewMode('list')}
                            className={`px-4 py-2 rounded-lg transition ${viewMode === 'list' ? 'bg-amber-500 text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}
                        >
                            📋 Danh sách
                        </button>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
                {loading ? (
                    <div className="flex items-center justify-center py-16">
                        <div className="flex items-center gap-2 text-slate-400">
                            <span className="animate-spin">⏳</span> Đang tải...
                        </div>
                    </div>
                ) : viewMode === 'tree' ? (
                    <div className="divide-y divide-slate-700">
                        {hierarchy.length === 0 ? (
                            <div className="py-16 text-center text-slate-400">Không có đơn vị nào</div>
                        ) : (
                            hierarchy.map((org) => renderTreeNode(org))
                        )}
                    </div>
                ) : (
                    <table className="w-full">
                        <thead className="bg-slate-700">
                            <tr>
                                <th className="px-4 py-3 text-left text-sm font-medium text-slate-300">Tên đơn vị</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-slate-300">Mã</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-slate-300">Loại</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-slate-300">Đơn vị cha</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-slate-300">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-700">
                            {organizations.map((org) => {
                                const config = ORG_TYPE_CONFIG[org.orgType] || ORG_TYPE_CONFIG.BCVH;
                                return (
                                    <tr key={org.id} className="hover:bg-slate-700/50 transition">
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${config.bgColor}/20 ${config.color}`}>
                                                    {config.icon}
                                                </div>
                                                <span className="text-white font-medium">{org.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-slate-300 font-mono">{org.code}</td>
                                        <td className="px-4 py-3">
                                            <span className={`px-2 py-1 rounded text-sm ${config.bgColor}/20 ${config.color}`}>
                                                {org.orgType}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-slate-400">{org.parent?.name || '-'}</td>
                                        <td className="px-4 py-3">
                                            <div className="flex gap-2">
                                                <button onClick={() => openEdit(org)} className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition text-sm">
                                                    Sửa
                                                </button>
                                                <button onClick={() => handleDeleteClick(org)} className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 transition text-sm">
                                                    Xóa
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Legend */}
            <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
                <h4 className="text-sm text-slate-400 mb-3">Chú thích</h4>
                <div className="flex gap-6">
                    {Object.entries(ORG_TYPE_CONFIG).map(([key, { label, bgColor }]) => (
                        <div key={key} className="flex items-center gap-2">
                            <div className={`w-4 h-4 rounded ${bgColor}`}></div>
                            <span className="text-slate-300 text-sm">{label}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Create Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 overflow-y-auto py-8">
                    <div className="bg-slate-800 rounded-xl border border-slate-700 p-6 w-full max-w-lg">
                        <h2 className="text-xl font-bold text-white mb-4">Thêm Đơn vị Mới</h2>
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-slate-400 text-sm mb-1">Mã đơn vị *</label>
                                    <input
                                        type="text"
                                        value={formData.code}
                                        onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                                        className="w-full bg-slate-700 text-white rounded-lg px-4 py-2 border border-slate-600 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                                        placeholder="VD: BCP-XYZ"
                                    />
                                </div>
                                <div>
                                    <label className="block text-slate-400 text-sm mb-1">Loại đơn vị *</label>
                                    <select
                                        value={formData.orgType}
                                        onChange={(e) => handleOrgTypeChange(e.target.value)}
                                        className="w-full bg-slate-700 text-white rounded-lg px-4 py-2 border border-slate-600 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                                    >
                                        {Object.entries(ORG_TYPE_CONFIG).map(([key, { label }]) => (
                                            <option key={key} value={key}>{label}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-slate-400 text-sm mb-1">Tên đơn vị *</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full bg-slate-700 text-white rounded-lg px-4 py-2 border border-slate-600 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                                    placeholder="Nhập tên đơn vị..."
                                />
                            </div>
                            {formData.orgType !== 'TTVH' && (
                                <div>
                                    <label className="block text-slate-400 text-sm mb-1">
                                        Đơn vị cha * {formData.orgType === 'BCVH' ? '(Chọn TTVH)' : '(Chọn BCVH)'}
                                    </label>
                                    <select
                                        value={formData.parentId}
                                        onChange={(e) => setFormData({ ...formData, parentId: e.target.value })}
                                        className="w-full bg-slate-700 text-white rounded-lg px-4 py-2 border border-slate-600 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                                    >
                                        <option value="">-- Chọn đơn vị cha --</option>
                                        {getParentOptions().map((o) => (
                                            <option key={o.id} value={o.id}>{o.name} ({o.code})</option>
                                        ))}
                                    </select>
                                </div>
                            )}
                            <div>
                                <label className="block text-slate-400 text-sm mb-1">Địa chỉ</label>
                                <input
                                    type="text"
                                    value={formData.address}
                                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                    className="w-full bg-slate-700 text-white rounded-lg px-4 py-2 border border-slate-600 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                                    placeholder="Địa chỉ đơn vị..."
                                />
                            </div>
                            <div>
                                <label className="block text-slate-400 text-sm mb-1">Số điện thoại</label>
                                <input
                                    type="text"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    className="w-full bg-slate-700 text-white rounded-lg px-4 py-2 border border-slate-600 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                                    placeholder="Số điện thoại..."
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-slate-400 text-sm mb-1">📍 Vĩ độ (Latitude)</label>
                                    <input
                                        type="number"
                                        step="0.000001"
                                        value={formData.latitude}
                                        onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                                        className="w-full bg-slate-700 text-white rounded-lg px-4 py-2 border border-slate-600 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                                        placeholder="VD: 11.3103"
                                    />
                                </div>
                                <div>
                                    <label className="block text-slate-400 text-sm mb-1">📍 Kinh độ (Longitude)</label>
                                    <input
                                        type="number"
                                        step="0.000001"
                                        value={formData.longitude}
                                        onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                                        className="w-full bg-slate-700 text-white rounded-lg px-4 py-2 border border-slate-600 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                                        placeholder="VD: 106.0981"
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="flex justify-end gap-3 mt-6">
                            <button onClick={() => setShowCreateModal(false)} className="px-4 py-2 bg-slate-600 text-white rounded-lg hover:bg-slate-500 transition">
                                Hủy
                            </button>
                            <button onClick={handleCreate} disabled={saving} className="px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition disabled:opacity-50">
                                {saving ? 'Đang tạo...' : 'Tạo Đơn vị'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Edit Modal */}
            {showEditModal && selectedOrg && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 overflow-y-auto py-8">
                    <div className="bg-slate-800 rounded-xl border border-slate-700 p-6 w-full max-w-lg">
                        <h2 className="text-xl font-bold text-white mb-4">Chỉnh sửa Đơn vị</h2>
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-slate-400 text-sm mb-1">Mã đơn vị</label>
                                    <input
                                        type="text"
                                        value={formData.code}
                                        disabled
                                        className="w-full bg-slate-600 text-slate-400 rounded-lg px-4 py-2 border border-slate-600 cursor-not-allowed"
                                    />
                                </div>
                                <div>
                                    <label className="block text-slate-400 text-sm mb-1">Loại</label>
                                    <input
                                        type="text"
                                        value={ORG_TYPE_CONFIG[formData.orgType]?.label || formData.orgType}
                                        disabled
                                        className="w-full bg-slate-600 text-slate-400 rounded-lg px-4 py-2 border border-slate-600 cursor-not-allowed"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-slate-400 text-sm mb-1">Tên đơn vị *</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full bg-slate-700 text-white rounded-lg px-4 py-2 border border-slate-600 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-slate-400 text-sm mb-1">Địa chỉ</label>
                                <input
                                    type="text"
                                    value={formData.address}
                                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                    className="w-full bg-slate-700 text-white rounded-lg px-4 py-2 border border-slate-600 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-slate-400 text-sm mb-1">Số điện thoại</label>
                                <input
                                    type="text"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    className="w-full bg-slate-700 text-white rounded-lg px-4 py-2 border border-slate-600 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-slate-400 text-sm mb-1">📍 Vĩ độ (Latitude)</label>
                                    <input
                                        type="number"
                                        step="0.000001"
                                        value={formData.latitude}
                                        onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                                        className="w-full bg-slate-700 text-white rounded-lg px-4 py-2 border border-slate-600 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                                        placeholder="VD: 11.3103"
                                    />
                                </div>
                                <div>
                                    <label className="block text-slate-400 text-sm mb-1">📍 Kinh độ (Longitude)</label>
                                    <input
                                        type="number"
                                        step="0.000001"
                                        value={formData.longitude}
                                        onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                                        className="w-full bg-slate-700 text-white rounded-lg px-4 py-2 border border-slate-600 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                                        placeholder="VD: 106.0981"
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="flex justify-end gap-3 mt-6">
                            <button onClick={() => { setShowEditModal(false); setSelectedOrg(null); }} className="px-4 py-2 bg-slate-600 text-white rounded-lg hover:bg-slate-500 transition">
                                Hủy
                            </button>
                            <button onClick={handleUpdate} disabled={saving} className="px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition disabled:opacity-50">
                                {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Detail Modal */}
            {showDetailModal && selectedOrg && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-slate-800 rounded-xl border border-slate-700 p-6 w-full max-w-lg">
                        <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${ORG_TYPE_CONFIG[selectedOrg.orgType]?.bgColor || 'bg-slate-600'}`}>
                                    <span className="text-xl text-white">{ORG_TYPE_CONFIG[selectedOrg.orgType]?.icon || '🏢'}</span>
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-white">{selectedOrg.name}</h2>
                                    <span className="text-slate-400 text-sm">{selectedOrg.code}</span>
                                </div>
                            </div>
                            <button onClick={() => { setShowDetailModal(false); setSelectedOrg(null); }} className="text-slate-400 hover:text-white text-2xl">×</button>
                        </div>

                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <span className="text-slate-400">Loại đơn vị:</span>
                                    <span className={`ml-2 ${ORG_TYPE_CONFIG[selectedOrg.orgType]?.color}`}>
                                        {ORG_TYPE_CONFIG[selectedOrg.orgType]?.label}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-slate-400">Đơn vị cha:</span>
                                    <span className="ml-2 text-white">{selectedOrg.parent?.name || 'Không có'}</span>
                                </div>
                            </div>

                            {selectedOrg.address && (
                                <div className="bg-slate-700/50 rounded-lg p-3">
                                    <span className="text-slate-400 text-sm">📍 Địa chỉ</span>
                                    <p className="text-white">{selectedOrg.address}</p>
                                </div>
                            )}

                            {selectedOrg.phone && (
                                <div className="bg-slate-700/50 rounded-lg p-3">
                                    <span className="text-slate-400 text-sm">📞 Điện thoại</span>
                                    <p className="text-white">{selectedOrg.phone}</p>
                                </div>
                            )}

                            <div className="grid grid-cols-3 gap-4">
                                <div className="bg-slate-700/50 rounded-lg p-3 text-center">
                                    <p className="text-2xl font-bold text-white">{selectedOrg._count?.users || 0}</p>
                                    <p className="text-slate-400 text-sm">Nhân viên</p>
                                </div>
                                <div className="bg-slate-700/50 rounded-lg p-3 text-center">
                                    <p className="text-2xl font-bold text-white">{selectedOrg._count?.deliveries || 0}</p>
                                    <p className="text-slate-400 text-sm">Đơn hàng</p>
                                </div>
                                <div className="bg-slate-700/50 rounded-lg p-3 text-center">
                                    <p className="text-2xl font-bold text-white">{selectedOrg._count?.zones || 0}</p>
                                    <p className="text-slate-400 text-sm">Vùng GIS</p>
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 mt-6">
                            <button
                                onClick={() => { setShowDetailModal(false); openEdit(selectedOrg); }}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                            >
                                Chỉnh sửa
                            </button>
                            <button onClick={() => { setShowDetailModal(false); setSelectedOrg(null); }} className="px-4 py-2 bg-slate-600 text-white rounded-lg hover:bg-slate-500 transition">
                                Đóng
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Professional Confirm Modal */}
            {confirmModal.show && (
                <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100] backdrop-blur-sm">
                    <div className="bg-slate-800 rounded-2xl border border-slate-700 p-6 w-full max-w-md mx-4 shadow-2xl animate-in zoom-in-95 duration-200">
                        <div className="flex items-start gap-4">
                            <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${confirmModal.type === 'danger' ? 'bg-red-500/20' :
                                    confirmModal.type === 'warning' ? 'bg-amber-500/20' : 'bg-blue-500/20'
                                }`}>
                                <span className="text-2xl">
                                    {confirmModal.type === 'danger' ? '⚠️' :
                                        confirmModal.type === 'warning' ? '❓' : 'ℹ️'}
                                </span>
                            </div>
                            <div className="flex-1">
                                <h3 className="text-lg font-bold text-white mb-2">{confirmModal.title}</h3>
                                <p className="text-slate-400 text-sm whitespace-pre-line">{confirmModal.message}</p>
                            </div>
                        </div>
                        <div className="flex justify-end gap-3 mt-6">
                            <button
                                onClick={closeConfirm}
                                className="px-5 py-2.5 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition font-medium"
                            >
                                Hủy
                            </button>
                            <button
                                onClick={confirmModal.onConfirm}
                                className={`px-5 py-2.5 text-white rounded-lg transition font-medium ${confirmModal.type === 'danger' ? 'bg-red-600 hover:bg-red-700' :
                                        confirmModal.type === 'warning' ? 'bg-amber-600 hover:bg-amber-700' : 'bg-blue-600 hover:bg-blue-700'
                                    }`}
                            >
                                Xác nhận
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Toast Notifications */}
            <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3">
                {error && (
                    <div className="bg-red-600 text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 min-w-[320px] animate-in slide-in-from-right-full duration-300">
                        <span className="text-xl">❌</span>
                        <div className="flex-1">
                            <p className="font-medium">Lỗi</p>
                            <p className="text-sm text-red-100">{error}</p>
                        </div>
                        <button onClick={() => setError(null)} className="text-red-200 hover:text-white text-lg">✕</button>
                    </div>
                )}
                {success && (
                    <div className="bg-green-600 text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 min-w-[320px] animate-in slide-in-from-right-full duration-300">
                        <span className="text-xl">✅</span>
                        <div className="flex-1">
                            <p className="font-medium">Thành công</p>
                            <p className="text-sm text-green-100">{success}</p>
                        </div>
                        <button onClick={() => setSuccess(null)} className="text-green-200 hover:text-white text-lg">✕</button>
                    </div>
                )}
            </div>
        </div>
    );
}

