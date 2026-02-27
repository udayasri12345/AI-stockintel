import express from 'express';
import cors from 'cors';
import fetch from 'node-fetch';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

// ─── Helper: Call Claude API ────────────────────────────────────────────
async function callClaude(systemPrompt, userPrompt, useWebSearch = true) {
    if (!ANTHROPIC_API_KEY) {
        throw new Error('ANTHROPIC_API_KEY environment variable is not set');
    }

    const body = {
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 8000,
        system: systemPrompt,
        messages: [{ role: 'user', content: userPrompt }],
    };

    const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'x-api-key': ANTHROPIC_API_KEY,
            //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
            'anthropic-version': '2024-01-01',
        },
        body: JSON.stringify(body),
    });

    if (!res.ok) {
        const err = await res.text();
        throw new Error(`Claude API error ${res.status}: ${err}`);
    }

    const data = await res.json();
    const textBlock = data.content.find(b => b.type === 'text');
    return textBlock ? textBlock.text : '';
}

// ─── Helper: Parse JSON from Claude response ───────────────────────────
function parseClaudeJSON(text) {
    // Try to extract JSON from markdown code blocks first
    const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
        return JSON.parse(jsonMatch[1].trim());
    }
    // Try direct parse
    const startIdx = text.indexOf('{');
    const endIdx = text.lastIndexOf('}');
    if (startIdx !== -1 && endIdx !== -1) {
        return JSON.parse(text.substring(startIdx, endIdx + 1));
    }
    throw new Error('No JSON found in response');
}

// ─── Helper: Yahoo Finance fetch ────────────────────────────────────────
async function fetchYahooQuote(ticker) {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(ticker)}?interval=1d&range=1d`;
    const res = await fetch(url, {
        headers: { 'User-Agent': 'Mozilla/5.0' }
    });
    if (!res.ok) throw new Error(`Yahoo Finance error: ${res.status}`);
    const data = await res.json();
    const result = data.chart.result?.[0];
    if (!result) throw new Error('No data found for ticker');

    const meta = result.meta;
    return {
        ticker: meta.symbol,
        price: meta.regularMarketPrice,
        previousClose: meta.previousClose || meta.chartPreviousClose,
        change: meta.regularMarketPrice - (meta.previousClose || meta.chartPreviousClose),
        changePercent: ((meta.regularMarketPrice - (meta.previousClose || meta.chartPreviousClose)) / (meta.previousClose || meta.chartPreviousClose) * 100),
        currency: meta.currency,
        exchange: meta.exchangeName,
        marketState: meta.marketState,
        dayHigh: meta.regularMarketDayHigh,
        dayLow: meta.regularMarketDayLow,
        volume: meta.regularMarketVolume,
        fiftyTwoWeekHigh: meta.fiftyTwoWeekHigh,
        fiftyTwoWeekLow: meta.fiftyTwoWeekLow,
    };
}

async function fetchYahooChart(ticker, range = '1mo', interval = '1d') {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(ticker)}?interval=${interval}&range=${range}`;
    const res = await fetch(url, {
        headers: { 'User-Agent': 'Mozilla/5.0' }
    });
    if (!res.ok) throw new Error(`Yahoo chart error: ${res.status}`);
    const data = await res.json();
    const result = data.chart.result?.[0];
    if (!result) throw new Error('No chart data');

    const timestamps = result.timestamp || [];
    const quotes = result.indicators.quote[0];
    return timestamps.map((t, i) => ({
        date: new Date(t * 1000).toISOString().split('T')[0],
        timestamp: t,
        open: quotes.open?.[i],
        high: quotes.high?.[i],
        low: quotes.low?.[i],
        close: quotes.close?.[i],
        volume: quotes.volume?.[i],
    })).filter(d => d.close !== null);
}

// ─── GET /api/price/:ticker ─────────────────────────────────────────────
app.get('/api/price/:ticker', async (req, res) => {
    try {
        const quote = await fetchYahooQuote(req.params.ticker.toUpperCase());
        res.json(quote);
    } catch (err) {
        console.error('Price error:', err.message);
        res.status(500).json({ error: err.message });
    }
});

// ─── GET /api/chart/:ticker ─────────────────────────────────────────────
app.get('/api/chart/:ticker', async (req, res) => {
    try {
        const { range = '1mo', interval = '1d' } = req.query;
        const data = await fetchYahooChart(req.params.ticker.toUpperCase(), range, interval);
        res.json(data);
    } catch (err) {
        console.error('Chart error:', err.message);
        res.status(500).json({ error: err.message });
    }
});

