import React from 'react';
import { useDashboardData } from '../hooks/useDashboardData';
import MarketOverview from '../components/dashboard/MarketOverview';
import TrendingStocks from '../components/dashboard/TrendingStocks';
import MarketSentiment from '../components/dashboard/MarketSentiment';
import NewsFeed from '../components/dashboard/NewsFeed';
import AIStockOfDay from '../components/dashboard/AIStockOfDay';
import { RefreshCw } from 'lucide-react';

export default function Dashboard() {
    const { marketData, trending, loading, error } = useDashboardData();

    return (
        <div className="space-y-10 pb-12">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-[var(--text-primary)] to-[var(--text-muted)]">
                        Market Dashboard
                    </h1>
                    <p className="text-[var(--text-muted)] text-sm mt-1">Real-time US stock market intelligence</p>
                </div>
                <div className="flex items-center gap-3 self-start sm:self-auto">
                    {error && <span className="text-red-500 text-sm hidden md:block">{error}</span>}
                    <div className="badge border border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-muted)] flex items-center py-1.5 px-3">
                        <span className="w-2 h-2 rounded-full bg-green-500 mr-2 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></span>
                        US Market Open
                    </div>
                </div>
            </div>

            {/* Market Overview Top Row */}
            <MarketOverview data={marketData} loading={loading} />

            {/* Main Grid Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column (Trends & News) */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-[400px]">
                        <TrendingStocks data={trending} loading={loading} />
                        <NewsFeed loading={loading} />
                    </div>

                    <div className="card p-8 min-h-[300px] flex items-center justify-center">
                        <div className="text-center">
                            <h3 className="text-lg font-bold mb-2 text-[var(--text-muted)]">Sector Performance</h3>
                            <p className="text-sm text-[var(--text-muted)] opacity-70">Chart visualization incoming...</p>
                        </div>
                    </div>
                </div>

                {/* Right Column (AI Insights & Sentiment) */}
                <div className="flex flex-col gap-6">
                    <div className="h-[400px]">
                        <AIStockOfDay loading={loading} />
                    </div>
                    <div className="h-[300px]">
                        <MarketSentiment />
                    </div>
                </div>
            </div>
        </div>
    );
}
