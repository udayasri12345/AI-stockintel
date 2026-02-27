import React from 'react';
import { MessageSquare, Users, LineChart } from 'lucide-react';
import SentimentGauge from '../shared/SentimentGauge';
import SkeletonLoader from '../shared/SkeletonLoader';

export default function SentimentPanel({ data, loading }) {
    if (loading) return <SkeletonLoader type="card" />;
    if (!data?.analysis?.sentiment) return null;

    const sentiment = data.analysis.sentiment;
    const breakdown = sentiment.analystBreakdown || { buy: 0, hold: 0, sell: 0 };
    const total = breakdown.buy + breakdown.hold + breakdown.sell || 1; // avoid division by zero

    const buyPct = (breakdown.buy / total) * 100;
    const holdPct = (breakdown.hold / total) * 100;
    const sellPct = (breakdown.sell / total) * 100;

    return (
        <div className="card p-6 h-full flex flex-col pt-8 animate-fade-in delay-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 h-full">
                {/* Left Side: Score & Gauge */}
                <div className="flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-[var(--border-color)] pb-8 md:pb-0 md:pr-8">
                    <SentimentGauge score={sentiment.score || 50} size="md" title="AI Sentiment Score" />

                    <div className="mt-6 w-full space-y-3">
                        <div className="flex justify-between items-center text-sm p-2 rounded bg-[var(--bg-secondary)] border border-[var(--border-color)]">
                            <span className="text-[var(--text-muted)] flex items-center"><NewspaperIcon className="w-4 h-4 mr-2" /> News Sentiment</span>
                            <span className={`font-semibold ${sentiment.newsSentiment === 'Positive' ? 'text-green-500' :
                                    sentiment.newsSentiment === 'Negative' ? 'text-red-500' : 'text-gray-400'
                                }`}>{sentiment.newsSentiment}</span>
                        </div>

                        <div className="flex justify-between items-start text-sm p-2 rounded bg-[var(--bg-secondary)] border border-[var(--border-color)]">
                            <span className="text-[var(--text-muted)] flex items-center shrink-0 w-24"><Users className="w-4 h-4 mr-2" /> Social</span>
                            <span className="font-semibold text-right leading-tight text-xs mt-0.5">{sentiment.socialSentiment}</span>
                        </div>
                    </div>
                </div>

                {/* Right Side: Analyst Ratings */}
                <div className="flex flex-col justify-center pl-0 md:pl-2">
                    <h3 className="text-sm font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-6 flex items-center">
                        <LineChart className="w-4 h-4 mr-2" />
                        Analyst Consensus:
                        <span className={`ml-2 px-2 py-0.5 rounded ${sentiment.analystConsensus?.includes('Buy') ? 'bg-green-500/20 text-green-500' :
                                sentiment.analystConsensus?.includes('Sell') ? 'bg-red-500/20 text-red-500' :
                                    'bg-gray-500/20 text-gray-400'
                            }`}>{sentiment.analystConsensus}</span>
                    </h3>

                    <div className="space-y-4">
                        {/* Buy Bar */}
                        <div>
                            <div className="flex justify-between text-sm mb-1 font-semibold">
                                <span className="text-green-500">Buy</span>
                                <span className="text-[var(--text-primary)]">{breakdown.buy} analysts</span>
                            </div>
                            <div className="h-2.5 w-full bg-[var(--bg-secondary)] rounded-full overflow-hidden">
                                <div className="h-full bg-green-500 transition-all duration-1000 ease-out" style={{ width: `${buyPct}%` }}></div>
                            </div>
                        </div>

                        {/* Hold Bar */}
                        <div>
                            <div className="flex justify-between text-sm mb-1 font-semibold">
                                <span className="text-gray-400">Hold</span>
                                <span className="text-[var(--text-primary)]">{breakdown.hold} analysts</span>
                            </div>
                            <div className="h-2.5 w-full bg-[var(--bg-secondary)] rounded-full overflow-hidden">
                                <div className="h-full bg-gray-400 transition-all duration-1000 ease-out" style={{ width: `${holdPct}%` }}></div>
                            </div>
                        </div>

                        {/* Sell Bar */}
                        <div>
                            <div className="flex justify-between text-sm mb-1 font-semibold">
                                <span className="text-red-500">Sell</span>
                                <span className="text-[var(--text-primary)]">{breakdown.sell} analysts</span>
                            </div>
                            <div className="h-2.5 w-full bg-[var(--bg-secondary)] rounded-full overflow-hidden">
                                <div className="h-full bg-red-500 transition-all duration-1000 ease-out" style={{ width: `${sellPct}%` }}></div>
                            </div>
                        </div>
                    </div>

                    {sentiment.investorSummary && (
                        <div className="mt-6 p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] shadow-inner text-sm italic text-[var(--text-secondary)]">
                            <span className="font-semibold block mb-1 text-[var(--text-primary)] not-italic flex items-center"><MessageSquare className="w-3 h-3 mr-1" /> AI Thesis</span>
                            "{sentiment.investorSummary}"
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

// Inline NewspaperIcon (since we didn't import it at the top to save space)
function NewspaperIcon(props) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2" />
            <path d="M18 14h-8" />
            <path d="M15 18h-5" />
            <path d="M10 6h8v4h-8V6Z" />
        </svg>
    );
}
