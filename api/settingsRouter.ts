import { z } from "zod";
import { createRouter, publicQuery, adminQuery } from "./middleware";
import {
  getPublicSettings,
  getAllSettings,
  updateSetting,
  createOrUpdateSetting,
} from "./queries/settings";

export const settingsRouter = createRouter({
  public: publicQuery.query(async () => {
    const settings = await getPublicSettings();
    return {
      siteName: settings.site_name ?? "W-FX",
      logoUrl: settings.logo_url ?? "/logo.svg",
      faviconUrl: settings.favicon_url ?? "/favicon.ico",
      primaryColor: settings.primary_color ?? "#D4AF37",
      secondaryColor: settings.secondary_color ?? "#1a1a2e",
      accentColor: settings.accent_color ?? "#C9A84C",
      contactEmail: settings.contact_email ?? "support@w-fx.com",
      supportPhone: settings.support_phone ?? "+1-800-WFX-TRADE",
      defaultCurrency: settings.default_currency ?? "USD",
      minDeposit: settings.min_deposit ?? "10",
      maxLeverage: settings.max_leverage ?? "500",
    };
  }),

  list: adminQuery.query(async () => {
    return getAllSettings();
  }),

  update: adminQuery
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

  bulkUpdate: adminQuery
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
