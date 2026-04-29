import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, TrendingUp, Search } from 'lucide-react';
import { fetchAllStocks, selectStocks, selectLoadingStocks } from '../../store/slices/reportSlice';
import { Card } from '../../components/ui/Card';

const TABS = ['Investments', 'US Market', 'Stock', 'TSP', 'Other'];

export function StocksReport() {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const stocks = useSelector(selectStocks);
    const loading = useSelector(selectLoadingStocks);

    const [activeTab, setActiveTab] = useState('Stock');
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        dispatch(fetchAllStocks());
    }, [dispatch]);

    return (
        <div className="pb-24 pt- safe-top min-h-screen bg-gray-50">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-6 sticky top-0 bg-gray-50/90 backdrop-blur-sm z-10 border-b border-gray-100">
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => navigate('/report-card')}
                        className="p-2 -ml-2 bg-white/50 hover:bg-white rounded-full text-gray-500 shadow-sm border border-gray-100 transition-colors"
                    >
                        <ArrowLeft size={20} />
                    </button>
                    <div>
                        <h1 className="text-xl font-bold text-gray-900 leading-none">Stocks & Assets</h1>
                        <p className="text-xs text-gray-500 mt-1">Live market data</p>
                    </div>
                </div>
            </div>

            {/* Horizontal Tabs Scroll */}
            <div className="px-6 py-3 border-b border-gray-200 bg-white">
                <div className="flex gap-4 overflow-x-auto pb-1 scrollbar-hide">
                    {TABS.map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`pb-2 text-sm font-bold whitespace-nowrap transition-colors relative ${activeTab === tab
                                    ? 'text-blue-600'
                                    : 'text-gray-400 hover:text-gray-600'
                                }`}
                        >
                            {tab}
                            {activeTab === tab && (
                                <span className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600 rounded-t-full" />
                            )}
                        </button>
                    ))}
                </div>
            </div>

            {/* Search */}
            <div className="px-6 py-4">
                <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        className="w-full h-12 pl-12 pr-4 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium text-sm text-gray-900 shadow-sm"
                        placeholder="Search symbols or names..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>

            {/* Content List */}
            <div className="px-6 space-y-3">
                {listContent()}
            </div>
        </div>
    );

    function listContent() {
        if (activeTab !== 'Stock') {
            return (
                <div className="text-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm">
                    <h3 className="text-lg font-bold text-gray-900 mb-1">Coming Soon</h3>
                    <p className="text-gray-500 text-sm">The {activeTab} view is currently under development.</p>
                </div>
            );
        }

        if (loading && (!stocks || stocks.length === 0)) {
            return (
                <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                    <Loader2 className="w-8 h-8 animate-spin mb-4 text-blue-500" />
                    <p>Fetching latest market data...</p>
                </div>
            );
        }

        // Old client data structure: response.data.finance.result -> Array of objects with 'quotes'
        const quotesArray = (stocks && stocks.length > 0 && stocks[0].quotes) ? stocks[0].quotes : [];

        const filteredQuotes = quotesArray.filter(q => {
            const term = searchQuery.toLowerCase();
            return (q.symbol && q.symbol.toLowerCase().includes(term)) || (q.shortName && q.shortName.toLowerCase().includes(term));
        });

        if (filteredQuotes.length === 0) {
            return (
                <div className="text-center py-20">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
                        <TrendingUp size={24} />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-1">No stocks found</h3>
                    <p className="text-gray-500 text-sm">No stocks matched your search query.</p>
                </div>
            );
        }

        return filteredQuotes.map((stock, idx) => {
            const price = stock.regularMarketPrice?.raw || 0;
            const change = stock.regularMarketChangePercent?.raw || 0;
            const isPositive = change >= 0;

            return (
                <Card key={idx} className="p-4 flex items-center justify-between hover:border-blue-200 transition-colors">
                    <div>
                        <div className="flex items-center gap-2">
                            <h4 className="font-bold text-gray-900 text-base">{stock.symbol}</h4>
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-gray-100 text-gray-500 tracking-wider uppercase border border-gray-200">
                                {stock.exchange || 'MKT'}
                            </span>
                        </div>
                        <p className="text-xs text-gray-500 font-medium mt-0.5 truncate max-w-[200px]">
                            {stock.shortName}
                        </p>
                    </div>
                    <div className="text-right">
                        <p className="font-bold text-gray-900 text-base">
                            ${price.toFixed(2)}
                        </p>
                        <p className={`text-xs font-bold mt-0.5 ${isPositive ? 'text-emerald-500' : 'text-red-500'}`}>
                            {isPositive ? '+' : ''}{change.toFixed(2)}%
                        </p>
                    </div>
                </Card>
            )
        });
    }
}

export default StocksReport;
