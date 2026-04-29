import React from 'react';
import { useNavigate } from 'react-router-dom';
import { HeartPulse, Receipt, Briefcase, TrendingUp, ArrowLeft } from 'lucide-react';

export function ReportCard() {
    const navigate = useNavigate();

    const sections = [
        {
            title: 'Health Report',
            description: 'Wellness & Medical Records',
            icon: HeartPulse,
            path: '/report-card/health',
            gradient: 'from-rose-500 to-orange-400',
            bgGradient: 'from-rose-50 to-orange-50',
            iconBg: 'from-rose-500 to-orange-400',
            border: 'hover:border-rose-300',
            shadow: 'hover:shadow-rose-200',
            badge: 'bg-rose-100 text-rose-500',
            dot: 'bg-rose-400',
        },
        {
            title: 'Finance Report',
            description: 'Cashflow & Estate Planning',
            icon: Briefcase,
            path: '/report-card/finance',
            gradient: 'from-orange-500 to-amber-400',
            bgGradient: 'from-orange-50 to-amber-50',
            iconBg: 'from-orange-500 to-amber-400',
            border: 'hover:border-orange-300',
            shadow: 'hover:shadow-orange-200',
            badge: 'bg-orange-100 text-orange-500',
            dot: 'bg-orange-400',
        },
        {
            title: 'Bills Report',
            description: 'Invoices & Utilities',
            icon: Receipt,
            path: '/report-card/bills',
            gradient: 'from-red-500 to-rose-400',
            bgGradient: 'from-red-50 to-rose-50',
            iconBg: 'from-red-500 to-rose-400',
            border: 'hover:border-red-300',
            shadow: 'hover:shadow-red-200',
            badge: 'bg-red-100 text-red-500',
            dot: 'bg-red-400',
        },
        {
            title: 'Stocks',
            description: 'Investments & TSP',
            icon: TrendingUp,
            path: '/report-card/stocks',
            gradient: 'from-amber-500 to-yellow-400',
            bgGradient: 'from-amber-50 to-yellow-50',
            iconBg: 'from-amber-500 to-yellow-400',
            border: 'hover:border-amber-300',
            shadow: 'hover:shadow-amber-200',
            badge: 'bg-amber-100 text-amber-600',
            dot: 'bg-amber-400',
        }
    ];

    return (
        <div className="pb-20 min-h-screen bg-gradient-to-br from-orange-50/60 via-rose-50/40 to-amber-50/30">

            {/* Header — matches app's red-orange gradient */}
            <div className="sticky top-0 z-10">
                <div className="bg-gradient-to-r from-rose-500 via-red-500 to-orange-400 px-4 pt-4 pb-5">
                    <div className="flex items-center gap-2.5">
                        <button
                            onClick={() => navigate('/')}
                            className="p-1.5 bg-white/20 hover:bg-white/30 rounded-full text-white backdrop-blur-sm transition-all active:scale-95"
                        >
                            <ArrowLeft size={17} />
                        </button>
                        <div>
                            <h1 className="text-lg font-bold text-white leading-tight">
                                Report Card
                            </h1>
                            <p className="text-[11px] text-white/70">Access your detailed reports</p>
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
                            {/* Decorative circles */}
                            <div className={`absolute -top-4 -right-4 w-16 h-16 rounded-full bg-gradient-to-br ${sec.gradient} opacity-20`} />
                            <div className={`absolute -bottom-5 -right-2 w-12 h-12 rounded-full bg-gradient-to-br ${sec.gradient} opacity-10`} />

                            {/* Icon */}
                            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${sec.iconBg} flex items-center justify-center mb-3 shadow-md`}>
                                <Icon size={20} className="text-white" strokeWidth={2} />
                            </div>

                            {/* Text */}
                            <h3 className="text-[13px] font-bold text-gray-800 leading-tight">{sec.title}</h3>
                            <p className="text-[11px] text-gray-400 mt-0.5 leading-snug">{sec.description}</p>

                            {/* Badge */}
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

export default ReportCard;