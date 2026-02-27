import React from 'react';

export default function SentimentGauge({ score = 50, title = "Sentiment", size = "md" }) {
    // Score: 0 = Extreme Fear/Bearish, 100 = Extreme Greed/Bullish
    const normalizedScore = Math.max(0, Math.min(100, score));

    // Determine color based on score
    let colorClass = 'text-gray-400';
    let gradientId = 'gauge-grad-neutral';
    let label = 'Neutral';

    if (normalizedScore >= 75) {
        colorClass = 'text-[var(--accent-green)]';
        gradientId = 'gauge-grad-bullish';
        label = 'Extreme Greed';
    } else if (normalizedScore >= 55) {
        colorClass = 'text-[var(--accent-green)]';
        gradientId = 'gauge-grad-bullish';
        label = 'Greed';
    } else if (normalizedScore <= 25) {
        colorClass = 'text-[var(--accent-red)]';
        gradientId = 'gauge-grad-bearish';
        label = 'Extreme Fear';
    } else if (normalizedScore <= 45) {
        colorClass = 'text-[var(--accent-red)]';
        gradientId = 'gauge-grad-bearish';
        label = 'Fear';
    }

    // Calculate SVG arc paths
    const radius = 80;
    const circumference = 2 * Math.PI * radius;
    // Use a half circle (180 degrees)
    const offset = circumference - (normalizedScore / 100) * (circumference / 2);

    const dims = {
        sm: { svg: 120, viewBox: "0 0 200 120", stroke: 12 },
        md: { svg: 200, viewBox: "0 0 200 120", stroke: 16 },
        lg: { svg: 280, viewBox: "0 0 200 120", stroke: 20 },
    };

    const d = dims[size];

    return (
        <div className="flex flex-col items-center justify-center">
            <h3 className="text-sm font-semibold text-[var(--text-muted)] mb-2 uppercase tracking-wider">{title}</h3>

            <div className="relative" style={{ width: d.svg, height: d.svg * 0.6 }}>
                <svg viewBox={d.svg === 200 ? "0 0 200 120" : "0 0 200 120"} className="w-full h-full overflow-visible">
                    <defs>
                        <linearGradient id="gauge-grad-neutral" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="var(--accent-red)" />
                            <stop offset="50%" stopColor="#94a3b8" />
                            <stop offset="100%" stopColor="var(--accent-green)" />
                        </linearGradient>
                        <linearGradient id="gauge-grad-bullish" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="var(--accent-green)" stopOpacity="0.4" />
                            <stop offset="100%" stopColor="var(--accent-green)" stopOpacity="1" />
                        </linearGradient>
                        <linearGradient id="gauge-grad-bearish" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="var(--accent-red)" stopOpacity="1" />
                            <stop offset="100%" stopColor="var(--accent-red)" stopOpacity="0.4" />
                        </linearGradient>
                    </defs>

                    {/* Background track */}
                    <circle
                        cx="100"
                        cy="100"
                        r={radius}
                        fill="none"
                        className="gauge-track"
                        strokeWidth={d.stroke}
                        strokeDasharray={circumference}
                        strokeDashoffset={circumference / 2}
                        transform="rotate(180 100 100)"
                    />

                    {/* Value arc */}
                    <circle
                        cx="100"
                        cy="100"
                        r={radius}
                        fill="none"
                        stroke={`url(#${gradientId})`}
                        strokeWidth={d.stroke}
                        strokeDasharray={circumference}
                        strokeDashoffset={offset}
                        strokeLinecap="round"
                        transform="rotate(180 100 100)"
                        className="transition-all duration-1000 ease-out fill-none"
                        style={{
                            strokeDashoffset: offset
                        }}
                    />
                </svg>

                {/* Text inside gauge */}
                <div className="absolute inset-0 flex flex-col items-center justify-end pb-2">
                    <span className={`text-4xl font-black ${colorClass}`}>{normalizedScore}</span>
                    <span className={`text-sm font-semibold mt-1 tracking-wide ${colorClass}`}>{label}</span>
                </div>
            </div>
        </div>
    );
}
