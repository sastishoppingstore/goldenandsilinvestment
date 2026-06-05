import { z } from "zod";
import { createRouter, publicQuery } from "./middleware";
import {
  getActiveMarketPairs,
  getMarketPairBySymbol,
  getLatestPriceTick,
  getPriceHistory,
  getPriceTicksForChart,
  insertPriceTick,
} from "./queries/markets";

// Simulated price data generator
const basePrices: Record<string, number> = {
  "EUR/USD": 1.0845,
  "GBP/USD": 1.2678,
  "USD/JPY": 151.42,
  "AUD/USD": 0.6543,
  "USD/CHF": 0.9032,
  "GBP/JPY": 191.95,
  "EUR/GBP": 0.8554,
  "XAU/USD": 2345.6,
  "BTC/USD": 67432.15,
  "ETH/USD": 3456.78,
  "SOL/USD": 145.32,
  "XRP/USD": 0.6234,
};

function generatePrice(symbol: string): {
  bid: number;
  ask: number;
  high: number;
  low: number;
  open: number;
  close: number;
  volume: number;
} {
  const basePrice = basePrices[symbol] ?? 1.0;
  const volatility = symbol.includes("BTC") || symbol.includes("ETH")
    ? basePrice * 0.002
    : symbol.includes("XAU")
    ? basePrice * 0.001
    : basePrice * 0.0005;

  const change = (Math.random() - 0.5) * volatility;
  const bid = basePrice + change;
  const spread = symbol.includes("BTC")
    ? 15
    : symbol.includes("ETH")
    ? 8
    : symbol.includes("XAU")
    ? 0.15
    : basePrice * 0.0001;
  const ask = bid + spread;
  const high = Math.max(bid, basePrice + volatility * 0.5);
  const low = Math.min(bid, basePrice - volatility * 0.5);
  const volume = Math.random() * 1000000 + 100000;

  return {
    bid: parseFloat(bid.toFixed(5)),
    ask: parseFloat(ask.toFixed(5)),
    high: parseFloat(high.toFixed(5)),
    low: parseFloat(low.toFixed(5)),
    open: parseFloat((basePrice - change * 0.3).toFixed(5)),
    close: parseFloat(bid.toFixed(5)),
    volume: parseFloat(volume.toFixed(2)),
  };
}

export const marketsRouter = createRouter({
  list: publicQuery.query(async () => {
    const pairs = await getActiveMarketPairs();
    const result = [];

    for (const pair of pairs) {
      const latestPrice = await getLatestPriceTick(pair.id);
      const price = latestPrice
        ? {
            bid: parseFloat(latestPrice.bid.toString()),
            ask: parseFloat(latestPrice.ask.toString()),
            change24h: parseFloat(
              (
                ((parseFloat(latestPrice.close.toString()) -
                  parseFloat(latestPrice.open.toString())) /
                  parseFloat(latestPrice.open.toString())) *
                100
              ).toFixed(2)
            ),
            high: parseFloat(latestPrice.high.toString()),
            low: parseFloat(latestPrice.low.toString()),
            volume: parseFloat(latestPrice.volume.toString()),
          }
        : {
            bid: basePrices[pair.symbol] ?? 1.0,
            ask: (basePrices[pair.symbol] ?? 1.0) * 1.0001,
            change24h: parseFloat(((Math.random() - 0.5) * 2).toFixed(2)),
            high: (basePrices[pair.symbol] ?? 1.0) * 1.002,
            low: (basePrices[pair.symbol] ?? 1.0) * 0.998,
            volume: 500000,
          };

      result.push({
        id: pair.id,
        symbol: pair.symbol,
        baseCurrency: pair.baseCurrency,
        quoteCurrency: pair.quoteCurrency,
        type: pair.type,
        ...price,
      });
    }

    return result;
  }),

  getBySymbol: publicQuery
    .input(z.object({ symbol: z.string() }))
    .query(async ({ input }) => {
      const pair = await getMarketPairBySymbol(input.symbol);
      if (!pair) return null;

      const latestPrice = await getLatestPriceTick(pair.id);
      return {
        ...pair,
        price: latestPrice
          ? {
              bid: parseFloat(latestPrice.bid.toString()),
              ask: parseFloat(latestPrice.ask.toString()),
              change24h: parseFloat(
                (
                  ((parseFloat(latestPrice.close.toString()) -
                    parseFloat(latestPrice.open.toString())) /
                    parseFloat(latestPrice.open.toString())) *
                  100
                ).toFixed(2)
              ),
            }
          : null,
      };
    }),

  priceHistory: publicQuery
    .input(
      z.object({
        symbol: z.string(),
        limit: z.number().min(1).max(500).optional().default(100),
      })
    )
    .query(async ({ input }) => {
      const pair = await getMarketPairBySymbol(input.symbol);
      if (!pair) return [];
      return getPriceHistory(pair.id, input.limit);
    }),

  chartData: publicQuery
    .input(
      z.object({
        symbol: z.string(),
        timeframe: z.enum(["1m", "5m", "15m", "1h", "4h", "1d"]).default("1h"),
      })
    )
    .query(async ({ input }) => {
      const pair = await getMarketPairBySymbol(input.symbol);
      if (!pair) return [];

      const minutesMap = { "1m": 60, "5m": 300, "15m": 900, "1h": 3600, "4h": 14400, "1d": 86400 };
      const minutes = minutesMap[input.timeframe] ?? 3600;
      return getPriceTicksForChart(pair.id, minutes);
    }),

  // Simulated real-time price endpoint
  livePrices: publicQuery.query(async () => {
    const pairs = await getActiveMarketPairs();
    const prices: Record<string, { bid: number; ask: number; change24h: number; volume: number; timestamp: number }> = {};

    for (const pair of pairs) {
      const price = generatePrice(pair.symbol);

      try {
        await insertPriceTick({
          marketPairId: pair.id,
          bid: price.bid.toString(),
          ask: price.ask.toString(),
          high: price.high.toString(),
          low: price.low.toString(),
          open: price.open.toString(),
          close: price.close.toString(),
          volume: price.volume.toString(),
        });
      } catch {
        // Silently fail if DB insert times out
      }

      prices[pair.symbol] = {
        bid: price.bid,
        ask: price.ask,
        change24h: parseFloat((((price.close - price.open) / price.open) * 100).toFixed(2)),
        volume: price.volume,
        timestamp: Date.now(),
      };
    }

    return prices;
  }),
});
