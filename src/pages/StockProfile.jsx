import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStockProfile } from '../hooks/useStockProfile';
import OverviewCard from '../components/stock/OverviewCard';
import FundamentalsGrid from '../components/stock/FundamentalsGrid';
import PriceChart from '../components/stock/PriceChart';
import NewsPanel from '../components/stock/NewsPanel';
import StrengthsWeaknesses from '../components/stock/StrengthsWeaknesses';
import SentimentPanel from '../components/stock/SentimentPanel';
import OutlookPanel from '../components/stock/OutlookPanel';
import RecommendationCard from '../components/stock/RecommendationCard';
import { Plus, Check, ArrowLeft, RefreshCw } from 'lucide-react';

export default function StockProfile() {
    const { ticker } = useParams();
    const navigate = useNavigate();
    const { data, loading, error } = useStockProfile(ticker);

    const [inWatchlist, setInWatchlist] = useState(() => {
        // Basic local state check
        try {
            const list = JSON.parse(localStorage.getItem('stock_watchlist') || '[]');
            return list.includes(ticker);
        } catch { return false; }
    });

    const toggleWatchlist = () => {
        try {
            let list = JSON.parse(localStorage.getItem('stock_watchlist') || '[]');
            if (inWatchlist) {
                list = list.filter(t => t !== ticker);
            } else {
                list.push(ticker);
            }
            localStorage.setItem('stock_watchlist', JSON.stringify(list));
            setInWatchlist(!inWatchlist);
        } catch (err) {
            console.error(err);
        }
    };

    const [activeTab, setActiveTab] = useState('overview'); // overview, analysis, news

    // Handle completely failed state
    if (!loading && error && !data) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] text-center p-6">
                <div className="w-16 h-16 mb-6 rounded-full bg-red-500/10 flex items-center justify-center border border-red-500/20 text-red-500">
                    <span className="text-2xl font-bold font-mono">!</span>
                </div>
                <h2 className="text-2xl font-bold mb-2">Analysis Failed</h2>
                <p className="text-[var(--text-muted)] max-w-md mb-8">{error}</p>
                <button onClick={() => navigate('/')} className="btn-primary flex items-center">
                    <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-6 pb-12 max-w-7xl mx-auto">
            {/* Top Banner & Navigation */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[var(--border-color)] pb-4">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate(-1)}
                        className="p-2 rounded-full hover:bg-[var(--bg-card-hover)] text-[var(--text-secondary)] transition-colors hidden sm:block"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </button>

                    <div className="bg-[var(--bg-card)] p-1 rounded-lg flex border border-[var(--border-color)] shadow-sm">
                        {['overview', 'analysis', 'news'].map(tab => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`capitalize px-4 py-1.5 text-sm font-semibold rounded-md transition-all ${activeTab === tab
                                        ? 'bg-blue-500 text-white shadow-md shadow-blue-500/20'
                                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]'
                                    }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-auto">
                    {error && <span className="text-amber-500 text-sm flex items-center"><RefreshCw className="w-3 h-3 mr-1 animate-spin" /> AI Analysis running...</span>}
                    <button
                        onClick={toggleWatchlist}
                        className={`flex items-center text-sm font-semibold px-4 py-2 rounded-lg transition-all ${inWatchlist
                                ? 'bg-green-500/10 text-green-500 border border-green-500/20 hover:bg-green-500/20'
                                : 'bg-[var(--bg-card)] border border-[var(--border-color)] hover:border-blue-500 hover:text-blue-500'
                            }`}
                    >
                        {inWatchlist ? <Check className="w-4 h-4 mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
                        {inWatchlist ? 'Saved' : 'Watchlist'}
                    </button>
                </div>
            </div>

            {activeTab === 'overview' && (
                <div className="space-y-6 animate-fade-in">
                    <OverviewCard data={data} loading={loading} />

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2">
                            <PriceChart ticker={ticker} />
                        </div>
                        <div>
                            <RecommendationCard data={data} loading={loading} />
                        </div>
                    </div>

                    <FundamentalsGrid data={data} loading={loading} />
                </div>
            )}

            {activeTab === 'analysis' && (
                <div className="space-y-6 animate-fade-in">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <SentimentPanel data={data} loading={loading} />
                        <OutlookPanel data={data} loading={loading} />
                    </div>

                    <StrengthsWeaknesses data={data} loading={loading} />

                    {/* Tips / Summary from AI */}
                    {data?.analysis?.tips && data.analysis.tips.length > 0 && (
                        <div className="card p-6 border-t-4 border-blue-500 mt-8">
                            <h3 className="text-xl font-bold mb-6 flex items-center">
                                <span className="p-1 rounded bg-blue-500/20 text-blue-500 mr-3">💡</span>
                                AI Strategic Tips
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {data.analysis.tips.map((tip, i) => (
                                    <div key={i} className="p-5 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] shadow-sm hover:border-blue-500/50 transition-colors">
                                        <h4 className="font-bold mb-2 text-[var(--text-primary)]">{tip.title}</h4>
                                        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{tip.description}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {activeTab === 'news' && (
                <div className="animate-fade-in">
                    <NewsPanel data={data} loading={loading} />
                </div>
            )}

            {/* Persistent Disclaimer */}
            {!loading && (
                <div className="mt-16 text-center text-xs text-[var(--text-muted)] p-6 border-t border-[var(--border-color)]">
                    <p>This application provides informational insights generated by AI and public financial data.</p>
                    <p className="font-semibold text-[var(--text-secondary)] mt-1">This is NOT financial advice. Always do your own research before investing.</p>
                </div>
            )}
        </div>
    );
}
