'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';

interface Permission {
    id: string;
    resource: string;
    action: string;
    description: string;
    granted: boolean;
}

interface Role {
    role: string;
    label: string;
    description: string;
}

interface TreeNode {
    key: string;
    label: string;
    icon: string;
    resource: string;
    children?: TreeNode[];
}

const ACTION_LABELS: Record<string, { label: string; color: string }> = {
    VIEW: { label: 'Xem', color: 'text-amber-400' },
    CREATE: { label: 'Tạo', color: 'text-green-400' },
    UPDATE: { label: 'Sửa', color: 'text-blue-400' },
    DELETE: { label: 'Xóa', color: 'text-red-400' },
    MANAGE: { label: 'Quản lý', color: 'text-purple-400' },
};

// Hierarchical tree structure matching sidebar menu
const PERMISSION_TREE: TreeNode[] = [
    {
        key: 'dashboard',
        label: 'Tổng quan',
        icon: '📊',
        resource: 'dashboard',
    },
    {
        key: 'deliveries',
        label: 'Đơn hàng',
        icon: '📦',
        resource: 'deliveries',
    },
    {
        key: 'gis',
        label: 'Bản đồ GIS',
        icon: '🗺️',
        resource: 'gis',
    },
    {
        key: 'tickets',
        label: 'Ticket',
        icon: '🎫',
        resource: 'tickets',
    },
    {
        key: 'kpi',
        label: 'Quản lý KPI',
        icon: '📈',
        resource: 'kpi',
        children: [
            { key: 'kpi.overview', label: 'Tổng quan KPI', icon: '📊', resource: 'kpi.overview' },
            { key: 'kpi.tasks', label: 'Giao công việc', icon: '📋', resource: 'kpi.tasks' },
            { key: 'kpi.my-kpi', label: 'KPI của tôi', icon: '👤', resource: 'kpi.my-kpi' },
            { key: 'kpi.review', label: 'Nghiệm thu', icon: '✅', resource: 'kpi.review' },
            { key: 'kpi.reports', label: 'Báo cáo đơn vị', icon: '📄', resource: 'kpi.reports' },
            { key: 'kpi.trends', label: 'Xu hướng', icon: '📈', resource: 'kpi.trends' },
            { key: 'kpi.leaderboard', label: 'Bảng xếp hạng', icon: '🏆', resource: 'kpi.leaderboard' },
            { key: 'kpi.categories', label: 'Loại công việc', icon: '🏷️', resource: 'kpi.categories' },
            { key: 'kpi.cycles', label: 'Chu kỳ KPI', icon: '🔄', resource: 'kpi.cycles' },
            { key: 'kpi.approvals', label: 'Duyệt giải trình', icon: '📝', resource: 'kpi.approvals' },
        ],
    },
    {
        key: 'system',
        label: 'Hệ thống',
        icon: '⚙️',
        resource: 'system',
        children: [
            { key: 'system.organizations', label: 'Đơn vị', icon: '🏢', resource: 'organizations' },
            { key: 'system.users', label: 'Nhân sự', icon: '👥', resource: 'users' },
            { key: 'system.accounts', label: 'Tài khoản', icon: '🔑', resource: 'accounts' },
            { key: 'system.permissions', label: 'Phân quyền', icon: '🔐', resource: 'permissions' },
        ],
    },
];

