import React from 'react';
import { Newspaper, ExternalLink } from 'lucide-react';
import SkeletonLoader from '../shared/SkeletonLoader';

// Mock news since Yahoo finance text search API doesn't guarantee general market news easily without a scraper. 
// In production, an external News API or Claude RSS scraper would populate this.
const MOCK_MARKET_NEWS = [
    {
        id: 1,
        headline: "Fed signals potential rate adjustments coming this quarter, sending markets immediately higher",
        source: "Bloomberg / Reuters",
        time: "2 hours ago",
        sentiment: "positive"
    },
    {
        id: 2,
        headline: "Tech sector rallies after major semiconductor earnings beat Wall Street estimates across the board",
        source: "CNBC",
        time: "4 hours ago",
        sentiment: "positive"
    },
    {
        id: 3,
        headline: "Consumer spending data shows signs of cooling amidst rising inflation concerns",
        source: "Wall Street Journal",
        time: "5 hours ago",
        sentiment: "negative"
    },
    {
        id: 4,
        headline: "EV makers announce joint charging network to combat infrastructure hurdles and boost sales",
        source: "Financial Times",
        time: "6 hours ago",
        sentiment: "neutral"
    },
    {
        id: 5,
        headline: "Oil prices retreat from yearly highs on unexpected inventory build reports",
        source: "MarketWatch",
        time: "8 hours ago",
        sentiment: "neutral"
    }
];

export default function NewsFeed({ loading }) {
    if (loading) {
        return (
            <div className="card p-6 min-h-[400px]">
                <h2 className="text-xl font-bold mb-6 flex items-center">
                    <Newspaper className="w-5 h-5 mr-2 text-blue-500" /> Market News
                </h2>
                <div className="space-y-6">
                    <SkeletonLoader type="news" />
                    <SkeletonLoader type="news" />
                    <SkeletonLoader type="news" />
                </div>
            </div>
        );
    }

    return (
        <div className="card p-6 h-full animate-fade-in delay-3 flex flex-col">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold flex items-center tracking-tight">
                    <Newspaper className="w-5 h-5 mr-2 text-blue-500" />
                    Breaking News
                </h2>
                <span className="text-xs text-[var(--text-muted)]">Updated just now</span>
            </div>

            <div className="space-y-5 flex-1 overflow-y-auto pr-2 custom-scrollbar">
                {MOCK_MARKET_NEWS.map((news) => (
                    <div key={news.id} className="group cursor-pointer">
                        <div className="flex gap-3">
                            <div className={`mt-1 shrink-0 w-2 h-2 rounded-full ${news.sentiment === 'positive' ? 'bg-green-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' :
                                    news.sentiment === 'negative' ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]' :
                                        'bg-gray-400'
                                }`}></div>
                            <div>
                                <h4 className="font-semibold text-[var(--text-primary)] group-hover:text-blue-400 transition-colors leading-snug mb-1">
                                    {news.headline}
                                </h4>
                                <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                                    <span>{news.source} • {news.time}</span>
                                    <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
