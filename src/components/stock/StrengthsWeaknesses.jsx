import React from 'react';
import { ShieldCheck, ShieldAlert, Zap } from 'lucide-react';

export default function StrengthsWeaknesses({ data, loading }) {
    if (loading) return null; // handled by parent

    const strengths = data?.analysis?.strengths || [];
    const weaknesses = data?.analysis?.weaknesses || [];

    if (strengths.length === 0 && weaknesses.length === 0) return null;

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-in delay-3 mt-8">
            {/* Bull Case */}
            <div className="card p-6 border-t-4 border-t-green-500 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/5 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 group-hover:bg-green-500/10 transition-colors"></div>
                <h3 className="text-xl font-bold flex items-center mb-6 text-green-400">
                    <ShieldCheck className="w-6 h-6 mr-2" />
                    The Bull Case (Strengths)
                </h3>
                <ul className="space-y-4">
                    {strengths.map((s, i) => (
                        <li key={i} className="flex items-start gap-3">
                            <div className="mt-1 bg-green-500/20 text-green-500 p-1 rounded-md shrink-0">
                                <Zap className="w-3 h-3" />
                            </div>
                            <div>
                                <h4 className="font-semibold text-[var(--text-primary)] mb-1">{s.title}</h4>
                                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{s.description}</p>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>

            {/* Bear Case */}
            <div className="card p-6 border-t-4 border-t-red-500 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 group-hover:bg-red-500/10 transition-colors"></div>
                <h3 className="text-xl font-bold flex items-center mb-6 text-red-500">
                    <ShieldAlert className="w-6 h-6 mr-2" />
                    The Bear Case (Weaknesses)
                </h3>
                <ul className="space-y-4">
                    {weaknesses.map((w, i) => (
                        <li key={i} className="flex items-start gap-3">
                            <div className="mt-1 bg-red-500/20 text-red-500 p-1 rounded-md shrink-0">
                                <Zap className="w-3 h-3 rotate-180" />
                            </div>
                            <div>
                                <h4 className="font-semibold text-[var(--text-primary)] mb-1">{w.title}</h4>
                                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{w.description}</p>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}
