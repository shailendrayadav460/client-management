import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, FileText, Video, Mic, MessageSquare } from 'lucide-react';
import { fetchCashFlowReports, selectCashFlowReports, selectLoadingCashFlow } from '../../store/slices/reportSlice';
import { Card } from '../../components/ui/Card';

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

export function FinanceCashFlowReport() {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const reports = useSelector(selectCashFlowReports);
    const loading = useSelector(selectLoadingCashFlow);

    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());
    const [selectedMonthIndex, setSelectedMonthIndex] = useState(new Date().getMonth() + 1); // 1-12

    const years = Array.from({ length: 11 }, (_, i) => (new Date().getFullYear() - 10 + i).toString()).reverse();

    useEffect(() => {
        dispatch(fetchCashFlowReports({ year: selectedYear, month: selectedMonthIndex }));
    }, [dispatch, selectedYear, selectedMonthIndex]);

    const handleOpenPdf = (pdfPath) => {
        if (!pdfPath) return;
        window.open(`${import.meta.env.VITE_MAIN_URL || "https://live.avertisystems.com"}${pdfPath}`, '_blank');
    };

    return (
        <div className="pb-24 pt- safe-top min-h-screen bg-gray-50">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-6 sticky top-0 bg-gray-50/90 backdrop-blur-sm z-10 border-b border-gray-100">
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => navigate('/report-card/finance')}
                        className="p-2 -ml-2 bg-white/50 hover:bg-white rounded-full text-gray-500 shadow-sm border border-gray-100 transition-colors"
                    >
                        <ArrowLeft size={20} />
                    </button>
                    <div>
                        <h1 className="text-xl font-bold text-gray-900 leading-none">Cash Flow</h1>
                        <p className="text-xs text-gray-500 mt-1">Finance Reports</p>
                    </div>
                </div>
            </div>

            {/* Filter Section */}
            <div className="px-6 py-4 space-y-4">
                <div>
                    <select
                        className="w-full h-12 rounded-xl border border-gray-200 bg-white px-4 text-gray-900 font-semibold focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all shadow-sm"
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(e.target.value)}
                    >
                        {years.map(y => <option key={y} value={y}>{y}</option>)}
                    </select>
                </div>

                {/* Horizontal Month Scroll */}
                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                    {MONTHS.map((month, index) => {
                        const monthValue = index + 1;
                        const isSelected = selectedMonthIndex === monthValue;
                        return (
                            <button
                                key={month}
                                onClick={() => setSelectedMonthIndex(monthValue)}
                                className={`px-5 py-2.5 rounded-xl text-sm font-bold tracking-wider shrink-0 transition-all ${isSelected
                                        ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                                        : 'bg-white text-gray-500 hover:bg-gray-50 border border-gray-200'
                                    }`}
                            >
                                {month}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Content List */}
            <div className="px-6 space-y-4">
                {listContent()}
            </div>
        </div>
    );

    function listContent() {
        if (loading && reports.length === 0) {
            return (
                <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                    <Loader2 className="w-8 h-8 animate-spin mb-4 text-emerald-500" />
                    <p>Loading reports...</p>
                </div>
            );
        }

        if (reports.length === 0) {
            return (
                <div className="text-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm mt-4">
                    <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-300">
                        <FileText size={24} />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-1">No reports found</h3>
                    <p className="text-gray-500 text-sm">There are no cashflow reports for {MONTHS[selectedMonthIndex - 1]} {selectedYear}.</p>
                </div>
            );
        }

        return (
            <div className="space-y-4">
                {reports.map((report, idx) => (
                    <Card key={idx} className="overflow-hidden hover:border-emerald-200 transition-colors">
                        <div className="p-5 flex flex-col gap-3">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h4 className="font-bold text-gray-900 leading-tight">
                                        {report.comment ? report.comment : 'Cash Flow Document'}
                                    </h4>
                                    <p className="text-xs text-gray-500 mt-1 font-medium bg-gray-100 w-fit px-2 py-0.5 rounded">
                                        {new Date(report.created_at).toLocaleDateString()}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 mt-2 pt-3 border-t border-gray-50">
                                {report.pdf && (
                                    <button onClick={() => handleOpenPdf(report.pdf)} className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-600 rounded-lg text-xs font-bold hover:bg-emerald-100 transition-colors">
                                        <FileText size={14} /> PDF
                                    </button>
                                )}
                                {report.video && (
                                    <button className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 text-rose-600 rounded-lg text-xs font-bold hover:bg-rose-100 transition-colors">
                                        <Video size={14} /> Video
                                    </button>
                                )}
                                {report.audio && (
                                    <button className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-lg text-xs font-bold hover:bg-indigo-100 transition-colors">
                                        <Mic size={14} /> Audio
                                    </button>
                                )}
                                <button className="flex ml-auto items-center gap-1.5 p-1.5 text-gray-400 hover:text-gray-600 transition-colors rounded-lg hover:bg-gray-50">
                                    <MessageSquare size={16} />
                                </button>
                            </div>
                        </div>
                    </Card>
                ))}
            </div>
        );
    }
}

export default FinanceCashFlowReport;
