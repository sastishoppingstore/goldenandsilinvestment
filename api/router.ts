import { authRouter } from "./auth-router";
import { settingsRouter } from "./settingsRouter";
import { marketsRouter } from "./marketsRouter";
import { ordersRouter } from "./ordersRouter";
import { walletRouter } from "./walletRouter";
import { adminRouter } from "./adminRouter";
import { packagesRouter } from "./packagesRouter";
import { createRouter, publicQuery } from "./middleware";

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  auth: authRouter,
  settings: settingsRouter,
  markets: marketsRouter,
  orders: ordersRouter,
  wallet: walletRouter,
  admin: adminRouter,
  packages: packagesRouter,
});

export type AppRouter = typeof appRouter;
