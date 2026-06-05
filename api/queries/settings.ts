import { getDb } from "./connection";
import { systemSettings } from "@db/schema";
import { eq, and } from "drizzle-orm";

export async function getPublicSettings() {
  const db = getDb();
  const rows = await db
    .select()
    .from(systemSettings)
    .where(eq(systemSettings.isPublic, true));

  const result: Record<string, string> = {};
  for (const row of rows) {
    result[row.key] = row.value;
  }
  return result;
}

export async function getSettingByKey(key: string) {
  const db = getDb();
  const [row] = await db
    .select()
    .from(systemSettings)
    .where(eq(systemSettings.key, key))
    .limit(1);
  return row ?? null;
}

export async function getAllSettings() {
  const db = getDb();
  return db.select().from(systemSettings);
}

export async function updateSetting(key: string, value: string) {
  const db = getDb();
  await db
    .update(systemSettings)
    .set({ value, updatedAt: new Date() })
    .where(eq(systemSettings.key, key));
}

export async function createOrUpdateSetting(data: {
  key: string;
  value: string;
  type?: "string" | "json" | "boolean" | "number";
  group?: "branding" | "payment" | "trading" | "security";
  isPublic?: boolean;
}) {
  const db = getDb();
  await db
    .insert(systemSettings)
    .values({
      key: data.key,
      value: data.value,
      type: data.type ?? "string",
      group: data.group ?? "branding",
      isPublic: data.isPublic ?? false,
    })
    .onDuplicateKeyUpdate({
      set: {
        value: data.value,
        updatedAt: new Date(),
      },
    });
}
