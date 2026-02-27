import React from 'react';
import { ArrowUpRight, ArrowDownRight, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import SkeletonLoader from '../shared/SkeletonLoader';

export default function TrendingStocks({ data, loading }) {
    const navigate = useNavigate();

    if (loading) {
        return (
            <div className="card p-6 min-h-[300px]">
                <h2 className="text-xl font-bold mb-4 flex items-center">
                    <TrendingUp className="w-5 h-5 mr-2 text-blue-500" /> Trending Stocks
                </h2>
                <div className="space-y-4">
                    <SkeletonLoader type="news" />
                    <SkeletonLoader type="news" />
                </div>
            </div>
        );
    }

    if (!data || !data.trending || data.trending.length === 0) return null;

    return (
        <div className="card p-6 h-full animate-fade-in delay-2 flex flex-col">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold flex items-center tracking-tight">
                    <TrendingUp className="w-5 h-5 mr-2 text-blue-500" />
                    Trending Now
                </h2>
                <span className="text-sm text-[var(--accent-blue)] cursor-pointer hover:underline">View All</span>
            </div>

            <div className="space-y-3 flex-1 overflow-y-auto pr-2 custom-scrollbar">
                {data.trending.map((stock) => {
                    const isPositive = stock.changePercent >= 0;
                    return (
                        <div
                            key={stock.ticker}
                            onClick={() => navigate(`/stock/${stock.ticker}`)}
                            className="flex items-center justify-between p-3 rounded-xl hover:bg-[var(--bg-card-hover)] transition-colors cursor-pointer group border border-transparent hover:border-[var(--border-color)]"
                        >
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-full bg-[var(--bg-secondary)] border border-[var(--border-color)] flex items-center justify-center font-bold text-sm">
                                    {stock.ticker.substring(0, 2)}
                                </div>
                                <div>
                                    <div className="font-bold text-[var(--text-primary)] group-hover:text-blue-400 transition-colors">
                                        {stock.ticker}
                                    </div>
                                    <div className="text-xs text-[var(--text-muted)] truncate max-w-[120px] sm:max-w-[160px]">
                                        {stock.name || stock.ticker}
                                    </div>
                                </div>
                            </div>

                            <div className="text-right">
                                <div className="font-semibold">${stock.price?.toFixed(2)}</div>
                                <div className={`flex items-center justify-end text-sm ${isPositive ? 'text-[var(--accent-green)]' : 'text-[var(--accent-red)]'}`}>
                                    {isPositive ? <ArrowUpRight className="w-3 h-3 mr-1" /> : <ArrowDownRight className="w-3 h-3 mr-1" />}
                                    {Math.abs(stock.changePercent || 0).toFixed(2)}%
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
