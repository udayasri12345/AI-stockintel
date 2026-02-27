import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Compass, Filter, Sparkles, ArrowRight, ShieldCheck, AlertTriangle } from 'lucide-react';
import SkeletonLoader from '../components/shared/SkeletonLoader';

export default function Discovery() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [results, setResults] = useState(null);
    const [error, setError] = useState(null);

    const [filters, setFilters] = useState({
        sector: 'Any',
        marketCap: 'Any',
        riskLevel: 'Moderate',
        investmentStyle: 'Growth'
    });

    const handleDiscover = async () => {
        setLoading(true);
        setError(null);
        setResults(null);

        try {
            const res = await fetch('/api/discover', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ filters })
            });

            const data = await res.json();
            if (data.error) throw new Error(data.error);

            setResults(data.stocks || []);
        } catch (err) {
            console.error(err);

            let displayError = 'AI Discovery engine failed to load suggestions. Please try again.';
            if (err.message.includes('ANTHROPIC_API_KEY')) {
                displayError = 'API Key Missing: Please provide a valid ANTHROPIC_API_KEY in the backend server environment variables.';
            } else if (err.message.includes('Claude API error 401')) {
                displayError = 'Unauthorized: Your Anthropic API key is invalid or has expired. Please check your key and restart the server.';
            } else if (err.message.includes('Claude API error')) {
                displayError = `AI Service Error: ${err.message}`;
            }

            setError(displayError);
        } finally {
            setLoading(false);
        }
    };

    const formUpdate = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    return (
        <div className="space-y-10 max-w-7xl mx-auto pb-16 animate-fade-in">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
                <div>
                    <div className="flex items-center gap-3">
                        <h1 className="text-3xl sm:text-4xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">
                            AI Stock Discovery
                        </h1>
                        <span className="badge badge-amber flex items-center shadow-glow">
                            <Sparkles className="w-3 h-3 mr-1" /> Powered
                        </span>
                    </div>
                    <p className="text-[var(--text-muted)] mt-2">Find hidden gems based on real-time market conditions and your criteria</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
                {/* Sidebar Filters */}
                <div className="card p-8 h-fit sticky top-10">
                    <h2 className="text-lg font-bold flex items-center mb-6 text-[var(--text-primary)]">
                        <Filter className="w-5 h-5 mr-2 text-blue-500" /> Screening Criteria
                    </h2>

                    <div className="space-y-6">
                        <div>
                            <label className="block text-sm font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Sector</label>
                            <select
                                title="Sector"
                                className="w-full bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2.5 outline-none transition-colors"
                                value={filters.sector}
                                onChange={(e) => formUpdate('sector', e.target.value)}
                            >
                                {['Any', 'Technology', 'Healthcare', 'Financials', 'Energy', 'Consumer Discretionary'].map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Market Cap</label>
                            <select
                                title="Market Cap"
                                className="w-full bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2.5 outline-none transition-colors"
                                value={filters.marketCap}
                                onChange={(e) => formUpdate('marketCap', e.target.value)}
                            >
                                {['Any', 'Large Cap', 'Mid Cap', 'Small Cap'].map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Risk Tolerance</label>
                            <select
                                title="Risk Tolerance"
                                className="w-full bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2.5 outline-none transition-colors"
                                value={filters.riskLevel}
                                onChange={(e) => formUpdate('riskLevel', e.target.value)}
                            >
                                {['Low', 'Moderate', 'High'].map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Style</label>
                            <select
                                title="Style"
                                className="w-full bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2.5 outline-none transition-colors"
                                value={filters.investmentStyle}
                                onChange={(e) => formUpdate('investmentStyle', e.target.value)}
                            >
                                {['Growth', 'Value', 'Dividend', 'Momentum'].map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                        </div>

                        <button
                            onClick={handleDiscover}
                            disabled={loading}
                            className="w-full btn-primary flex items-center justify-center pt-3 pb-3 mt-4 disabled:opacity-50 disabled:cursor-not-allowed group"
                        >
                            {loading ? (
                                <><span className="w-5 h-5 mr-2 border-2 border-white/20 border-t-white rounded-full animate-spin"></span> Scanning Markets...</>
                            ) : (
                                <><Sparkles className="w-5 h-5 mr-2" /> Generate Ideas</>
                            )}
                        </button>
                    </div>
                </div>

                {/* Results Area */}
                <div className="lg:col-span-3">
                    {error && (
                        <div className="p-4 mb-6 text-sm text-red-400 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center">
                            <AlertTriangle className="w-5 h-5 mr-3 shrink-0" />
                            {error}
                        </div>
                    )}

                    {!results && !loading && !error && (
                        <div className="card p-12 border-dashed border-2 bg-transparent text-center h-[500px] flex flex-col items-center justify-center">
                            <div className="w-20 h-20 bg-[var(--bg-card)] rounded-full flex items-center justify-center text-blue-500/50 mb-4 shadow-inner">
                                <Compass className="w-10 h-10" />
                            </div>
                            <h3 className="text-xl font-bold mb-2 text-[var(--text-primary)]">Ready to discover</h3>
                            <p className="text-[var(--text-muted)] max-w-md">Configure your criteria on the left and let AI scan the market for the perfect opportunities.</p>
                        </div>
                    )}

                    {loading && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <SkeletonLoader type="card" />
                            <SkeletonLoader type="card" />
                            <SkeletonLoader type="card" />
                            <SkeletonLoader type="card" />
                        </div>
                    )}

                    {results && results.length > 0 && (
                        <div className="space-y-6 animate-slide-up">
                            <div className="flex items-center justify-between px-2">
                                <h3 className="text-xl font-bold">Found {results.length} Matches</h3>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {results.map((stock, i) => (
                                    <div key={i} className="card p-8 group hover:-translate-y-1 transition-all border-l-4 border-l-blue-500 flex flex-col">
                                        <div className="flex justify-between items-start mb-4">
                                            <div>
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className="text-xl font-black bg-clip-text text-transparent bg-gradient-to-r from-[var(--text-primary)] to-[var(--text-muted)] tracking-tight">{stock.ticker}</span>
                                                    <span className={`badge ${stock.signal === 'Buy' ? 'badge-green' :
                                                        stock.signal === 'Sell' ? 'badge-red' : 'bg-gray-500/10 text-gray-400'
                                                        }`}>{stock.signal}</span>
                                                </div>
                                                <div className="text-sm font-semibold text-[var(--text-muted)] truncate max-w-[200px]">{stock.companyName}</div>
                                            </div>

                                            <div className="text-right">
                                                <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-500 font-bold flex items-center text-sm border border-blue-500/20">
                                                    AI Score: {stock.aiScore}/10
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap gap-2 mb-4">
                                            <span className="text-xs px-2 py-1 rounded bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-muted)]">{stock.sector}</span>
                                            <span className="text-xs px-2 py-1 rounded bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-muted)]">{stock.marketCapClass}</span>
                                            <span className="text-xs px-2 py-1 rounded bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-muted)] flex items-center">
                                                <ShieldCheck className="w-3 h-3 mr-1" /> {stock.riskLevel} Risk
                                            </span>
                                        </div>

                                        <div className="p-4 rounded-xl bg-[var(--bg-secondary)]/50 border border-[var(--border-color)] mb-6 text-sm italic text-[var(--text-secondary)] leading-relaxed flex-1">
                                            "{stock.reason}"
                                        </div>

                                        <button
                                            onClick={() => navigate(`/stock/${stock.ticker}`)}
                                            className="w-full py-2.5 rounded-lg border border-[var(--border-color)] hover:border-blue-500 text-[var(--text-primary)] hover:text-blue-400 font-semibold flex items-center justify-center transition-colors group/btn mt-auto"
                                        >
                                            Analyze Profile <ArrowRight className="w-4 h-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
