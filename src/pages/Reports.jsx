import React, { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, PieChart as PieChartIcon, TrendingUp, DollarSign, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchTransactions } from '../store/slices/financeSlice';
import Chart from 'react-apexcharts';
import { Card } from '../components/ui/Card';

export function Reports() {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { transactions, loading } = useSelector((state) => state.finance);

    useEffect(() => {
        dispatch(fetchTransactions());
    }, [dispatch]);

    // Process data for Pie Chart
    const pieData = useMemo(() => {
        if (!transactions || transactions.length === 0) return { series: [], labels: [] };

        const categories = {};
        transactions.forEach(t => {
            const category = t.category?.[0] || 'Uncategorized';
            const amount = Math.abs(t.amount || 0);
            categories[category] = (categories[category] || 0) + amount;
        });

        return {
            series: Object.values(categories),
            labels: Object.keys(categories)
        };
    }, [transactions]);

    const chartOptions = {
        chart: {
            type: 'donut',
            animations: {
                enabled: true,
                easing: 'easeinout',
                speed: 800,
            }
        },
        labels: pieData.labels,
        colors: ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6'],
        legend: {
            position: 'bottom',
            fontFamily: 'Inter, sans-serif',
        },
        dataLabels: {
            enabled: false
        },
        plotOptions: {
            pie: {
                donut: {
                    size: '75%',
                    labels: {
                        show: true,
                        total: {
                            show: true,
                            label: 'Total Expenses',
                            formatter: (w) => {
                                const total = w.globals.seriesTotals.reduce((a, b) => a + b, 0);
                                return `$${total.toFixed(2)}`;
                            }
                        }
                    }
                }
            }
        },
        stroke: {
            show: false
        },
        tooltip: {
            y: {
                formatter: (val) => `$${val.toFixed(2)}`
            }
        }
    };

    return (
        <div className="pb-28 pt- safe-top min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white/80 backdrop-blur-md z-20 pt-4 pb-3 px-6 border-b border-gray-100 sticky top-0 shadow-sm">
                <div className="flex items-center gap-2">
                    <button onClick={() => navigate('/')} className="p-1.5 -ml-2 hover:bg-gray-100 rounded-full text-gray-500 transition-colors">
                        <ChevronLeft size={20} />
                    </button>
                    <div>
                        <h1 className="text-lg font-bold text-gray-900 leading-none">Financial Reports</h1>
                        <p className="text-[10px] text-gray-500 font-medium mt-0.5">Insights into your spending</p>
                    </div>
                </div>
            </div>

            <div className="p-4 space-y-4">
                {/* Summary Cards */}
                <div className="grid grid-cols-2 gap-3">
                    <Card className="p-4 bg-gradient-to-br from-blue-500 to-indigo-600 text-white border-none">
                        <p className="text-[10px] font-medium opacity-80 uppercase tracking-wider">Total Balance</p>
                        <h3 className="text-xl font-bold mt-1">$12,450.00</h3>
                        <div className="flex items-center gap-1 mt-2 text-[10px] bg-white/20 w-fit px-1.5 py-0.5 rounded">
                            <ArrowUpRight size={10} />
                            <span>+ 2.5%</span>
                        </div>
                    </Card>
                    <Card className="p-4 bg-white">
                        <p className="text-[10px] font-medium text-gray-500 uppercase tracking-wider">Monthly Spend</p>
                        <h3 className="text-xl font-bold mt-1 text-gray-900">$3,240.25</h3>
                        <div className="flex items-center gap-1 mt-2 text-[10px] text-red-500 font-medium">
                            <ArrowDownRight size={10} />
                            <span>15% less than last month</span>
                        </div>
                    </Card>
                </div>

                {/* Pie Chart Card */}
                <Card className="p-6">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-2">
                            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                                <PieChartIcon size={18} />
                            </div>
                            <h3 className="font-bold text-gray-900">Spending by Category</h3>
                        </div>
                    </div>

                    {loading ? (
                        <div className="h-[300px] flex items-center justify-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500"></div>
                        </div>
                    ) : pieData.series.length > 0 ? (
                        <div className="h-[320px]">
                            <Chart
                                options={chartOptions}
                                series={pieData.series}
                                type="donut"
                                height="100%"
                            />
                        </div>
                    ) : (
                        <div className="h-[300px] flex flex-col items-center justify-center text-gray-400 gap-2">
                            <PieChartIcon size={48} className="opacity-20" />
                            <p className="text-sm">No transaction data available</p>
                        </div>
                    )}
                </Card>

                {/* Top Transactions */}
                <Card className="p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-bold text-gray-900">Top Categories</h3>
                        <button className="text-xs text-indigo-600 font-bold">View List</button>
                    </div>
                    <div className="space-y-4">
                        {pieData.labels.slice(0, 3).map((label, idx) => (
                            <div key={label} className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className={`w-2 h-2 rounded-full`} style={{ backgroundColor: chartOptions.colors[idx % chartOptions.colors.length] }} />
                                    <span className="text-sm font-medium text-gray-700">{label}</span>
                                </div>
                                <span className="text-sm font-bold text-gray-900">${pieData.series[idx].toFixed(2)}</span>
                            </div>
                        ))}
                    </div>
                </Card>
            </div>
        </div>
    );
}

export default Reports;
