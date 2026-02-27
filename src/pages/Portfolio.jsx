import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';
import { Briefcase, ArrowUpRight, ArrowDownRight, Plus, Trash2, TrendingUp, AlertTriangle } from 'lucide-react';

const COLORS = ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444', '#ec4899', '#06b6d4'];

export default function Portfolio() {
    const [holdings, setHoldings] = useState([]);
    const [liveData, setLiveData] = useState({});
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);

    const [newTrade, setNewTrade] = useState({ ticker: '', shares: '', price: '' });

    // Load portfolio from localStorage
    useEffect(() => {
        try {
            const saved = JSON.parse(localStorage.getItem('stock_portfolio') || '[]');
            setHoldings(saved);
        } catch {
            setHoldings([]);
        }
    }, []);

    // Fetch live prices for holdings
    useEffect(() => {
        if (holdings.length === 0) {
            setLoading(false);
            return;
        }

        let isMounted = true;
        async function fetchPrices() {
            setLoading(true);
            try {
                const uniqueTickers = [...new Set(holdings.map(h => h.ticker))];
                const promises = uniqueTickers.map(ticker =>
                    fetch(`/api/price/${ticker}`).then(res => res.json())
                );
                const results = await Promise.allSettled(promises);

                if (isMounted) {
                    const pricesMap = {};
                    results.forEach((r, i) => {
                        if (r.status === 'fulfilled' && !r.value.error) {
                            pricesMap[uniqueTickers[i]] = r.value;
                        }
                    });
                    setLiveData(pricesMap);
                }
            } catch (err) {
                console.error("Portfolio fetch failed:", err);
            } finally {
                if (isMounted) setLoading(false);
            }
        }

        fetchPrices();
        return () => { isMounted = false; };
    }, [holdings]);

    const handleAddTrade = (e) => {
        e.preventDefault();
        if (!newTrade.ticker || !newTrade.shares || !newTrade.price) return;

        try {
            const updated = [...holdings, {
                id: Date.now().toString(),
                ticker: newTrade.ticker.toUpperCase(),
                shares: parseFloat(newTrade.shares),
                avgPrice: parseFloat(newTrade.price),
                date: new Date().toISOString()
            }];
            setHoldings(updated);
            localStorage.setItem('stock_portfolio', JSON.stringify(updated));
            setNewTrade({ ticker: '', shares: '', price: '' });
            setShowAddModal(false);
        } catch (err) {
            console.error(err);
        }
    };

    const removeTrade = (id) => {
        const updated = holdings.filter(h => h.id !== id);
        setHoldings(updated);
        localStorage.setItem('stock_portfolio', JSON.stringify(updated));
    };

    // Calculate Aggregates
    let totalValue = 0;
    let totalCost = 0;

    const consolidated = {};
    holdings.forEach(h => {
        if (!consolidated[h.ticker]) {
            consolidated[h.ticker] = { shares: 0, totalCost: 0 };
        }
        consolidated[h.ticker].shares += h.shares;
        consolidated[h.ticker].totalCost += (h.shares * h.avgPrice);
    });

    const portfolioByTicker = Object.entries(consolidated).map(([ticker, data]) => {
        const currentPrice = liveData[ticker]?.price || 0;
        const currentValue = data.shares * currentPrice;
        const gain = currentValue - data.totalCost;
        const gainPct = data.totalCost > 0 ? (gain / data.totalCost) * 100 : 0;

        totalValue += currentValue;
        totalCost += data.totalCost;

        return {
            ticker,
            shares: data.shares,
            avgPrice: data.totalCost / data.shares,
            currentPrice,
            currentValue,
            gain,
            gainPct
        };
    }).sort((a, b) => b.currentValue - a.currentValue); // Sort by largest holding

    const totalGain = totalValue - totalCost;
    const totalGainPct = totalCost > 0 ? (totalGain / totalCost) * 100 : 0;
    const isTotPos = totalGain >= 0;

    // Diversification chart data
    const pieData = portfolioByTicker.map((item) => ({
        name: item.ticker,
        value: item.currentValue
    })).filter(d => d.value > 0);

    const CustomTooltip = ({ active, payload }) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-[var(--bg-card)] border border-[var(--border-color)] p-3 shadow-xl rounded-lg">
                    <p className="text-[var(--text-primary)] font-bold text-lg mb-1">{payload[0].name}</p>
                    <p className="text-[var(--text-muted)] text-sm">${payload[0].value.toFixed(2)}</p>
                </div>
            );
        }
        return null;
    };

    return (
        <div className="space-y-10 max-w-7xl mx-auto pb-16 animate-fade-in relative">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl sm:text-4xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-[var(--text-primary)] to-[var(--text-muted)]">
                        Virtual Portfolio
                    </h1>
                    <p className="text-[var(--text-muted)] mt-2">Track performance and simulate paper trading strategies</p>
                </div>
                <button
                    onClick={() => setShowAddModal(true)}
                    className="btn-primary flex items-center shadow-lg shadow-blue-500/20 px-6"
                >
                    <Plus className="w-5 h-5 mr-2" /> Add Trade
                </button>
            </div>

            {holdings.length === 0 ? (
                <div className="card p-12 border-dashed border-2 bg-transparent text-center h-[400px] flex flex-col items-center justify-center">
                    <div className="w-20 h-20 bg-[var(--bg-card)] rounded-full flex items-center justify-center text-blue-500/50 mb-4 shadow-inner">
                        <Briefcase className="w-10 h-10" />
                    </div>
                    <h3 className="text-xl font-bold mb-2 text-[var(--text-primary)]">Your portfolio is empty</h3>
                    <p className="text-[var(--text-muted)] max-w-md mb-6">Simulate investments without risking real money to test your AI-driven strategies.</p>
                    <button onClick={() => setShowAddModal(true)} className="btn-primary flex items-center shadow-lg shadow-blue-500/20">
                        <Plus className="w-4 h-4 mr-2" /> Create First Trade
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* Top Level Stats */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="card p-8 bg-gradient-to-br from-[var(--bg-card)] to-blue-900/10 border-t border-t-blue-500 relative overflow-hidden group">
                            <div className="absolute -right-20 -top-20 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl group-hover:bg-blue-500/10 transition-colors pointer-events-none"></div>

                            <div className="text-sm font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Total Balance</div>
                            <div className="text-5xl font-black tracking-tighter mb-4">${totalValue.toFixed(2)}</div>

                            <div className="flex items-center gap-4">
                                <div className={`flex items-center text-lg font-bold px-3 py-1.5 rounded-lg border ${isTotPos ? 'bg-green-500/10 text-green-500 border-green-500/20' : 'bg-red-500/10 text-red-500 border-red-500/20'}`}>
                                    {isTotPos ? <TrendingUp className="w-5 h-5 mr-1" /> : <TrendingUp className="w-5 h-5 mr-1 rotate-180" />}
                                    {isTotPos ? '+' : ''}{totalGain.toFixed(2)} ({isTotPos ? '+' : ''}{totalGainPct.toFixed(2)}%)
                                </div>
                                <div className="text-sm text-[var(--text-muted)] font-medium">All Time Return</div>
                            </div>
                        </div>

                        {/* Holdings Table */}
                        <div className="card p-10 overflow-hidden flex flex-col">
                            <h3 className="text-xl font-bold mb-6 flex items-center text-[var(--text-primary)] tracking-tight">
                                <Briefcase className="w-5 h-5 mr-2 text-blue-500" /> Current Holdings
                            </h3>

                            <div className="overflow-x-auto flex-1">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="border-b border-[var(--border-color)] text-[var(--text-muted)] text-xs uppercase tracking-wider">
                                            <th className="pb-3 pt-3 px-2 font-semibold w-[20%]">Asset</th>
                                            <th className="pb-3 pt-3 px-2 font-semibold">Shares</th>
                                            <th className="pb-3 pt-3 px-2 font-semibold">Avg Cost</th>
                                            <th className="pb-3 pt-3 px-2 font-semibold">Current</th>
                                            <th className="pb-3 pt-3 px-2 font-semibold text-right">Value</th>
                                            <th className="pb-3 pt-3 px-2 font-semibold text-right">Return</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-sm">
                                        {portfolioByTicker.map((item, idx) => {
                                            const isItemPos = item.gain >= 0;
                                            return (
                                                <tr key={item.ticker} className={`border-b ${idx === portfolioByTicker.length - 1 ? 'border-transparent' : 'border-[var(--border-color)]/30'} hover:bg-[var(--bg-card-hover)] transition-colors group cursor-default`}>
                                                    <td className="py-4 px-2 font-bold group-hover:text-blue-400 transition-colors uppercase">
                                                        {item.ticker}
                                                    </td>
                                                    <td className="py-4 px-2 text-[var(--text-secondary)]">{item.shares.toFixed(2)}</td>
                                                    <td className="py-4 px-2 text-[var(--text-secondary)]">${item.avgPrice.toFixed(2)}</td>
                                                    <td className="py-4 px-2 font-medium">${item.currentPrice.toFixed(2)}</td>
                                                    <td className="py-4 px-2 font-bold text-right">${item.currentValue.toFixed(2)}</td>
                                                    <td className={`py-4 px-2 text-right font-semibold ${isItemPos ? 'text-green-500' : 'text-red-500'} flex items-center justify-end`}>
                                                        {isItemPos ? <ArrowUpRight className="w-3 h-3 mr-1" /> : <ArrowDownRight className="w-3 h-3 mr-1" />}
                                                        {isItemPos ? '+' : ''}{(item.gainPct).toFixed(2)}%
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    {/* Right Column (Diversification / Transactions) */}
                    <div className="flex flex-col gap-6">
                        <div className="card p-10 border-t-2 border-t-purple-500 h-[420px] flex flex-col">
                            <h3 className="text-lg font-bold mb-4 tracking-tight flex items-center">
                                Allocation <span className="ml-2 text-xs font-normal text-[var(--text-muted)] py-0.5 px-2 rounded-full border border-[var(--border-color)] bg-[var(--bg-secondary)]">By Value</span>
                            </h3>
                            {pieData.length > 0 ? (
                                <div className="flex-1 w-full min-h-0 relative -ml-4">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={pieData}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={60}
                                                outerRadius={100}
                                                paddingAngle={5}
                                                dataKey="value"
                                                stroke="none"
                                            >
                                                {pieData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                ))}
                                            </Pie>
                                            <RechartsTooltip content={<CustomTooltip />} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none ml-8">
                                        <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">{pieData.length}</span>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex-1 flex items-center justify-center text-[var(--text-muted)] text-sm">
                                    Waiting for prices...
                                </div>
                            )}
                        </div>

                        <div className="card p-10 flex flex-col flex-1 h-[360px]">
                            <h3 className="text-lg font-bold mb-4 tracking-tight">Recent Trades</h3>
                            <div className="space-y-3 overflow-y-auto pr-2 custom-scrollbar flex-1">
                                {[...holdings].reverse().map(trade => (
                                    <div key={trade.id} className="flex items-center justify-between p-3 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] group hover:border-red-500/30 transition-colors">
                                        <div>
                                            <div className="font-bold flex items-center">
                                                <span className="text-green-500 mr-2 uppercase text-xs">BUY</span>
                                                {trade.ticker}
                                            </div>
                                            <div className="text-xs text-[var(--text-muted)] mt-0.5">
                                                {trade.shares} shares @ ${trade.avgPrice}
                                            </div>
                                        </div>
                                        <div>
                                            <button onClick={() => removeTrade(trade.id)} className="p-2 text-[var(--text-muted)] hover:text-red-500 hover:bg-red-500/10 rounded transition-colors opacity-0 group-hover:opacity-100">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Add Trade Modal Component Overlay */}
            {showAddModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowAddModal(false)}></div>
                    <div className="card w-full max-w-md p-8 relative z-10 animate-slide-up border border-[var(--border-color)] shadow-2xl bg-[var(--bg-card)]">
                        <h2 className="text-2xl font-bold mb-6 tracking-tight flex items-center">
                            <Plus className="w-6 h-6 mr-2 text-blue-500" /> Log Virtual Trade
                        </h2>
                        <form onSubmit={handleAddTrade} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Ticker Symbol</label>
                                <input
                                    type="text"
                                    value={newTrade.ticker}
                                    onChange={e => setNewTrade({ ...newTrade, ticker: e.target.value })}
                                    className="w-full bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-3 outline-none transition-colors"
                                    placeholder="e.g. AAPL"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Number of Shares</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    value={newTrade.shares}
                                    onChange={e => setNewTrade({ ...newTrade, shares: e.target.value })}
                                    className="w-full bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-3 outline-none transition-colors"
                                    placeholder="e.g. 10"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Purchase Price ($)</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    value={newTrade.price}
                                    onChange={e => setNewTrade({ ...newTrade, price: e.target.value })}
                                    className="w-full bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-3 outline-none transition-colors"
                                    placeholder="e.g. 150.25"
                                    required
                                />
                            </div>

                            <div className="flex items-center gap-3 pt-4 mt-8 border-t border-[var(--border-color)]">
                                <button type="button" onClick={() => setShowAddModal(false)} className="px-5 py-2.5 rounded-lg border border-[var(--border-color)] hover:bg-[var(--bg-secondary)] text-[var(--text-primary)] font-semibold transition-colors flex-1">
                                    Cancel
                                </button>
                                <button type="submit" className="btn-primary flex-1">
                                    Save Trade
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
