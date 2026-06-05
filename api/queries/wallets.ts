import { getDb } from "./connection";
import { wallets, transactions } from "@db/schema";
import { eq, and, desc } from "drizzle-orm";

export async function getWalletsByUser(userId: number) {
  const db = getDb();
  return db.select().from(wallets).where(eq(wallets.userId, userId));
}

export async function getWalletByUserAndCurrency(
  userId: number,
  currency: string
) {
  const db = getDb();
  const [row] = await db
    .select()
    .from(wallets)
    .where(and(eq(wallets.userId, userId), eq(wallets.currency, currency)))
    .limit(1);
  return row ?? null;
}

export async function getOrCreateWallet(userId: number, currency: string) {
  const db = getDb();
  const existing = await getWalletByUserAndCurrency(userId, currency);
  if (existing) return existing;

  const result = await db
    .insert(wallets)
    .values({
      userId,
      currency,
      balance: "0",
      lockedBalance: "0",
      totalDeposited: "0",
      totalWithdrawn: "0",
    })
    .$returningId();

  const [newWallet] = await db
    .select()
    .from(wallets)
    .where(eq(wallets.id, result[0].id))
    .limit(1);
  return newWallet;
}

export async function creditWallet(
  userId: number,
  currency: string,
  amount: string
) {
  const db = getDb();
  return db.transaction(async (tx) => {
    const [wallet] = await tx
      .select()
      .from(wallets)
      .where(and(eq(wallets.userId, userId), eq(wallets.currency, currency)))
      .for("update")
      .limit(1);

    if (!wallet) {
      await tx.insert(wallets).values({
        userId,
        currency,
        balance: amount,
        lockedBalance: "0",
        totalDeposited: amount,
        totalWithdrawn: "0",
      });
      return;
    }

    const newBalance = (
      parseFloat(wallet.balance.toString()) + parseFloat(amount)
    ).toFixed(8);
    const newTotalDeposited = (
      parseFloat(wallet.totalDeposited.toString()) + parseFloat(amount)
    ).toFixed(8);

    await tx
      .update(wallets)
      .set({
        balance: newBalance,
        totalDeposited: newTotalDeposited,
        updatedAt: new Date(),
      })
      .where(eq(wallets.id, wallet.id));
  });
}

export async function debitWallet(
  userId: number,
  currency: string,
  amount: string
): Promise<boolean> {
  const db = getDb();
  return db.transaction(async (tx) => {
    const [wallet] = await tx
      .select()
      .from(wallets)
      .where(and(eq(wallets.userId, userId), eq(wallets.currency, currency)))
      .for("update")
      .limit(1);

    if (!wallet) return false;

    const available =
      parseFloat(wallet.balance.toString()) -
      parseFloat(wallet.lockedBalance.toString());
    if (available < parseFloat(amount)) return false;

    const newBalance = (
      parseFloat(wallet.balance.toString()) - parseFloat(amount)
    ).toFixed(8);
    const newTotalWithdrawn = (
      parseFloat(wallet.totalWithdrawn.toString()) + parseFloat(amount)
    ).toFixed(8);

    await tx
      .update(wallets)
      .set({
        balance: newBalance,
        totalWithdrawn: newTotalWithdrawn,
        updatedAt: new Date(),
      })
      .where(eq(wallets.id, wallet.id));

    return true;
  });
}

export async function lockBalance(
  userId: number,
  currency: string,
  amount: string
): Promise<boolean> {
  const db = getDb();
  return db.transaction(async (tx) => {
    const [wallet] = await tx
      .select()
      .from(wallets)
      .where(and(eq(wallets.userId, userId), eq(wallets.currency, currency)))
      .for("update")
      .limit(1);

    if (!wallet) return false;

    const available =
      parseFloat(wallet.balance.toString()) -
      parseFloat(wallet.lockedBalance.toString());
    if (available < parseFloat(amount)) return false;

    const newLocked = (
      parseFloat(wallet.lockedBalance.toString()) + parseFloat(amount)
    ).toFixed(8);

    await tx
      .update(wallets)
      .set({ lockedBalance: newLocked, updatedAt: new Date() })
      .where(eq(wallets.id, wallet.id));

    return true;
  });
}

export async function unlockBalance(
  userId: number,
  currency: string,
  amount: string
) {
  const db = getDb();
  return db.transaction(async (tx) => {
    const [wallet] = await tx
      .select()
      .from(wallets)
      .where(and(eq(wallets.userId, userId), eq(wallets.currency, currency)))
      .for("update")
      .limit(1);

    if (!wallet) return;

    const newLocked = Math.max(
      0,
      parseFloat(wallet.lockedBalance.toString()) - parseFloat(amount)
    ).toFixed(8);

    await tx
      .update(wallets)
      .set({ lockedBalance: newLocked, updatedAt: new Date() })
      .where(eq(wallets.id, wallet.id));
  });
}

export async function getTransactionsByUser(userId: number) {
  const db = getDb();
  return db
    .select()
    .from(transactions)
    .where(eq(transactions.userId, userId))
    .orderBy(desc(transactions.createdAt));
}

export async function createTransaction(data: {
  userId: number;
  walletId: number;
  type: "deposit" | "withdrawal";
  amount: string;
  fee: string;
  netAmount: string;
  method: "bank_transfer" | "crypto" | "credit_card";
  referenceId?: string;
  remarks?: string;
}) {
  const db = getDb();
  const result = await db.insert(transactions).values(data).$returningId();
  const [tx] = await db
    .select()
    .from(transactions)
    .where(eq(transactions.id, result[0].id))
    .limit(1);
  return tx;
}

export async function updateTransactionStatus(
  id: number,
  status: "pending" | "completed" | "failed" | "cancelled",
  approvedBy?: number,
  remarks?: string
) {
  const db = getDb();
  await db
    .update(transactions)
    .set({
      status,
      approvedBy,
      approvedAt: status === "completed" ? new Date() : undefined,
      remarks: remarks ?? undefined,
      updatedAt: new Date(),
    })
    .where(eq(transactions.id, id));
}

export async function getPendingTransactions() {
  const db = getDb();
  return db
    .select()
    .from(transactions)
    .where(eq(transactions.status, "pending"))
    .orderBy(desc(transactions.createdAt));
}

export async function getAllTransactions() {
  const db = getDb();
  return db
    .select()
    .from(transactions)
    .orderBy(desc(transactions.createdAt));
}