// ─── GET /api/market-overview ───────────────────────────────────────────
app.get('/api/market-overview', async (req, res) => {
    try {
        const tickers = ['^GSPC', '^IXIC', '^DJI'];
        const names = ['S&P 500', 'NASDAQ', 'Dow Jones'];
        const results = await Promise.allSettled(tickers.map(t => fetchYahooQuote(t)));
        const overview = results.map((r, i) => ({
            name: names[i],
            ticker: tickers[i],
            ...(r.status === 'fulfilled' ? r.value : { price: 0, change: 0, changePercent: 0, error: r.reason?.message })
        }));
        res.json(overview);
    } catch (err) {
        console.error('Market overview error:', err.message);
        res.status(500).json({ error: err.message });
    }
});

// ─── GET /api/trending ──────────────────────────────────────────────────
app.get('/api/trending', async (req, res) => {
    try {
        const url = 'https://query1.finance.yahoo.com/v1/finance/trending/US?count=20';
        const response = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
        if (!response.ok) throw new Error(`Trending error: ${response.status}`);
        const data = await response.json();
        const symbols = data.finance?.result?.[0]?.quotes?.map(q => q.symbol) || [];

        // Fetch prices for trending
        const prices = await Promise.allSettled(symbols.slice(0, 10).map(s => fetchYahooQuote(s)));
        const trending = prices
            .filter(p => p.status === 'fulfilled')
            .map(p => p.value)
            .sort((a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent));

        const gainers = [...trending].filter(t => t.changePercent > 0).sort((a, b) => b.changePercent - a.changePercent).slice(0, 5);
        const losers = [...trending].filter(t => t.changePercent < 0).sort((a, b) => a.changePercent - b.changePercent).slice(0, 5);

        res.json({ trending: trending.slice(0, 8), gainers, losers });
    } catch (err) {
        console.error('Trending error:', err.message);
        res.json({ trending: [], gainers: [], losers: [] });
    }
});

// ─── GET /api/search ────────────────────────────────────────────────────
app.get('/api/search', async (req, res) => {
    try {
        const q = req.query.q;
        if (!q) return res.json([]);
        const url = `https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(q)}&quotesCount=8&newsCount=0`;
        const response = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
        if (!response.ok) throw new Error(`Search error: ${response.status}`);
        const data = await response.json();
        const results = (data.quotes || [])
            .filter(q => q.quoteType === 'EQUITY')
            .map(q => ({
                symbol: q.symbol,
                name: q.shortname || q.longname || q.symbol,
                exchange: q.exchange,
                type: q.quoteType,
            }));
        res.json(results);
    } catch (err) {
        console.error('Search error:', err.message);
        res.json([]);
    }
});

// ─── POST /api/analyze ──────────────────────────────────────────────────
app.post('/api/analyze', async (req, res) => {
    try {
        const { ticker, companyName } = req.body;
        if (!ticker) return res.status(400).json({ error: 'ticker is required' });

        const systemPrompt = `You are an expert stock analyst. Analyze the stock and return analysis in strict JSON format.
Return ONLY valid JSON (no markdown, no explanation outside JSON). The JSON must follow this exact schema:

{
  "overview": {
    "companyName": "string",
    "ticker": "string",
    "sector": "string",
    "industry": "string",
    "description": "string (2-3 sentences)",
    "marketCap": "string (e.g. '$2.8T')",
    "marketCapClass": "Small Cap | Mid Cap | Large Cap | Mega Cap",
    "employees": "string"
  },
  "fundamentals": {
    "peRatio": number or null,
    "eps": number or null,
    "revenue": "string (e.g. '$394B')",
    "revenueGrowth": "string (e.g. '+8.2%')",
    "netProfit": "string (e.g. '$97B')",
    "profitMargin": "string (e.g. '25.3%')",
    "debtToEquity": number or null,
    "roe": "string (e.g. '147%')",
    "dividendYield": "string (e.g. '0.55%')",
    "freeCashFlow": "string (e.g. '$101B')",
    "bookValue": "string",
    "beta": number or null
  },
  "technicals": {
    "rsi": number (0-100),
    "rsiSignal": "Oversold | Neutral | Overbought",
    "macdSignal": "Bullish | Neutral | Bearish",
    "ma50": number or null,
    "ma200": number or null,
    "maSignal": "string (e.g. 'Price above both MAs - Bullish')",
    "volumeTrend": "string",
    "supportLevel": number or null,
    "resistanceLevel": number or null
  },
  "news": [
    {
      "headline": "string",
      "source": "string",
      "date": "string",
      "summary": "string (1-2 sentences)",
      "sentiment": "Positive | Neutral | Negative"
    }
  ],
  "strengths": [
    { "title": "string", "description": "string" }
  ],
  "weaknesses": [
    { "title": "string", "description": "string" }
  ],
  "sentiment": {
    "overall": "Bullish | Neutral | Bearish",
    "score": number (0-100, 0=very bearish, 100=very bullish),
    "newsSentiment": "Positive | Neutral | Negative",
    "socialSentiment": "string (short summary)",
    "analystConsensus": "Strong Buy | Buy | Hold | Sell | Strong Sell",
    "analystBreakdown": { "buy": number, "hold": number, "sell": number },
    "investorSummary": "string (what investors are thinking)"
  },
  "outlook": {
    "shortTerm": { "outlook": "Bullish | Neutral | Bearish", "summary": "string" },
    "midTerm": { "outlook": "Bullish | Neutral | Bearish", "summary": "string" },
    "longTerm": { "outlook": "Bullish | Neutral | Bearish", "summary": "string" },
    "riskLevel": "Low | Moderate | High",
    "growthPotential": number (1-10)
  },
  "recommendation": {
    "action": "Strong Buy | Buy | Hold | Sell | Strong Sell",
    "confidence": number (0-100),
    "category": "Long-term Investment | Mid-term Swing | Short-term Trade | Avoid",
    "reasoning": "string (2-3 sentences)",
    "targetPrice": "string or null",
    "stopLoss": "string or null"
  },
  "classification": {
    "stockType": "Growth | Value | Dividend | Momentum | Balanced",
    "riskCategory": "Low Risk | Moderate Risk | High Risk",
    "investmentStyle": "Conservative | Moderate | Aggressive"
  },
  "tips": [
    { "title": "string", "description": "string" }
  ]
}

Provide 5 news items, 5 strengths, 5 weaknesses, and 3-5 tips. Use the most current data available via web search.`;

        const userPrompt = `Analyze the US stock: ${ticker}${companyName ? ` (${companyName})` : ''}. Search the web for the latest financial data, news, analyst ratings, and market sentiment. Return the complete analysis in the specified JSON format.`;

        const response = await callClaude(systemPrompt, userPrompt, true);
        const analysis = parseClaudeJSON(response);
        res.json(analysis);
    } catch (err) {
        console.error('Analysis error:', err.message);
        res.status(500).json({ error: err.message });
    }
});

