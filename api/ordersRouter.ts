import { z } from "zod";
import { createRouter, authedQuery } from "./middleware";
import {
  getOrdersByUser,
  getActiveOrdersByUser,
  createOrder,
  cancelOrder,
  getOrderById,
} from "./queries/orders";
import { lockBalance, unlockBalance } from "./queries/wallets";
import { getMarketPairBySymbol, getLatestPriceTick } from "./queries/markets";

export const ordersRouter = createRouter({
  list: authedQuery.query(async ({ ctx }) => {
    return getOrdersByUser(ctx.user.id);
  }),

  active: authedQuery.query(async ({ ctx }) => {
    return getActiveOrdersByUser(ctx.user.id);
  }),

  create: authedQuery
    .input(
      z.object({
        symbol: z.string().min(1),
        type: z.enum(["market", "limit", "stop"]),
        side: z.enum(["buy", "sell"]),
        quantity: z.string().min(1),
        price: z.string().optional(),
        stopLoss: z.string().optional(),
        takeProfit: z.string().optional(),
        leverage: z.number().min(1).max(500).default(1),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const pair = await getMarketPairBySymbol(input.symbol);
      if (!pair) throw new Error("Market pair not found");
      if (pair.status !== "active") throw new Error("Market pair is inactive");

      const latestTick = await getLatestPriceTick(pair.id);
      const currentPrice = latestTick
        ? parseFloat(latestTick.close.toString())
        : 1.0;

      const price = input.price ?? currentPrice.toString();
      const quantity = input.quantity;
      const notionalValue = parseFloat(price) * parseFloat(quantity);
      const marginUsed = (notionalValue / input.leverage).toFixed(8);

      const quoteCurrency = pair.quoteCurrency;

      // Lock margin for the order
      const locked = await lockBalance(
        ctx.user.id,
        quoteCurrency,
        marginUsed
      );
      if (!locked) throw new Error("Insufficient balance");

      const order = await createOrder({
        userId: ctx.user.id,
        marketPairId: pair.id,
        type: input.type,
        side: input.side,
        price: input.type === "market" ? currentPrice.toString() : price,
        quantity,
        remainingQuantity: quantity,
        stopLoss: input.stopLoss,
        takeProfit: input.takeProfit,
        leverage: input.leverage,
        marginUsed,
      });

      return order;
    }),

  cancel: authedQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const order = await getOrderById(input.id);
      if (!order) throw new Error("Order not found");
      if (order.userId !== ctx.user.id) throw new Error("Unauthorized");
      if (order.status !== "pending") throw new Error("Order cannot be cancelled");

      // Unlock the margin
      const pair = await getMarketPairBySymbol(order.marketPairId.toString());
      if (pair && order.marginUsed) {
        await unlockBalance(ctx.user.id, pair.quoteCurrency, order.marginUsed.toString());
      }

      await cancelOrder(input.id);
      return { success: true };
    }),
});
