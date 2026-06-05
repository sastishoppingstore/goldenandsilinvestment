import { getDb } from "./connection";
import { marketPairs, priceTicks } from "@db/schema";
import { eq, desc, and, gte } from "drizzle-orm";

export async function getActiveMarketPairs() {
  const db = getDb();
  return db
    .select()
    .from(marketPairs)
    .where(eq(marketPairs.status, "active"));
}

export async function getMarketPairBySymbol(symbol: string) {
  const db = getDb();
  const [row] = await db
    .select()
    .from(marketPairs)
    .where(eq(marketPairs.symbol, symbol))
    .limit(1);
  return row ?? null;
}

export async function getMarketPairById(id: number) {
  const db = getDb();
  const [row] = await db
    .select()
    .from(marketPairs)
    .where(eq(marketPairs.id, id))
    .limit(1);
  return row ?? null;
}

export async function getLatestPriceTick(marketPairId: number) {
  const db = getDb();
  const [row] = await db
    .select()
    .from(priceTicks)
    .where(eq(priceTicks.marketPairId, marketPairId))
    .orderBy(desc(priceTicks.timestamp))
    .limit(1);
  return row ?? null;
}

export async function getPriceHistory(
  marketPairId: number,
  limit: number = 100
) {
  const db = getDb();
  return db
    .select()
    .from(priceTicks)
    .where(eq(priceTicks.marketPairId, marketPairId))
    .orderBy(desc(priceTicks.timestamp))
    .limit(limit);
}

export async function insertPriceTick(data: {
  marketPairId: number;
  bid: string;
  ask: string;
  high: string;
  low: string;
  open: string;
  close: string;
  volume: string;
}) {
  const db = getDb();
  await db.insert(priceTicks).values(data);
}

export async function getPriceTicksForChart(
  marketPairId: number,
  minutes: number = 60
) {
  const db = getDb();
  const cutoff = new Date(Date.now() - minutes * 60 * 1000);
  return db
    .select()
    .from(priceTicks)
    .where(
      and(
        eq(priceTicks.marketPairId, marketPairId),
        gte(priceTicks.timestamp, cutoff)
      )
    )
    .orderBy(priceTicks.timestamp);
}
