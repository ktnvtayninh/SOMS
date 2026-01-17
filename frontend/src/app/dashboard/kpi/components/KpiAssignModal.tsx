import { useState, useEffect } from 'react';

interface KpiAssignModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: { volume: number; revenue: number }) => Promise<void>;
    employeeName: string;
    initialData?: { volume: number; revenue: number };
}

export default function KpiAssignModal({ isOpen, onClose, onSave, employeeName, initialData }: KpiAssignModalProps) {
    const [volume, setVolume] = useState<number>(0);
    const [revenue, setRevenue] = useState<number>(0);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (isOpen && initialData) {
            setVolume(initialData.volume);
            setRevenue(initialData.revenue);
        } else if (isOpen && !initialData) {
            setVolume(0);
            setRevenue(0);
        }
    }, [isOpen, initialData]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            await onSave({ volume, revenue });
            onClose();
        } catch (error) {
            console.error(error);
            alert('Lỗi khi lưu KPI');
        } finally {
            setSaving(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-slate-800 rounded-xl max-w-md w-full p-6 border border-slate-700 shadow-2xl">
                <h3 className="text-xl font-bold text-white mb-4">Giao KPI: {employeeName}</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-slate-400 text-sm mb-1">Chỉ tiêu Sản lượng (Bưu gửi)</label>
                        <input
                            type="number"
                            min="0"
                            value={volume}
                            onChange={(e) => setVolume(Number(e.target.value))}
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-slate-400 text-sm mb-1">Chỉ tiêu Doanh thu (VNĐ)</label>
                        <input
                            type="number"
                            min="0"
                            value={revenue}
                            onChange={(e) => setRevenue(Number(e.target.value))}
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            required
                        />
                    </div>
                    <div className="flex justify-end gap-3 mt-6">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-slate-400 hover:text-white transition-colors"
                        >
                            Hủy
                        </button>
                        <button
                            type="submit"
                            disabled={saving}
                            className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
                        >
                            {saving ? 'Đang lưu...' : 'Lưu KPI'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
