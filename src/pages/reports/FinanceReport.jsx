import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Home, Banknote } from 'lucide-react';

export function FinanceReport() {
    const navigate = useNavigate();

    const sections = [
        {
            title: 'Estate Planning',
            description: 'Manage property and asset reports.',
            icon: Home,
            path: '/report-card/finance/estate',
            gradient: 'from-orange-500 to-amber-400',
            bgGradient: 'from-orange-50 to-amber-50',
            iconBg: 'from-orange-500 to-amber-400',
            border: 'hover:border-orange-300',
            shadow: 'hover:shadow-orange-200',
            badge: 'bg-orange-100 text-orange-500',
            dot: 'bg-orange-400',
        },
        {
            title: 'Cashflow',
            description: 'Analyze liquidity and spending patterns.',
            icon: Banknote,
            path: '/report-card/finance/cash-flow',
            gradient: 'from-rose-500 to-orange-400',
            bgGradient: 'from-rose-50 to-orange-50',
            iconBg: 'from-rose-500 to-orange-400',
            border: 'hover:border-rose-300',
            shadow: 'hover:shadow-rose-200',
            badge: 'bg-rose-100 text-rose-500',
            dot: 'bg-rose-400',
        }
    ];

    return (
        <div className="pb-20 min-h-screen bg-gradient-to-br from-orange-50/60 via-rose-50/40 to-amber-50/30">

            {/* Header */}
            <div className="sticky top-0 z-10">
                <div className="bg-gradient-to-r from-rose-500 via-red-500 to-orange-400 px-4 pt-4 pb-5">
                    <div className="flex items-center gap-2.5">
                        <button
                            onClick={() => navigate('/report-card')}
                            className="p-1.5 bg-white/20 hover:bg-white/30 rounded-full text-white backdrop-blur-sm transition-all active:scale-95"
                        >
                            <ArrowLeft size={17} />
                        </button>
                        <div>
                            <h1 className="text-lg font-bold text-white leading-tight">
                                Finance Report
                            </h1>
                            <p className="text-[11px] text-white/70">Pick a category to view reports</p>
                        </div>
                    </div>
                </div>
                <div className="h-4 bg-gradient-to-r from-rose-500 via-red-500 to-orange-400 rounded-b-3xl -mt-px shadow-lg shadow-orange-200/50" />
            </div>

            {/* Cards Grid */}
            <div className="px-4 pt-5 grid grid-cols-2 gap-3">
                {sections.map((sec, idx) => {
                    const Icon = sec.icon;
                    return (
                        <div
                            key={idx}
                            onClick={() => navigate(sec.path)}
                            className={`
                                relative overflow-hidden cursor-pointer rounded-2xl
                                bg-gradient-to-br ${sec.bgGradient}
                                border border-white
                                shadow-md ${sec.shadow}
                                transition-all duration-300
                                hover:scale-[1.03] hover:shadow-xl active:scale-[0.97]
                                ${sec.border}
                                p-4
                            `}
                        >
                            <div className={`absolute -top-4 -right-4 w-16 h-16 rounded-full bg-gradient-to-br ${sec.gradient} opacity-20`} />
                            <div className={`absolute -bottom-5 -right-2 w-12 h-12 rounded-full bg-gradient-to-br ${sec.gradient} opacity-10`} />

                            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${sec.iconBg} flex items-center justify-center mb-3 shadow-md`}>
                                <Icon size={20} className="text-white" strokeWidth={2} />
                            </div>

                            <h3 className="text-[13px] font-bold text-gray-800 leading-tight">{sec.title}</h3>
                            <p className="text-[11px] text-gray-400 mt-0.5 leading-snug">{sec.description}</p>

                            <div className={`mt-2.5 inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full ${sec.badge}`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${sec.dot}`} />
                                View →
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export default FinanceReport;