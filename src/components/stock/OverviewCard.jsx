import React from 'react';
import { ArrowUpRight, ArrowDownRight, Globe, TrendingUp } from 'lucide-react';
import SkeletonLoader from '../shared/SkeletonLoader';

export default function OverviewCard({ data, loading }) {
    if (loading) {
        return <SkeletonLoader type="card" />;
    }

    if (!data?.price || !data?.analysis?.overview) return null;

    const { price } = data;
    const overview = data.analysis.overview;
    const isPositive = price.change >= 0;

    return (
        <div className="card p-6 h-full relative overflow-hidden bg-gradient-to-br from-[var(--bg-card)] to-[var(--bg-secondary)] border-t-[var(--border-color)]">
            {/* Top badges */}
            <div className="flex flex-wrap gap-2 mb-4 relative z-10">
                <span className="badge badge-blue flex items-center gap-1 shadow-sm">
                    <Globe className="w-3 h-3" /> {overview.sector}
                </span>
                <span className="badge border border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-muted)]">
                    {overview.industry}
                </span>
                {overview.marketCapClass && (
                    <span className="badge border border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-muted)]">
                        {overview.marketCapClass}
                    </span>
                )}
            </div>

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 relative z-10">
                <div>
                    <h1 className="text-3xl sm:text-4xl font-black bg-clip-text text-transparent bg-gradient-to-r from-[var(--text-primary)] to-[var(--text-muted)] tracking-tight">
                        {overview.companyName || price.ticker}
                    </h1>
                    <div className="text-[var(--text-muted)] font-medium mt-1 flex items-center gap-2">
                        <span className="text-[var(--text-primary)] font-bold">{price.ticker}</span> • {price.exchange || 'USD'}
                        {overview.employees && <span className="opacity-70">• {overview.employees} Employees</span>}
                    </div>
                </div>

                <div className="mt-4 md:mt-0 text-left md:text-right">
                    <div className="text-4xl font-bold font-mono tracking-tighter">
                        ${price.price?.toFixed(2)}
                    </div>
                    <div className={`mt-1 flex items-center md:justify-end text-lg font-semibold ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
                        {isPositive ? <ArrowUpRight className="w-5 h-5 mr-1" /> : <ArrowDownRight className="w-5 h-5 mr-1" />}
                        {isPositive ? '+' : ''}{price.change?.toFixed(2)} ({isPositive ? '+' : ''}{price.changePercent?.toFixed(2)}%)
                    </div>
                    <div className="text-xs text-[var(--text-muted)] mt-1">Market Close {price.marketState}</div>
                </div>
            </div>

            <div className="p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] shadow-inner text-sm leading-relaxed text-[var(--text-secondary)] relative z-10">
                {overview.description}
            </div>

            {overview.marketCap && (
                <div className="mt-6 flex flex-wrap gap-x-8 gap-y-4 pt-4 border-t border-[var(--border-color)]/50 relative z-10">
                    <div>
                        <div className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-1">Market Cap</div>
                        <div className="text-lg font-bold">{overview.marketCap}</div>
                    </div>
                    <div>
                        <div className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-1">Volume</div>
                        <div className="text-lg font-bold">{(price.volume / 1000000).toFixed(2)}M</div>
                    </div>
                    <div>
                        <div className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-1">Day Range</div>
                        <div className="text-lg font-bold">${price.dayLow?.toFixed(2)} - ${price.dayHigh?.toFixed(2)}</div>
                    </div>
                </div>
            )}
        </div>
    );
}
