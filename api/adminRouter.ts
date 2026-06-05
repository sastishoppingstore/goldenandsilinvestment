import { z } from "zod";
import { createRouter, adminQuery } from "./middleware";
import { getAllUsers, getUserById, updateUserStatus } from "./queries/users";
import { getAllOrders } from "./queries/orders";
import {
  getAllTransactions,
  updateTransactionStatus,
} from "./queries/wallets";
import {
  getAllSettings,
  updateSetting,
  createOrUpdateSetting,
} from "./queries/settings";
import { getActiveMarketPairs } from "./queries/markets";

export const adminRouter = createRouter({
  dashboard: adminQuery.query(async () => {
    const users = await getAllUsers();
    const orders = await getAllOrders();
    const transactions = await getAllTransactions();
    const pairs = await getActiveMarketPairs();

    const totalUsers = users.length;
    const activeUsers = users.filter((u) => u.status === "active").length;
    const totalOrders = orders.length;
    const pendingOrders = orders.filter((o) => o.status === "pending").length;
    const totalVolume = transactions
      .filter((t) => t.status === "completed")
      .reduce((sum, t) => sum + parseFloat(t.amount.toString()), 0);
    const pendingDeposits = transactions.filter(
      (t) => t.status === "pending" && t.type === "deposit"
    ).length;
    const pendingWithdrawals = transactions.filter(
      (t) => t.status === "pending" && t.type === "withdrawal"
    ).length;

    return {
      stats: {
        totalUsers,
        activeUsers,
        totalOrders,
        pendingOrders,
        totalVolume: totalVolume.toFixed(2),
        pendingDeposits,
        pendingWithdrawals,
        activePairs: pairs.length,
      },
      recentUsers: users.slice(0, 10),
      recentOrders: orders.slice(0, 10),
      recentTransactions: transactions.slice(0, 10),
    };
  }),

  users: adminQuery.query(async () => {
    return getAllUsers();
  }),

  updateUserStatus: adminQuery
    .input(
      z.object({
        id: z.number(),
        status: z.enum(["active", "suspended", "banned"]),
      })
    )
    .mutation(async ({ input }) => {
      await updateUserStatus(input.id, input.status);
      return { success: true };
    }),

  orders: adminQuery.query(async () => {
    return getAllOrders();
  }),

  transactions: adminQuery.query(async () => {
    return getAllTransactions();
  }),

  settings: adminQuery.query(async () => {
    return getAllSettings();
  }),

  updateSetting: adminQuery
    .input(
      z.object({
        key: z.string(),
        value: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      await updateSetting(input.key, input.value);
      return { success: true };
    }),

  bulkUpdateSettings: adminQuery
    .input(
      z.array(
        z.object({
          key: z.string(),
          value: z.string(),
          type: z.enum(["string", "json", "boolean", "number"]).optional(),
          group: z
            .enum(["branding", "payment", "trading", "security"])
            .optional(),
          isPublic: z.boolean().optional(),
        })
      )
    )
    .mutation(async ({ input }) => {
      for (const item of input) {
        await createOrUpdateSetting({
          key: item.key,
          value: item.value,
          type: item.type,
          group: item.group,
          isPublic: item.isPublic,
        });
      }
      return { success: true };
    }),
});
