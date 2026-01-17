import React from 'react';

interface LockOverlayProps {
    isLocked: boolean;
    reason?: string;
    onExplainClick?: () => void;
}

const LockOverlay: React.FC<LockOverlayProps> = ({ isLocked, reason, onExplainClick }) => {
    if (!isLocked) return null;

    return (
        <div className="fixed inset-0 z-50 bg-slate-900/95 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-slate-800 border border-red-500/50 rounded-2xl p-8 max-w-md w-full shadow-2xl text-center">
                <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8 text-red-500">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
                    </svg>
                </div>

                <h2 className="text-2xl font-bold text-white mb-3">Tài khoản tạm khóa</h2>
                <p className="text-slate-400 mb-8">
                    {reason || "Bạn chưa xác nhận KPI tháng này trong thời gian quy định (24h). Vui lòng gửi giải trình để mở khóa chức năng."}
                </p>

                {onExplainClick && (
                    <button
                        onClick={onExplainClick}
                        className="w-full py-3 bg-red-500 hover:bg-red-600 text-white font-medium rounded-xl transition-all shadow-lg shadow-red-500/20"
                    >
                        Gửi giải trình
                    </button>
                )}
            </div>
        </div>
    );
};

export default LockOverlay;
