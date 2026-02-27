import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2, ArrowUpRight, ArrowDownRight, Compass } from 'lucide-react';

export default function Watchlist() {
    const [watchlist, setWatchlist] = useState([]);
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    // Load from local storage
    useEffect(() => {
        try {
            const saved = JSON.parse(localStorage.getItem('stock_watchlist') || '[]');
            setWatchlist(saved);
        } catch {
            setWatchlist([]);
        }
    }, []);

    // Fetch prices for watchlist items
    useEffect(() => {
        if (watchlist.length === 0) {
            setLoading(false);
            setData([]);
            return;
        }

        let isMounted = true;

        async function fetchPrices() {
            setLoading(true);
            try {
                const promises = watchlist.map(ticker =>
                    fetch(`/api/price/${ticker}`).then(res => res.json())
                );
                const results = await Promise.allSettled(promises);

                if (isMounted) {
                    const prices = results
                        .filter(r => r.status === 'fulfilled' && !r.value.error)
                        .map(r => r.value);

                    setData(prices);
                }
            } catch (err) {
                console.error("Watchlist fetch failed:", err);
            } finally {
                if (isMounted) setLoading(false);
            }
        }

        fetchPrices();

        return () => { isMounted = false; };
    }, [watchlist]);

    const removeFromWatchlist = (e, tickerToRemove) => {
        e.stopPropagation();
        const updated = watchlist.filter(t => t !== tickerToRemove);
        setWatchlist(updated);
        localStorage.setItem('stock_watchlist', JSON.stringify(updated));
    };

    if (watchlist.length === 0) {
        return (
            <div className="space-y-6">
                <div className="flex items-center gap-3 mb-6">
                    <h1 className="text-3xl font-bold tracking-tight">Your Watchlist</h1>
                    <span className="badge badge-blue shadow-glow">Beta</span>
                </div>
                <div className="card p-12 flex flex-col items-center justify-center border-dashed border-2 bg-[var(--bg-card)]/30 backdrop-blur-sm shadow-none animate-fade-in text-center h-[50vh]">
                    <div className="w-16 h-16 rounded-full bg-[var(--bg-secondary)] flex items-center justify-center text-blue-500 mb-4 shadow-sm">
                        <Compass className="w-8 h-8" />
                    </div>
                    <h3 className="text-xl font-bold text-[var(--text-primary)] mb-2">No stocks saved yet</h3>
                    <p className="text-[var(--text-muted)] text-sm mb-6 max-w-sm">Track your favorite companies and get real-time price updates and AI analysis all in one place.</p>
                    <button onClick={() => navigate('/discover')} className="btn-primary flex items-center shadow-lg shadow-blue-500/20">
                        <Compass className="w-4 h-4 mr-2" /> Discover Stocks
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-10 animate-fade-in">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Your Watchlist</h1>
                    <p className="text-[var(--text-muted)] text-sm mt-1">Tracking {watchlist.length} assets</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                {loading
                    ? [...Array(watchlist.length)].map((_, i) => (
                        <div key={i} className="card p-5 h-[160px] animate-pulse bg-[var(--bg-card-hover)]"></div>
                    ))
                    : data.map(stock => {
                        const isPos = stock.change >= 0;
                        return (
                            <div
                                key={stock.ticker}
                                onClick={() => navigate(`/stock/${stock.ticker}`)}
                                className="card p-8 cursor-pointer group hover:-translate-y-1 relative overflow-hidden"
                            >
                                <div className={`absolute top-0 left-0 w-1 h-full ${isPos ? 'bg-green-500' : 'bg-red-500'}`}></div>
                                <div className={`absolute -right-10 -top-10 w-24 h-24 rounded-full blur-2xl opacity-0 group-hover:opacity-10 transition-opacity ${isPos ? 'bg-green-500' : 'bg-red-500'}`}></div>

                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <div className="font-bold text-xl tracking-tight">{stock.ticker}</div>
                                        <div className="text-xs text-[var(--text-muted)] mt-1 truncate max-w-[120px]">US Equity</div>
                                    </div>
                                    <button
                                        onClick={(e) => removeFromWatchlist(e, stock.ticker)}
                                        className="p-1.5 rounded-md text-[var(--text-muted)] hover:text-red-500 hover:bg-red-500/10 transition-colors z-10"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>

                                <div className="flex items-end justify-between mt-6">
                                    <div className="text-2xl font-bold tracking-tighter">${stock.price?.toFixed(2)}</div>
                                    <div className={`flex items-center text-sm font-semibold ${isPos ? 'text-green-500' : 'text-red-500'}`}>
                                        {isPos ? <ArrowUpRight className="w-4 h-4 mr-1" /> : <ArrowDownRight className="w-4 h-4 mr-1" />}
                                        {Math.abs(stock.changePercent || 0).toFixed(2)}%
                                    </div>
                                </div>
                            </div>
                        );
                    })}
            </div>
        </div>
    );
}
