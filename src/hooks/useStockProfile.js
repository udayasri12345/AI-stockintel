import { useState, useEffect } from 'react';

export function useStockProfile(ticker) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!ticker) return;

        let isMounted = true;
        const controller = new AbortController();

        async function fetchAll() {
            try {
                setLoading(true);
                setError(null);

                // Fetch price data and AI analysis concurrently
                const [priceRes, analysisRes] = await Promise.allSettled([
                    fetch(`/api/price/${ticker}`, { signal: controller.signal }).then(r => r.json()),
                    fetch('/api/analyze', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ ticker }),
                        signal: controller.signal
                    }).then(r => r.json())
                ]);

                if (!isMounted) return;

                const priceData = priceRes.status === 'fulfilled' && !priceRes.value.error ? priceRes.value : null;
                let analysisData = analysisRes.status === 'fulfilled' ? analysisRes.value : null;

                if (analysisData && analysisData.error) {
                    setError('AI analysis failed. Real-time stats are still available.');
                    analysisData = null;
                }

                if (!priceData && !analysisData) {
                    throw new Error('Failed to load any data for this ticker.');
                }

                setData({
                    price: priceData,
                    analysis: analysisData
                });

            } catch (err) {
                if (err.name === 'AbortError') return;
                console.error('Fetch error:', err);
                if (isMounted) setError(err.message || 'Error fetching stock data.');
            } finally {
                if (isMounted) setLoading(false);
            }
        }

        fetchAll();

        return () => {
            isMounted = false;
            controller.abort();
        };
    }, [ticker]);

    return { data, loading, error };
}
