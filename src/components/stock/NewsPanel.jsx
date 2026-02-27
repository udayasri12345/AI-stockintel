import React from 'react';
import { Newspaper, ExternalLink } from 'lucide-react';
import SkeletonLoader from '../shared/SkeletonLoader';

export default function NewsPanel({ data, loading }) {
    if (loading) {
        return (
            <div className="space-y-4">
                <SkeletonLoader type="news" />
                <SkeletonLoader type="news" />
                <SkeletonLoader type="news" />
            </div>
        );
    }

    const news = data?.analysis?.news;
    if (!news || news.length === 0) return null;

    return (
        <div className="space-y-4 animate-fade-in delay-4">
            <h3 className="text-lg font-bold flex items-center mb-6">
                <Newspaper className="w-5 h-5 mr-2 text-blue-500" /> Latest Company News
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {news.map((item, idx) => (
                    <div key={idx} className="card p-5 group cursor-pointer flex flex-col justify-between">
                        <div>
                            <div className="flex justify-between items-start mb-3">
                                <span className={`badge ${item.sentiment === 'Positive' ? 'badge-green' :
                                        item.sentiment === 'Negative' ? 'badge-red' :
                                            'bg-gray-500/10 text-gray-400'
                                    }`}>
                                    {item.sentiment}
                                </span>
                                <span className="text-xs text-[var(--text-muted)] flex items-center gap-1">
                                    {item.date} <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                                </span>
                            </div>
                            <h4 className="font-bold text-[var(--text-primary)] text-lg mb-2 group-hover:text-blue-400 transition-colors leading-snug">
                                {item.headline}
                            </h4>
                            <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-4">
                                {item.summary}
                            </p>
                        </div>

                        <div className="flex items-center text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">
                            Source: <span className="text-[var(--text-primary)] ml-1">{item.source}</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
