import React from 'react';
import { BadgeDollarSign, Ratio, TrendingUp, HandCoins, Building2, BarChart3, Activity } from 'lucide-react';
import SkeletonLoader from '../shared/SkeletonLoader';

export default function FundamentalsGrid({ data, loading }) {
    if (loading) {
        return (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[...Array(8)].map((_, i) => <SkeletonLoader key={i} type="metric" />)}
            </div>
        );
    }

    if (!data?.analysis?.fundamentals) return null;

    const f = data.analysis.fundamentals;
    const p = data.price; // Real-time price

    const metrics = [
        { label: 'P/E Ratio', value: f.peRatio || 'N/A', icon: Ratio, color: 'text-blue-400' },
        { label: 'EPS', value: f.eps ? `$${f.eps}` : 'N/A', icon: BadgeDollarSign, color: 'text-green-400' },
        { label: 'Revenue', value: f.revenue || 'N/A', icon: Building2, color: 'text-purple-400' },
        { label: 'Rev Growth', value: f.revenueGrowth || 'N/A', icon: TrendingUp, color: 'text-green-500' },
        { label: 'Net Profit', value: f.netProfit || 'N/A', icon: HandCoins, color: 'text-amber-400' },
        { label: 'Profit Margin', value: f.profitMargin || 'N/A', icon: BarChart3, color: 'text-[var(--accent-blue)]' },
        { label: 'ROE', value: f.roe || 'N/A', icon: Activity, color: 'text-[var(--accent-green)]' },
        { label: 'Div Yield', value: f.dividendYield || 'N/A', icon: BadgeDollarSign, color: 'text-indigo-400' },
    ];

    // 52 Week Range calculation
    const rangeHigh = p?.fiftyTwoWeekHigh;
    const rangeLow = p?.fiftyTwoWeekLow;
    const currentPrice = p?.price;
    let rangePercent = 50;

    if (rangeHigh && rangeLow && currentPrice) {
        rangePercent = ((currentPrice - rangeLow) / (rangeHigh - rangeLow)) * 100;
        rangePercent = Math.max(0, Math.min(100, rangePercent));
    }

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-in delay-2">
                {metrics.map((m, idx) => (
                    <div key={idx} className="card p-4 flex items-start gap-3 group relative overflow-hidden">
                        <div className={`p-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border-color)] group-hover:scale-110 transition-transform ${m.color}`}>
                            <m.icon className="w-5 h-5" />
                        </div>
                        <div>
                            <div className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-1">{m.label}</div>
                            <div className="text-lg font-bold tracking-tight">{m.value}</div>
                        </div>
                        {/* Hover highlight */}
                        <div className={`absolute -right-6 -bottom-6 w-16 h-16 rounded-full blur-2xl opacity-0 group-hover:opacity-10 transition-opacity bg-current ${m.color}`}></div>
                    </div>
                ))}
            </div>

            {rangeHigh && rangeLow && (
                <div className="card p-5 animate-fade-in delay-3">
                    <h3 className="text-sm font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-4">52-Week Range</h3>
                    <div className="flex items-center justify-between font-mono text-sm mb-2 font-semibold">
                        <span>${rangeLow.toFixed(2)}</span>
                        <span className="text-[var(--text-primary)] font-bold text-base bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-green-500">${currentPrice.toFixed(2)}</span>
                        <span>${rangeHigh.toFixed(2)}</span>
                    </div>
                    <div className="relative h-2.5 w-full bg-[var(--border-color)] rounded-full overflow-hidden">
                        <div className="absolute top-0 bottom-0 left-0 bg-gradient-to-r from-red-500 via-amber-500 to-green-500 w-full opacity-30"></div>
                        <div
                            className="absolute top-0 bottom-0 border-r-2 border-[var(--text-primary)] shadow-[0_0_10px_var(--text-primary)] bg-gradient-to-r from-blue-500 to-blue-400 transition-all duration-1000 ease-out"
                            style={{ width: `${rangePercent}%` }}
                        >
                            <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-4 h-4 rounded-full border-[3px] border-[var(--bg-card)] bg-blue-500 shadow-md"></div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
