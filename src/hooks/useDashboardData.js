import { useState, useEffect } from 'react';

export function useDashboardData() {
    const [marketData, setMarketData] = useState(null);
    const [trending, setTrending] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        async function fetchData() {
            try {
                setLoading(true);
                const [marketRes, trendingRes] = await Promise.all([
                    fetch('/api/market-overview').then(r => r.json()),
                    fetch('/api/trending').then(r => r.json())
                ]);

                setMarketData(marketRes);
                setTrending(trendingRes);
                setError(null);
            } catch (err) {
                console.error('Failed to fetch dashboard data:', err);
                setError('Failed to load market data.');
            } finally {
                setLoading(false);
            }
        }

        fetchData();
    }, []);

    return { marketData, trending, loading, error };
}
