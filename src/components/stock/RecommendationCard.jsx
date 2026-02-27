import React from 'react';
import { Target, ShieldAlert, Crosshair, ArrowRight } from 'lucide-react';
import SkeletonLoader from '../shared/SkeletonLoader';

export default function RecommendationCard({ data, loading }) {
    if (loading) return <SkeletonLoader type="card" />;
    if (!data?.analysis?.recommendation) return null;

    const rec = data.analysis.recommendation;

    const isBuy = rec.action?.toLowerCase().includes('buy');
    const isSell = rec.action?.toLowerCase().includes('sell');
    const isHold = rec.action?.toLowerCase().includes('hold');

    let bgGradient = 'from-gray-500/20 to-gray-500/5';
    let accentColor = 'text-gray-400';
    let glowColor = 'bg-gray-500/10';
    let barColor = 'bg-gray-400';

    if (isBuy) {
        bgGradient = 'from-green-500/20 to-green-500/5';
        accentColor = 'text-green-500';
        glowColor = 'bg-green-500/10';
        barColor = 'bg-gradient-to-r from-green-400 to-green-600';
    } else if (isSell) {
        bgGradient = 'from-red-500/20 to-red-500/5';
        accentColor = 'text-red-500';
        glowColor = 'bg-red-500/10';
        barColor = 'bg-gradient-to-r from-red-400 to-red-600';
    }

    return (
        <div className={`card p-8 border-l-4 overflow-hidden relative ${isBuy ? 'border-l-green-500' : isSell ? 'border-l-red-500' : 'border-l-gray-400'
            } bg-gradient-to-r ${bgGradient} animate-fade-in delay-5`}>
            {/* Background glow decoration */}
            <div className={`absolute top-0 right-0 w-64 h-64 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none ${glowColor}`}></div>

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 relative z-10">
                <div>
                    <div className="text-xs font-black text-[var(--text-muted)] uppercase tracking-widest mb-2 flex items-center">
                        <Target className="w-3 h-3 mr-1" /> AI Action Signal
                    </div>
                    <div className={`text-5xl sm:text-6xl font-black uppercase tracking-tighter drop-shadow-lg ${accentColor}`}>
                        {rec.action}
                    </div>
                    {rec.category && (
                        <div className="mt-3 inline-block badge border border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-primary)] px-4 py-1.5 shadow-sm">
                            <span className="opacity-70 mr-2">Strategy:</span> <span className="font-bold">{rec.category}</span>
                        </div>
                    )}
                </div>

                <div className="mt-6 md:mt-0 w-full md:w-64">
                    <div className="flex justify-between items-center mb-2">
                        <div className="text-sm font-semibold uppercase tracking-wider">AI Confidence</div>
                        <div className="text-lg font-bold">{rec.confidence}%</div>
                    </div>
                    <div className="h-3 w-full bg-[var(--bg-secondary)] rounded-full overflow-hidden shadow-inner border border-[var(--border-color)]/50">
                        <div className={`h-full ${barColor} transition-all duration-1000 ease-out`} style={{ width: `${rec.confidence || 0}%` }}></div>
                    </div>
                </div>
            </div>

            <div className="p-5 rounded-2xl bg-[var(--bg-card)]/80 backdrop-blur-sm border border-[var(--border-color)] shadow-xl relative z-10 mb-6 group">
                <h4 className="text-sm font-bold text-[var(--text-primary)] mb-2 flex items-center">
                    <Crosshair className="w-4 h-4 mr-2" /> AI Thesis & Reasoning
                </h4>
                <p className="text-[var(--text-secondary)] leading-relaxed group-hover:text-[var(--text-primary)] transition-colors">
                    {rec.reasoning}
                </p>
            </div>

            {(rec.targetPrice || rec.stopLoss) && (
                <div className="grid grid-cols-2 gap-4 relative z-10 border-t border-[var(--border-color)]/50 pt-6">
                    {rec.targetPrice && (
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 rounded-xl bg-green-500/10 text-green-500 border border-green-500/20">
                                <Target className="w-5 h-5" />
                            </div>
                            <div>
                                <div className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest">Price Target</div>
                                <div className="text-xl font-bold font-mono tracking-tight">{rec.targetPrice}</div>
                            </div>
                        </div>
                    )}
                    {rec.stopLoss && (
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 rounded-xl bg-red-500/10 text-red-500 border border-red-500/20">
                                <ShieldAlert className="w-5 h-5" />
                            </div>
                            <div>
                                <div className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest">Stop Loss</div>
                                <div className="text-xl font-bold font-mono tracking-tight">{rec.stopLoss}</div>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
