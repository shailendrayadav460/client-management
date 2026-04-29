import React from 'react';
import { Card } from '../components/ui/Card';
import { ArrowUpRight, ArrowDownLeft, Wallet, CreditCard, DollarSign, MoreHorizontal, Sparkles } from 'lucide-react';

import { clsx } from 'clsx';
import { SmartAIAssistant } from '../components/dashboard/SmartAIAssistant';

export function Finance() {
    const transactions = [
        { id: 1, title: 'Ad Revenue', type: 'income', amount: '+$1,250.00', date: 'Today, 2:30 PM', icon: DollarSign },
        { id: 2, title: 'Dribbble Pro', type: 'expense', amount: '-$144.00', date: 'Yesterday, 9:00 AM', icon: CreditCard },
        { id: 3, title: 'Server Costs', type: 'expense', amount: '-$85.00', date: 'Oct 23, 2023', icon: Wallet },
        { id: 4, title: 'Client Payment', type: 'income', amount: '+$3,400.00', date: 'Oct 22, 2023', icon: DollarSign },
    ];

    const [activeTab, setActiveTab] = React.useState('dashboard');

    const bills = [
        { id: 1, vendor: 'Verizon', amount: '$120.50', dueDate: 'Nov 15, 2023', category: 'Utility', status: 'pending', icon: Wallet },
        { id: 2, vendor: 'Comcast', amount: '$85.00', dueDate: 'Nov 20, 2023', category: 'Internet', status: 'pending', icon: ArrowDownLeft },
        { id: 3, vendor: 'Chase Credit Card', amount: '$2,400.00', dueDate: 'Nov 25, 2023', category: 'Finance', status: 'pending', icon: CreditCard },
    ];

    return (
        <div className="pb-24 pt- safe-top min-h-screen bg-gray-50">
            <div className="bg-primary-500 pt-8 pb-12 px-6 rounded-b-[2.5rem] shadow-xl shadow-primary-500/20">
                <div className="flex justify-between items-center text-primary-100 mb-8">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
                            <Wallet size={16} className="text-white" />
                        </div>
                        <span className="font-medium text-sm">Finance</span>
                    </div>
                    <button className="p-2 hover:bg-white/10 rounded-full transition-colors"><MoreHorizontal size={20} /></button>
                </div>

                <div className="text-center text-white mb-6">
                    <p className="text-primary-100 text-sm font-medium mb-1">Total Balance</p>
                    <h1 className="text-4xl font-bold tracking-tight">$24,562.00</h1>
                </div>

                {/* Sub-Tabs for Finance Section */}
                <div className="flex justify-center space-x-2 mb-6 bg-white/10 p-1 rounded-xl backdrop-blur-md inline-flex mx-auto w-full max-w-sm">
                    <button
                        onClick={() => setActiveTab('dashboard')}
                        className={clsx(
                            "flex-1 px-4 py-2 rounded-lg font-medium text-sm transition-all duration-300",
                            activeTab === 'dashboard' ? "bg-white text-primary-600 shadow-md" : "text-primary-100 hover:bg-white/10"
                        )}
                    >
                        Dashboard
                    </button>
                    <button
                        onClick={() => setActiveTab('bills')}
                        className={clsx(
                            "flex-1 px-4 py-2 rounded-lg font-medium text-sm transition-all duration-300 relative",
                            activeTab === 'bills' ? "bg-white text-primary-600 shadow-md" : "text-primary-100 hover:bg-white/10"
                        )}
                    >
                        Bills
                        <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] text-white font-bold ring-2 ring-primary-500">3</span>
                    </button>
                    <button
                        onClick={() => setActiveTab('history')}
                        className={clsx(
                            "flex-1 px-4 py-2 rounded-lg font-medium text-sm transition-all duration-300",
                            activeTab === 'history' ? "bg-white text-primary-600 shadow-md" : "text-primary-100 hover:bg-white/10"
                        )}
                    >
                        History
                    </button>
                </div>

                {activeTab === 'dashboard' && (
                    <div className="grid grid-cols-2 gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-white text-green-600 flex items-center justify-center shadow-lg">
                                <ArrowUpRight size={20} />
                            </div>
                            <div>
                                <p className="text-primary-100 text-[10px] uppercase font-bold tracking-wider">Income</p>
                                <p className="text-white font-bold text-lg">+$4.2k</p>
                            </div>
                        </div>
                        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-white text-red-500 flex items-center justify-center shadow-lg">
                                <ArrowDownLeft size={20} />
                            </div>
                            <div>
                                <p className="text-primary-100 text-[10px] uppercase font-bold tracking-wider">Expense</p>
                                <p className="text-white font-bold text-lg">-$850</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Removed SmartAIAssistant as per request */}

            <div className="px-6 py-6 pb-24">
                {activeTab === 'dashboard' && (
                    <>
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-bold text-gray-900">Recent Transactions</h3>
                            <button className="text-primary-600 text-xs font-bold uppercase tracking-wide">View All</button>
                        </div>
                        <div className="space-y-4">
                            {transactions.map((t) => (
                                <Card key={t.id} className="flex items-center justify-between py-4 px-5 hover:scale-[1.02] transition-transform cursor-pointer">
                                    <div className="flex items-center gap-4">
                                        <div className={clsx("w-12 h-12 rounded-xl flex items-center justify-center", t.type === 'income' ? 'bg-green-100 text-green-600' : 'bg-red-50 text-red-500')}>
                                            <t.icon size={20} />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-gray-900 text-sm">{t.title}</h4>
                                            <p className="text-xs text-gray-400 font-medium">{t.date}</p>
                                        </div>
                                    </div>
                                    <span className={clsx("font-bold text-sm", t.type === 'income' ? 'text-green-600' : 'text-gray-900')}>{t.amount}</span>
                                </Card>
                            ))}
                        </div>
                    </>
                )}

                {activeTab === 'bills' && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-right-8 duration-500">
                        <div className="flex justify-between items-center">
                            <h3 className="text-xl font-bold text-gray-900">Pending Bills</h3>
                            <span className="bg-orange-100 text-orange-600 text-xs font-bold px-3 py-1 rounded-full">3 Pending</span>
                        </div>

                        {bills.map((bill) => (
                            <Card key={bill.id} className="p-5 border-l-4 border-l-orange-500 shadow-md">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-600">
                                            <bill.icon size={20} />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-gray-900">{bill.vendor}</h4>
                                            <p className="text-xs text-gray-500 font-medium">Due {bill.dueDate}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold text-lg text-gray-900 mb-1">{bill.amount}</p>
                                        <span className="inline-block bg-gray-100 text-gray-600 text-[10px] uppercase font-bold px-2 py-0.5 rounded tracking-wide">{bill.category}</span>
                                    </div>
                                </div>

                                <div className="flex gap-3 pt-2">
                                    <button className="flex-1 bg-gray-50 hover:bg-gray-100 text-gray-700 font-semibold py-2.5 rounded-lg text-sm transition-colors border border-gray-200">
                                        Reject
                                    </button>
                                    <button className="flex-1 bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white font-semibold py-2.5 rounded-lg text-sm transition-all shadow-lg shadow-orange-500/30">
                                        Approve
                                    </button>
                                </div>
                            </Card>
                        ))}

                        <div className="mt-8 pt-8 border-t border-gray-100">
                            <button className="w-full flex items-center justify-center gap-2 text-gray-500 font-medium hover:text-primary-600 transition-colors">
                                <Sparkles size={16} />
                                <span>Connect Gmail for Auto-Detection</span>
                            </button>
                        </div>
                    </div>
                )}

                {activeTab === 'history' && (
                    <div className="text-center py-12 animate-in fade-in slide-in-from-right-8 duration-500">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
                            <Wallet size={32} />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mb-2">No History Yet</h3>
                        <p className="text-gray-500 text-sm px-6">Your payment history will appear here once you start paying bills.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
