import { z } from "zod";
import { createRouter, authedQuery, adminQuery } from "./middleware";
import {
  getWalletsByUser,
  getOrCreateWallet,
  creditWallet,
  debitWallet,
  getTransactionsByUser,
  createTransaction,
  updateTransactionStatus,
  getPendingTransactions,
  getAllTransactions,
} from "./queries/wallets";
import { getUserById } from "./queries/users";

export const walletRouter = createRouter({
  list: authedQuery.query(async ({ ctx }) => {
    return getWalletsByUser(ctx.user.id);
  }),

  getOrCreate: authedQuery
    .input(z.object({ currency: z.string().min(1).max(10) }))
    .mutation(async ({ ctx, input }) => {
      return getOrCreateWallet(ctx.user.id, input.currency);
    }),

  transactions: authedQuery.query(async ({ ctx }) => {
    return getTransactionsByUser(ctx.user.id);
  }),

  deposit: authedQuery
    .input(
      z.object({
        currency: z.string().min(1).max(10),
        amount: z.string().min(1),
        method: z.enum(["bank_transfer", "crypto", "credit_card"]),
        referenceId: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const wallet = await getOrCreateWallet(ctx.user.id, input.currency);
      const tx = await createTransaction({
        userId: ctx.user.id,
        walletId: wallet.id,
        type: "deposit",
        amount: input.amount,
        fee: "0",
        netAmount: input.amount,
        method: input.method,
        referenceId: input.referenceId,
        remarks: `Deposit via ${input.method}`,
      });
      return tx;
    }),

  withdraw: authedQuery
    .input(
      z.object({
        currency: z.string().min(1).max(10),
        amount: z.string().min(1),
        method: z.enum(["bank_transfer", "crypto", "credit_card"]),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const fee = (parseFloat(input.amount) * 0.001).toFixed(8);
      const netAmount = (parseFloat(input.amount) - parseFloat(fee)).toFixed(8);

      const wallet = await getOrCreateWallet(ctx.user.id, input.currency);
      const tx = await createTransaction({
        userId: ctx.user.id,
        walletId: wallet.id,
        type: "withdrawal",
        amount: input.amount,
        fee,
        netAmount,
        method: input.method,
        remarks: `Withdrawal via ${input.method}`,
      });
      return tx;
    }),

  // Admin
  pendingTransactions: adminQuery.query(async () => {
    return getPendingTransactions();
  }),

  allTransactions: adminQuery.query(async () => {
    return getAllTransactions();
  }),

  approveTransaction: adminQuery
    .input(
      z.object({
        id: z.number(),
        remarks: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const txs = await getAllTransactions();
      const tx = txs.find((t) => t.id === input.id);
      if (!tx) throw new Error("Transaction not found");

      await updateTransactionStatus(input.id, "completed", ctx.user.id, input.remarks);

      if (tx.type === "deposit") {
        await creditWallet(tx.userId, tx.walletId.toString(), tx.netAmount.toString());
      } else if (tx.type === "withdrawal") {
        await debitWallet(tx.userId, tx.walletId.toString(), tx.amount.toString());
      }

      return { success: true };
    }),

  rejectTransaction: adminQuery
    .input(
      z.object({
        id: z.number(),
        remarks: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      await updateTransactionStatus(input.id, "failed", ctx.user.id, input.remarks);
      return { success: true };
    }),
});
