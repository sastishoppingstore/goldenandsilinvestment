import { getDb } from "./connection";
import { orders } from "@db/schema";
import { eq, and, desc, inArray } from "drizzle-orm";

export async function getOrdersByUser(userId: number) {
  const db = getDb();
  return db
    .select()
    .from(orders)
    .where(eq(orders.userId, userId))
    .orderBy(desc(orders.createdAt));
}

export async function getActiveOrdersByUser(userId: number) {
  const db = getDb();
  return db
    .select()
    .from(orders)
    .where(
      and(eq(orders.userId, userId), eq(orders.status, "pending"))
    )
    .orderBy(desc(orders.createdAt));
}

export async function getOrderById(id: number) {
  const db = getDb();
  const [row] = await db
    .select()
    .from(orders)
    .where(eq(orders.id, id))
    .limit(1);
  return row ?? null;
}

export async function createOrder(data: {
  userId: number;
  marketPairId: number;
  type: "market" | "limit" | "stop";
  side: "buy" | "sell";
  price?: string;
  quantity: string;
  remainingQuantity: string;
  stopLoss?: string;
  takeProfit?: string;
  leverage?: number;
  marginUsed?: string;
}) {
  const db = getDb();
  const result = await db
    .insert(orders)
    .values({
      ...data,
      filledQuantity: "0",
      status: "pending",
      profitLoss: "0",
    })
    .$returningId();
  const [order] = await db
    .select()
    .from(orders)
    .where(eq(orders.id, result[0].id))
    .limit(1);
  return order;
}

export async function updateOrderStatus(
  id: number,
  status: "pending" | "executed" | "cancelled" | "rejected",
  updates?: {
    filledQuantity?: string;
    remainingQuantity?: string;
    profitLoss?: string;
    executedAt?: Date;
  }
) {
  const db = getDb();
  await db
    .update(orders)
    .set({
      status,
      ...updates,
      updatedAt: new Date(),
    })
    .where(eq(orders.id, id));
}

export async function cancelOrder(id: number) {
  const db = getDb();
  await db
    .update(orders)
    .set({
      status: "cancelled",
      cancelledAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(orders.id, id));
}

export async function getAllOrders() {
  const db = getDb();
  return db
    .select()
    .from(orders)
    .orderBy(desc(orders.createdAt));
}

export async function getPendingOrdersForPair(marketPairId: number) {
  const db = getDb();
  return db
    .select()
    .from(orders)
    .where(
      and(eq(orders.marketPairId, marketPairId), eq(orders.status, "pending"))
    )
    .orderBy(desc(orders.createdAt));
}
