import React, { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Activity } from 'lucide-react';
import SkeletonLoader from '../shared/SkeletonLoader';

export default function PriceChart({ ticker }) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [range, setRange] = useState('1mo'); // 1d, 5d, 1mo, 6mo, 1y, 5y

    useEffect(() => {
        async function fetchChart() {
            if (!ticker) return;
            setLoading(true);
            try {
                let interval = '1d';
                if (range === '1d' || range === '5d') interval = '5m';
                if (range === '1mo') interval = '1d';
                if (range === '6mo' || range === '1y') interval = '1d';
                if (range === '5y') interval = '1wk';

                const res = await fetch(`/api/chart/${ticker}?range=${range}&interval=${interval}`);
                const chartData = await res.json();

                if (Array.isArray(chartData)) {
                    // Add simple moving averages for visual flair (just to the data)
                    const enhanced = chartData.map((d, i, arr) => {
                        // simplified pseudo-MA calculation for visuals
                        let ma50 = null;
                        if (i >= 5) {
                            const slice = arr.slice(i - 5, i);
                            ma50 = slice.reduce((sum, item) => sum + item.close, 0) / 5;
                        }
                        return { ...d, ma50 };
                    });
                    setData(enhanced);
                }
            } catch (err) {
                console.error("Failed to fetch chart:", err);
            } finally {
                setLoading(false);
            }
        }

        fetchChart();
    }, [ticker, range]);

    if (loading && !data) return <SkeletonLoader type="chart" />;

    const isPositive = data && data.length > 0 && data[data.length - 1].close >= data[0].close;
    const strokeColor = isPositive ? '#10b981' : '#ef4444'; // green or red
    const fillColor = isPositive ? 'url(#colorPositive)' : 'url(#colorNegative)';

    const formatXAxis = (tickItem) => {
        if (!tickItem) return '';
        const date = new Date(tickItem);
        if (range === '1d') return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        if (range === '1mo' || range === '5d') return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
        return date.toLocaleDateString([], { month: 'short', year: '2-digit' });
    };

    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-[var(--bg-card)] border border-[var(--border-color)] p-3 shadow-xl rounded-lg">
                    <p className="text-[var(--text-muted)] text-xs mb-1">{label}</p>
                    <p className="text-[var(--text-primary)] font-bold text-lg">
                        ${payload[0].value.toFixed(2)}
                    </p>
                    <p className="text-[var(--text-muted)] text-xs mt-1 uppercase">Price</p>
                </div>
            );
        }
        return null;
    };

    return (
        <div className="card p-6 h-full flex flex-col animate-fade-in">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                <h3 className="text-xl font-bold flex items-center">
                    <Activity className="w-5 h-5 mr-2 text-blue-500" /> Price Chart
                </h3>

                <div className="flex bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-lg p-1 w-full sm:w-auto overflow-x-auto gap-1">
                    {['1d', '5d', '1mo', '6mo', '1y', '5y'].map((r) => (
                        <button
                            key={r}
                            onClick={() => setRange(r)}
                            className={`flex-1 sm:flex-none px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${range === r
                                    ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm border border-[var(--border-color)]'
                                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                                }`}
                        >
                            {r.toUpperCase()}
                        </button>
                    ))}
                </div>
            </div>

            <div className="flex-1 w-full min-h-[300px] relative">
                {loading && (
                    <div className="absolute inset-0 bg-[var(--bg-card)]/50 backdrop-blur-sm z-10 flex items-center justify-center rounded-xl">
                        <div className="w-8 h-8 rounded-full border-2 border-blue-500 border-t-transparent animate-spin"></div>
                    </div>
                )}

                {data && data.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={data} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                            <defs>
                                <linearGradient id="colorPositive" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="colorNegative" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis
                                dataKey={range === '1d' ? 'timestamp' : 'date'}
                                tickFormatter={formatXAxis}
                                axisLine={false}
                                tickLine={false}
                                minTickGap={30}
                            />
                            <YAxis
                                domain={['auto', 'auto']}
                                axisLine={false}
                                tickLine={false}
                                tickFormatter={(val) => `$${val.toFixed(0)}`}
                            />
                            <Tooltip content={<CustomTooltip />} />
                            <Area
                                type="monotone"
                                dataKey="close"
                                stroke={strokeColor}
                                fillOpacity={1}
                                fill={fillColor}
                                strokeWidth={2}
                                isAnimationActive={true}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                ) : (
                    !loading && <div className="h-full flex items-center justify-center text-[var(--text-muted)]">No chart data available for this range.</div>
                )}
            </div>
        </div>
    );
}
