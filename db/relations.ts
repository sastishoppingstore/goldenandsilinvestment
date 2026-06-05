import { relations } from "drizzle-orm";
import {
  users,
  wallets,
  marketPairs,
  orders,
  transactions,
  priceTicks,
  tradingSessions,
  auditLogs,
  investmentPackages,
  userInvestments,
} from "./schema";

export const usersRelations = relations(users, ({ many }) => ({
  wallets: many(wallets),
  orders: many(orders),
  transactions: many(transactions),
  tradingSessions: many(tradingSessions),
  auditLogs: many(auditLogs),
  investments: many(userInvestments),
}));

export const walletsRelations = relations(wallets, ({ one, many }) => ({
  user: one(users, { fields: [wallets.userId], references: [users.id] }),
  transactions: many(transactions),
}));

export const marketPairsRelations = relations(marketPairs, ({ many }) => ({
  orders: many(orders),
  priceTicks: many(priceTicks),
}));

export const ordersRelations = relations(orders, ({ one }) => ({
  user: one(users, { fields: [orders.userId], references: [users.id] }),
  marketPair: one(marketPairs, {
    fields: [orders.marketPairId],
    references: [marketPairs.id],
  }),
}));

export const transactionsRelations = relations(transactions, ({ one }) => ({
  user: one(users, { fields: [transactions.userId], references: [users.id] }),
  wallet: one(wallets, {
    fields: [transactions.walletId],
    references: [wallets.id],
  }),
}));

export const priceTicksRelations = relations(priceTicks, ({ one }) => ({
  marketPair: one(marketPairs, {
    fields: [priceTicks.marketPairId],
    references: [marketPairs.id],
  }),
}));

export const tradingSessionsRelations = relations(tradingSessions, ({ one }) => ({
  user: one(users, {
    fields: [tradingSessions.userId],
    references: [users.id],
  }),
}));

export const auditLogsRelations = relations(auditLogs, ({ one }) => ({
  user: one(users, {
    fields: [auditLogs.userId],
    references: [users.id],
  }),
}));

export const investmentPackagesRelations = relations(investmentPackages, ({ many }) => ({
  investments: many(userInvestments),
}));

export const userInvestmentsRelations = relations(userInvestments, ({ one }) => ({
  user: one(users, { fields: [userInvestments.userId], references: [users.id] }),
  package: one(investmentPackages, {
    fields: [userInvestments.packageId],
    references: [investmentPackages.id],
  }),
}));
