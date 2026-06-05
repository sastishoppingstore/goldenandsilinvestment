import { z } from "zod";
import { createRouter, publicQuery, authedQuery, adminQuery } from "./middleware";
import {
  getActivePackages,
  getUserInvestments,
  getActiveUserInvestments,
  createUserInvestment,
  getAllInvestments,
} from "./queries/packages";
import { getWalletsByUser, debitWallet } from "./queries/wallets";

export const packagesRouter = createRouter({
  list: publicQuery.query(async () => {
    return getActivePackages();
  }),

  myInvestments: authedQuery.query(async ({ ctx }) => {
    return getUserInvestments(ctx.user.id);
  }),

  myActiveInvestments: authedQuery.query(async ({ ctx }) => {
    return getActiveUserInvestments(ctx.user.id);
  }),

  invest: authedQuery
    .input(
      z.object({
        packageId: z.number(),
        amount: z.string().min(1),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const packages = await getActivePackages();
      const pkg = packages.find((p) => p.id === input.packageId);
      if (!pkg) throw new Error("Package not found or inactive");

      const amount = parseFloat(input.amount);
      const minAmt = parseFloat(pkg.minAmount.toString());
      const maxAmt = parseFloat(pkg.maxAmount.toString());

      if (amount < minAmt || amount > maxAmt) {
        throw new Error(
          `Amount must be between ${minAmt} and ${maxAmt}`
        );
      }

      const wallets = await getWalletsByUser(ctx.user.id);
      const usdWallet = wallets.find((w) => w.currency === "USD");
      const balance = usdWallet
        ? parseFloat(usdWallet.balance.toString()) -
          parseFloat(usdWallet.lockedBalance.toString())
        : 0;

      if (balance < amount) {
        throw new Error("Insufficient USD balance");
      }

      const debited = await debitWallet(ctx.user.id, "USD", input.amount);
      if (!debited) throw new Error("Failed to debit wallet");

      const investment = await createUserInvestment({
        userId: ctx.user.id,
        packageId: input.packageId,
        amount: input.amount,
      });

      return investment;
    }),

  // Admin
  allInvestments: adminQuery.query(async () => {
    return getAllInvestments();
  }),
});
