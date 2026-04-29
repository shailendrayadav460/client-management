import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock } from 'lucide-react';

export function BillsReport() {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-gray-50 pb-24 safe-top">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-6 sticky top-0 bg-gray-50/90 backdrop-blur-sm z-10">
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => navigate('/report-card')}
                        className="p-2 -ml-2 bg-white/50 hover:bg-white rounded-full text-gray-500 shadow-sm border border-gray-100 transition-colors"
                    >
                        <ArrowLeft size={20} />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Bills Report</h1>
                        <p className="text-sm text-gray-500">Invoices & Utilities</p>
                    </div>
                </div>
            </div>

            <div className="px-6 flex flex-col items-center justify-center py-32 text-center h-full">
                <div className="w-24 h-24 bg-amber-50 text-amber-300 rounded-full flex items-center justify-center mb-6 shadow-sm border border-amber-100/50">
                    <Clock size={40} />
                </div>
                <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Coming Soon</h2>
                <p className="text-gray-500 mt-3 max-w-xs mx-auto">
                    The bills report portal is currently under development and will be live shortly.
                </p>
                <button
                    onClick={() => navigate('/report-card')}
                    className="mt-8 px-6 py-2.5 bg-white border border-gray-200 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-colors shadow-sm"
                >
                    Go Back
                </button>
            </div>
        </div>
    );
}

export default BillsReport;
