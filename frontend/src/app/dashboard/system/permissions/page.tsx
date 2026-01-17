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

const ACTION_LABELS: Record<string, string> = {
    VIEW: 'Xem',
    CREATE: 'Tạo',
    UPDATE: 'Sửa',
    DELETE: 'Xóa',
    MANAGE: 'Quản lý',
};

const RESOURCE_LABELS: Record<string, string> = {
    dashboard: 'Tổng quan',
    users: 'Nhân sự',
    organizations: 'Đơn vị',
    deliveries: 'Đơn hàng',
    gis: 'Bản đồ GIS',
    tickets: 'Ticket',
    kpi: 'KPI',
    reports: 'Báo cáo',
    system: 'Hệ thống',
};

export default function PermissionsPage() {
    const [roles, setRoles] = useState<Role[]>([]);
    const [selectedRole, setSelectedRole] = useState<string>('');
    const [permissions, setPermissions] = useState<Permission[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Fetch roles
    useEffect(() => {
        const fetchRoles = async () => {
            try {
                const data = await api.request<Role[]>('/permissions/roles');
                setRoles(data);
                if (data.length > 1) {
                    setSelectedRole(data[1].role); // Skip ADMIN, select first non-admin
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
        if (selectedRole === 'ADMIN') return; // Can't modify ADMIN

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

    // Group permissions by resource
    const groupedPermissions: Record<string, Permission[]> = {};
    for (const perm of permissions) {
        if (!groupedPermissions[perm.resource]) {
            groupedPermissions[perm.resource] = [];
        }
        groupedPermissions[perm.resource].push(perm);
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-white">Phân quyền hệ thống</h1>
                <p className="text-slate-400 mt-1">Quản lý quyền truy cập cho các vai trò</p>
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

            {/* Permissions Matrix */}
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
                                <th className="px-4 py-3 text-left text-sm font-medium text-slate-300 w-48">
                                    Chức năng
                                </th>
                                {['VIEW', 'CREATE', 'UPDATE', 'DELETE', 'MANAGE'].map((action) => (
                                    <th
                                        key={action}
                                        className="px-4 py-3 text-center text-sm font-medium text-slate-300 w-24"
                                    >
                                        {ACTION_LABELS[action]}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-700">
                            {Object.entries(groupedPermissions).map(([resource, perms]) => (
                                <tr key={resource} className="hover:bg-slate-700/50 transition">
                                    <td className="px-4 py-3">
                                        <span className="text-white font-medium">
                                            {RESOURCE_LABELS[resource] || resource}
                                        </span>
                                    </td>
                                    {['VIEW', 'CREATE', 'UPDATE', 'DELETE', 'MANAGE'].map((action) => {
                                        const perm = perms.find((p) => p.action === action);
                                        return (
                                            <td key={action} className="px-4 py-3 text-center">
                                                {perm ? (
                                                    <label className="relative inline-flex items-center cursor-pointer">
                                                        <input
                                                            type="checkbox"
                                                            checked={perm.granted}
                                                            onChange={(e) =>
                                                                handleToggle(perm.id, e.target.checked)
                                                            }
                                                            disabled={
                                                                selectedRole === 'ADMIN' || saving
                                                            }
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
                                                            ${perm.granted ? 'after:translate-x-4' : ''}
                                                        `}
                                                        ></div>
                                                    </label>
                                                ) : (
                                                    <span className="text-slate-500">-</span>
                                                )}
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Legend */}
            <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
                <h4 className="text-sm text-slate-400 mb-3">Chú thích các quyền</h4>
                <div className="grid grid-cols-5 gap-4 text-sm">
                    <div>
                        <span className="text-amber-400 font-medium">Xem (VIEW)</span>
                        <p className="text-slate-400">Xem danh sách, chi tiết</p>
                    </div>
                    <div>
                        <span className="text-green-400 font-medium">Tạo (CREATE)</span>
                        <p className="text-slate-400">Thêm mới bản ghi</p>
                    </div>
                    <div>
                        <span className="text-blue-400 font-medium">Sửa (UPDATE)</span>
                        <p className="text-slate-400">Chỉnh sửa bản ghi</p>
                    </div>
                    <div>
                        <span className="text-red-400 font-medium">Xóa (DELETE)</span>
                        <p className="text-slate-400">Xóa bản ghi</p>
                    </div>
                    <div>
                        <span className="text-purple-400 font-medium">Quản lý (MANAGE)</span>
                        <p className="text-slate-400">Full quyền trên module</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