// ─── POST /api/stock-of-day ─────────────────────────────────────────────
app.post('/api/stock-of-day', async (req, res) => {
    try {
        const systemPrompt = `You are an expert stock analyst. Pick one interesting US stock to highlight today. Return ONLY valid JSON:
{
  "ticker": "string",
  "companyName": "string",
  "reason": "string (2-3 sentences explaining why this is interesting today)",
  "sector": "string",
  "changePercent": "string (e.g. '+2.5%')",
  "signal": "Bullish | Neutral | Bearish"
}`;
        const userPrompt = `Search the web for today's most interesting US stock - one that has notable news, a significant price move, or a compelling investment thesis. Return the stock of the day in JSON format.`;

        const response = await callClaude(systemPrompt, userPrompt, true);
        const data = parseClaudeJSON(response);
        res.json(data);
    } catch (err) {
        console.error('Stock of day error:', err.message);
        res.status(500).json({ error: err.message });
    }
});

// ─── POST /api/discover ─────────────────────────────────────────────────
app.post('/api/discover', async (req, res) => {
    try {
        const { filters } = req.body;
        const systemPrompt = `You are an expert stock screener. Based on the user's filters, suggest 6-8 US stocks. Return ONLY valid JSON:
{
  "stocks": [
    {
      "ticker": "string",
      "companyName": "string",
      "sector": "string",
      "marketCap": "string",
      "marketCapClass": "Small Cap | Mid Cap | Large Cap",
      "peRatio": number or null,
      "dividendYield": "string",
      "aiScore": number (1-10),
      "riskLevel": "Low | Moderate | High",
      "reason": "string (1 sentence why this matches)",
      "signal": "Buy | Hold | Sell",
      "changePercent": "string"
    }
  ]
}`;
        const filterText = filters ? JSON.stringify(filters) : 'No specific filters — suggest diverse, interesting stocks';
        const userPrompt = `Search the web for current stock data. Find stocks matching these criteria: ${filterText}. Return 6-8 stocks in JSON format.`;

        const response = await callClaude(systemPrompt, userPrompt, true);
        const data = parseClaudeJSON(response);
        res.json(data);
    } catch (err) {
        console.error('Discover error:', err.message);
        res.status(500).json({ error: err.message });
    }
});

// ─── Start Server ───────────────────────────────────────────────────────
app.listen(PORT, () => {
    console.log(`\n🚀 StockIntel API Server running on http://localhost:${PORT}`);
    if (!ANTHROPIC_API_KEY) {
        console.warn('⚠️  ANTHROPIC_API_KEY not set. AI features will not work.');
        console.warn('   Set it with: $env:ANTHROPIC_API_KEY="sk-ant-..."');
    } else {
        console.log('✅ Anthropic API key detected');
    }
});
