import React from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import SkeletonLoader from '../shared/SkeletonLoader';

export default function AIStockOfDay({ loading }) {
    const navigate = useNavigate();
    // Using a mock for the dashboard layout, AI Stock of Day could also be fetched from API
    const stock = {
        ticker: 'NVDA',
        name: 'NVIDIA Corporation',
        reason: 'Recent supply chain reports indicate significantly higher than expected demand for next-generation Blackwell chips, suggesting another massive beat in upcoming earnings.',
        price: '$890.45',
        change: '+3.2%',
        sector: 'Technology'
    };

    if (loading) {
        return <SkeletonLoader type="card" />;
    }

    return (
        <div className="card p-6 border-blue-500/30 bg-gradient-to-br from-[var(--bg-card)] to-[var(--bg-primary)] overflow-hidden relative group animate-fade-in delay-5 h-full flex flex-col">
            {/* Decorative gradient orb */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>

            <div className="flex items-center gap-2 mb-4 relative z-10">
                <div className="p-1.5 rounded-lg bg-blue-500/20 text-blue-400">
                    <Sparkles className="w-5 h-5" />
                </div>
                <h2 className="text-xl font-bold tracking-tight">AI Highlight</h2>
                <div className="ml-auto badge badge-blue flex items-center gap-1 cursor-pointer">
                    Beta <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse inline-block ml-1"></span>
                </div>
            </div>

            <div className="flex-1 flex flex-col justify-center relative z-10">
                <div className="mb-4 flex items-end justify-between">
                    <div>
                        <div className="text-3xl font-black bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500 mb-1">
                            {stock.ticker}
                        </div>
                        <div className="text-sm font-medium text-[var(--text-muted)]">{stock.name}</div>
                    </div>
                    <div className="text-right">
                        <div className="text-xl font-bold">{stock.price}</div>
                        <div className="text-sm font-bold text-[var(--accent-green)]">{stock.change}</div>
                    </div>
                </div>

                <div className="p-4 rounded-xl bg-[var(--bg-secondary)]/50 border border-[var(--border-color)] mb-6 text-sm leading-relaxed">
                    <span className="font-semibold block mb-1">AI Thesis:</span>
                    {stock.reason}
                </div>

                <button
                    onClick={() => navigate(`/stock/${stock.ticker}`)}
                    className="btn-primary w-full flex items-center justify-center group/btn mt-auto"
                >
                    Analyze Full Profile
                    <ArrowRight className="w-4 h-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
                </button>
            </div>
        </div>
    );
}
