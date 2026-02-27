import React from 'react';
import { Activity } from 'lucide-react';
import SentimentGauge from '../shared/SentimentGauge';

export default function MarketSentiment() {
    // Static mock score for market sentiment, this could be fetched from CNN Fear/Greed API
    const marketScore = 68; // Greed

    return (
        <div className="card p-6 h-full animate-fade-in delay-4 flex flex-col">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold flex items-center tracking-tight">
                    <Activity className="w-5 h-5 mr-2 text-blue-500" />
                    Market Sentiment
                </h2>
            </div>

            <div className="flex-1 flex flex-col items-center justify-center mt-4">
                <SentimentGauge score={marketScore} size="lg" title="Fear & Greed Index" />
            </div>

            <div className="mt-8 grid grid-cols-2 gap-4">
                <div className="p-3 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)]">
                    <div className="text-xs text-[var(--text-muted)] uppercase mb-1 font-semibold">VIX Index</div>
                    <div className="text-lg font-bold">14.23</div>
                    <div className="text-xs text-[var(--accent-green)]">-2.4%</div>
                </div>
                <div className="p-3 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)]">
                    <div className="text-xs text-[var(--text-muted)] uppercase mb-1 font-semibold">Put/Call Ratio</div>
                    <div className="text-lg font-bold">0.82</div>
                    <div className="text-xs text-[var(--accent-green)]">Bullish Base</div>
                </div>
            </div>
        </div>
    );
}
