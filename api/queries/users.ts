import { getDb } from "./connection";
import { users } from "@db/schema";
import { eq, desc } from "drizzle-orm";

export async function findUserByUnionId(unionId: string) {
  const db = getDb();
  const [row] = await db
    .select()
    .from(users)
    .where(eq(users.unionId, unionId))
    .limit(1);
  return row ?? null;
}

export async function upsertUser(data: {
  unionId: string;
  name?: string;
  avatar?: string;
  lastSignInAt?: Date;
}) {
  const db = getDb();
  await db
    .insert(users)
    .values({
      unionId: data.unionId,
      name: data.name,
      avatar: data.avatar,
      lastSignInAt: data.lastSignInAt ?? new Date(),
      updatedAt: new Date(),
    })
    .onDuplicateKeyUpdate({
      set: {
        name: data.name,
        avatar: data.avatar,
        lastSignInAt: data.lastSignInAt ?? new Date(),
        updatedAt: new Date(),
      },
    });

  const user = await findUserByUnionId(data.unionId);
  return user;
}

export async function getAllUsers() {
  const db = getDb();
  return db.select().from(users).orderBy(desc(users.createdAt));
}

export async function getUserById(id: number) {
  const db = getDb();
  const [row] = await db
    .select()
    .from(users)
    .where(eq(users.id, id))
    .limit(1);
  return row ?? null;
}

export async function updateUserStatus(
  id: number,
  status: "active" | "suspended" | "banned"
) {
  const db = getDb();
  await db
    .update(users)
    .set({ status, updatedAt: new Date() })
    .where(eq(users.id, id));
}

export async function updateUserRole(id: number, role: "user" | "admin") {
  const db = getDb();
  await db
    .update(users)
    .set({ role, updatedAt: new Date() })
    .where(eq(users.id, id));
}

export async function updateUserProfile(
  id: number,
  data: {
    name?: string;
    phone?: string;
    country?: string;
  }
) {
  const db = getDb();
  await db
    .update(users)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(users.id, id));
}

export async function updateKycStatus(
  id: number,
  kycStatus: "pending" | "verified" | "rejected",
  kycDocuments?: Record<string, unknown>
) {
  const db = getDb();
  await db
    .update(users)
    .set({
      kycStatus,
      kycDocuments: kycDocuments ?? undefined,
      updatedAt: new Date(),
    })
    .where(eq(users.id, id));
}
