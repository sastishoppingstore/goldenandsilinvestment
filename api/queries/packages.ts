import { getDb } from "./connection";
import { investmentPackages, userInvestments } from "@db/schema";
import { eq, and, desc } from "drizzle-orm";

export async function getActivePackages() {
  const db = getDb();
  return db
    .select()
    .from(investmentPackages)
    .where(eq(investmentPackages.status, "active"))
    .orderBy(investmentPackages.minAmount);
}

export async function getPackageById(id: number) {
  const db = getDb();
  const [row] = await db
    .select()
    .from(investmentPackages)
    .where(eq(investmentPackages.id, id))
    .limit(1);
  return row ?? null;
}

export async function getUserInvestments(userId: number) {
  const db = getDb();
  return db
    .select()
    .from(userInvestments)
    .where(eq(userInvestments.userId, userId))
    .orderBy(desc(userInvestments.createdAt));
}

export async function getActiveUserInvestments(userId: number) {
  const db = getDb();
  return db
    .select()
    .from(userInvestments)
    .where(
      and(
        eq(userInvestments.userId, userId),
        eq(userInvestments.status, "active")
      )
    )
    .orderBy(desc(userInvestments.createdAt));
}

export async function createUserInvestment(data: {
  userId: number;
  packageId: number;
  amount: string;
}) {
  const db = getDb();
  const pkg = await getPackageById(data.packageId);
  if (!pkg) throw new Error("Package not found");

  const dailyReturn = (
    parseFloat(data.amount) *
    (parseFloat(pkg.dailyReturnPercent.toString()) / 100)
  ).toFixed(8);

  const result = await db.insert(userInvestments).values({
    userId: data.userId,
    packageId: data.packageId,
    amount: data.amount,
    dailyReturn,
    totalEarned: "0",
    status: "active",
  }).$returningId();

  const [inv] = await db
    .select()
    .from(userInvestments)
    .where(eq(userInvestments.id, result[0].id))
    .limit(1);
  return inv;
}

export async function getAllInvestments() {
  const db = getDb();
  return db
    .select()
    .from(userInvestments)
    .orderBy(desc(userInvestments.createdAt));
}
