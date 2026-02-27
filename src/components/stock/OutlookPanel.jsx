import React from 'react';
import { CalendarDays, AlertTriangle, Zap } from 'lucide-react';
import SkeletonLoader from '../shared/SkeletonLoader';

export default function OutlookPanel({ data, loading }) {
    if (loading) return null; // handled by parent

    const out = data?.analysis?.outlook;
    if (!out) return null;

    const outlooks = [
        { label: 'Short Term (0-3m)', data: out.shortTerm },
        { label: 'Mid Term (3-12m)', data: out.midTerm },
        { label: 'Long Term (1-5y)', data: out.longTerm }
    ];

    return (
        <div className="space-y-6 animate-fade-in delay-2">
            <h3 className="text-xl font-bold flex items-center mb-6">
                <CalendarDays className="w-6 h-6 mr-2 text-blue-500" /> AI Future Outlook
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {outlooks.map((period, idx) => {
                    if (!period.data) return null;

                    const isBullish = period.data.outlook?.toLowerCase().includes('bull');
                    const isBearish = period.data.outlook?.toLowerCase().includes('bear');

                    return (
                        <div key={idx} className="card p-5 border-t-4 border-t-transparent hover:border-t-blue-500 group transition-all">
                            <div className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">{period.label}</div>
                            <div className={`text-xl font-black tracking-tight mb-3 ${isBullish ? 'text-green-500' : isBearish ? 'text-red-500' : 'text-gray-400'
                                }`}>
                                {period.data.outlook}
                            </div>
                            <p className="text-sm text-[var(--text-secondary)] leading-relaxed relative z-10 transition-colors group-hover:text-[var(--text-primary)]">
                                {period.data.summary}
                            </p>
                        </div>
                    );
                })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                <div className="card p-5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-red-500/10 text-red-500"><AlertTriangle className="w-5 h-5" /></div>
                        <div>
                            <div className="text-sm font-semibold text-[var(--text-muted)] uppercase">Risk Level</div>
                            <div className="text-lg font-bold">{out.riskLevel}</div>
                        </div>
                    </div>
                </div>
                <div className="card p-5 flex items-center justify-between overflow-hidden relative">
                    <div className="absolute right-0 top-0 bottom-0 w-1/2 bg-gradient-to-l from-blue-500/20 to-transparent pointer-events-none"></div>
                    <div className="flex items-center gap-3 relative z-10">
                        <div className="p-2 rounded-lg bg-blue-500/10 text-blue-500"><Zap className="w-5 h-5" /></div>
                        <div>
                            <div className="text-sm font-semibold text-[var(--text-muted)] uppercase">Growth Potential</div>
                            <div className="text-lg font-bold flex items-center">
                                {out.growthPotential} <span className="text-sm text-[var(--text-muted)] ml-1">/ 10</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