export default function PermissionsPage() {
    const [roles, setRoles] = useState<Role[]>([]);
    const [selectedRole, setSelectedRole] = useState<string>('');
    const [permissions, setPermissions] = useState<Permission[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [expandedNodes, setExpandedNodes] = useState<string[]>(['kpi', 'system']);

    // Fetch roles
    useEffect(() => {
        const fetchRoles = async () => {
            try {
                const data = await api.request<Role[]>('/permissions/roles');
                setRoles(data);
                if (data.length > 1) {
                    setSelectedRole(data[1].role);
                }
            } catch (err: any) {
                setError(err.message);
            }
        };
        fetchRoles();
    }, []);

    // Fetch permissions for selected role
    useEffect(() => {
        if (!selectedRole) return;

        const fetchPermissions = async () => {
            setLoading(true);
            try {
                const data = await api.request<Permission[]>(`/permissions/roles/${selectedRole}`);
                setPermissions(data);
            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchPermissions();
    }, [selectedRole]);

    const handleToggle = async (permissionId: string, granted: boolean) => {
        if (selectedRole === 'ADMIN') return;

        setSaving(true);
        try {
            await api.request(`/permissions/roles/${selectedRole}/toggle`, {
                method: 'PUT',
                body: JSON.stringify({ permissionId, granted }),
            });
            setPermissions((prev) =>
                prev.map((p) => (p.id === permissionId ? { ...p, granted } : p))
            );
        } catch (err: any) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const toggleExpand = (key: string) => {
        setExpandedNodes((prev) =>
            prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
        );
    };

    const getPermission = (resource: string, action: string): Permission | undefined => {
        return permissions.find((p) => p.resource === resource && p.action === action);
    };

    const renderToggle = (resource: string, action: string) => {
        const perm = getPermission(resource, action);
        if (!perm) {
            // Try parent resource for backwards compatibility
            const parentResource = resource.split('.')[0];
            const parentPerm = getPermission(parentResource, action);
            if (!parentPerm) return <span className="text-slate-600">-</span>;
            return renderToggleSwitch(parentPerm);
        }
        return renderToggleSwitch(perm);
    };

    const renderToggleSwitch = (perm: Permission) => (
        <label className="relative inline-flex items-center cursor-pointer">
            <input
                type="checkbox"
                checked={perm.granted}
                onChange={(e) => handleToggle(perm.id, e.target.checked)}
                disabled={selectedRole === 'ADMIN' || saving}
                className="sr-only peer"
            />
            <div
                className={`w-9 h-5 rounded-full peer 
                ${perm.granted ? 'bg-amber-500' : 'bg-slate-600'}
                ${selectedRole === 'ADMIN' ? 'opacity-50 cursor-not-allowed' : ''}
                peer-focus:ring-2 peer-focus:ring-amber-400
                after:content-[''] after:absolute after:top-0.5 after:left-0.5
                after:bg-white after:rounded-full after:h-4 after:w-4
                after:transition-all
                ${perm.granted ? 'after:translate-x-4' : ''}`}
            ></div>
        </label>
    );

    const renderTreeRow = (node: TreeNode, level: number = 0) => {
        const hasChildren = node.children && node.children.length > 0;
        const isExpanded = expandedNodes.includes(node.key);

        return (
            <React.Fragment key={node.key}>
                <tr className={`hover:bg-slate-700/30 transition ${level > 0 ? 'bg-slate-800/50' : ''}`}>
                    <td className="px-4 py-3">
                        <div
                            className="flex items-center gap-2"
                            style={{ paddingLeft: `${level * 24}px` }}
                        >
                            {hasChildren && (
                                <button
                                    onClick={() => toggleExpand(node.key)}
                                    className="w-5 h-5 flex items-center justify-center text-slate-400 hover:text-white"
                                >
                                    {isExpanded ? '▼' : '▶'}
                                </button>
                            )}
                            {!hasChildren && <span className="w-5"></span>}
                            <span className="text-lg">{node.icon}</span>
                            <span className={`${level === 0 ? 'text-white font-medium' : 'text-slate-300'}`}>
                                {node.label}
                            </span>
                        </div>
                    </td>
                    {['VIEW', 'CREATE', 'UPDATE', 'DELETE', 'MANAGE'].map((action) => (
                        <td key={action} className="px-4 py-3 text-center">
                            {renderToggle(node.resource, action)}
                        </td>
                    ))}
                </tr>
                {hasChildren && isExpanded && node.children!.map((child) => renderTreeRow(child, level + 1))}
            </React.Fragment>
        );
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-white">Phân quyền hệ thống</h1>
                <p className="text-slate-400 mt-1">
                    Quản lý quyền truy cập theo cấu trúc phân cấp chức năng
                </p>
            </div>

            {/* Error */}
            {error && (
                <div className="bg-red-500/20 text-red-400 border border-red-500/50 rounded-lg p-4">
                    {error}
                    <button onClick={() => setError(null)} className="ml-4 underline text-sm">
                        Đóng
                    </button>
                </div>
            )}

            {/* Role Selector */}
            <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
                <div className="flex items-center gap-4">
                    <label className="text-slate-400 text-sm">Chọn vai trò:</label>
                    <select
                        value={selectedRole}
                        onChange={(e) => setSelectedRole(e.target.value)}
                        className="bg-slate-700 text-white rounded-lg px-4 py-2 border border-slate-600 focus:ring-2 focus:ring-amber-500 focus:outline-none min-w-[200px]"
                    >
                        {roles.map((role) => (
                            <option key={role.role} value={role.role}>
                                {role.label}
                            </option>
                        ))}
                    </select>
                    {selectedRole === 'ADMIN' && (
                        <span className="text-amber-400 text-sm">
                            ⚠️ Admin có toàn quyền - không thể thay đổi
                        </span>
                    )}
                </div>
            </div>

            {/* Tree Permissions Matrix */}
            <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
                {loading ? (
                    <div className="flex items-center justify-center py-16">
                        <div className="flex items-center gap-2 text-slate-400">
                            <span className="animate-spin">⏳</span>
                            Đang tải...
                        </div>
                    </div>
                ) : (
                    <table className="w-full">
                        <thead className="bg-slate-700">
                            <tr>
                                <th className="px-4 py-3 text-left text-sm font-medium text-slate-300 w-72">
                                    Chức năng
                                </th>
                                {Object.entries(ACTION_LABELS).map(([action, { label, color }]) => (
                                    <th
                                        key={action}
                                        className={`px-4 py-3 text-center text-sm font-medium ${color} w-24`}
                                    >
                                        {label}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-700">
                            {PERMISSION_TREE.map((node) => renderTreeRow(node))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Legend */}
            <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
                <h4 className="text-sm text-slate-400 mb-3">Chú thích các quyền</h4>
                <div className="grid grid-cols-5 gap-4 text-sm">
                    {Object.entries(ACTION_LABELS).map(([action, { label, color }]) => (
                        <div key={action}>
                            <span className={`${color} font-medium`}>{label} ({action})</span>
                            <p className="text-slate-400">
                                {action === 'VIEW' && 'Xem danh sách, chi tiết'}
                                {action === 'CREATE' && 'Thêm mới bản ghi'}
                                {action === 'UPDATE' && 'Chỉnh sửa bản ghi'}
                                {action === 'DELETE' && 'Xóa bản ghi'}
                                {action === 'MANAGE' && 'Full quyền trên module'}
                            </p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Expand All / Collapse All */}
            <div className="flex gap-2 justify-end">
                <button
                    onClick={() => setExpandedNodes(['kpi', 'system'])}
                    className="px-3 py-1.5 text-slate-400 hover:text-white text-sm"
                >
                    Mở rộng tất cả
                </button>
                <button
                    onClick={() => setExpandedNodes([])}
                    className="px-3 py-1.5 text-slate-400 hover:text-white text-sm"
                >
                    Thu gọn tất cả
                </button>
            </div>
        </div>
    );
}

// React import for Fragment
import React from 'react';
