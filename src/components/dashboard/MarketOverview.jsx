import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import SkeletonLoader from '../shared/SkeletonLoader';

export default function MarketOverview({ data, loading }) {
    if (loading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <SkeletonLoader type="metric" />
                <SkeletonLoader type="metric" />
                <SkeletonLoader type="metric" />
            </div>
        );
    }

    if (!data || !Array.isArray(data)) return null;

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-fade-in delay-1">
            {data.map((index) => {
                const isPositive = index.changePercent >= 0;
                return (
                    <div key={index.ticker} className="card p-5 flex flex-col justify-between relative overflow-hidden group">
                        {/* Background glow effect based on positive/negative */}
                        <div className={`absolute -right-10 -top-10 w-32 h-32 rounded-full blur-3xl opacity-20 transition-opacity group-hover:opacity-40 ${isPositive ? 'bg-green-500' : 'bg-red-500'}`}></div>

                        <div className="flex justify-between items-start mb-2 relative z-10">
                            <div>
                                <h3 className="text-[var(--text-secondary)] font-medium">{index.name}</h3>
                                <div className="text-2xl font-bold mt-1 tracking-tight">
                                    {index.price ? index.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : 'N/A'}
                                </div>
                            </div>
                            <div className={`p-2 rounded-lg ${isPositive ? 'bg-[var(--accent-green-soft)] text-[var(--accent-green)]' : 'bg-[var(--accent-red-soft)] text-[var(--accent-red)]'}`}>
                                {isPositive ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
                            </div>
                        </div>

                        <div className={`flex items-center text-sm font-semibold relative z-10 ${isPositive ? 'text-[var(--accent-green)]' : 'text-[var(--accent-red)]'}`}>
                            {isPositive ? '+' : ''}{index.change?.toFixed(2)}{' '}
                            <span className="ml-1 opacity-80">({isPositive ? '+' : ''}{index.changePercent?.toFixed(2)}%)</span>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
