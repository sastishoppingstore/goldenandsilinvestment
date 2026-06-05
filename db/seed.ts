import { getDb } from "../api/queries/connection";
import {
  systemSettings,
  marketPairs,
  investmentPackages,
} from "./schema";

async function seed() {
  const db = getDb();
  console.log("Seeding database...");

  // Seed system settings (branding) - GOLDEN/CREAM THEME
  const settings = [
    { key: "site_name", value: "W-FX", type: "string" as const, group: "branding" as const, isPublic: true },
    { key: "logo_url", value: "/logo.svg", type: "string" as const, group: "branding" as const, isPublic: true },
    { key: "favicon_url", value: "/favicon.ico", type: "string" as const, group: "branding" as const, isPublic: true },
    { key: "primary_color", value: "#D4AF37", type: "string" as const, group: "branding" as const, isPublic: true },
    { key: "secondary_color", value: "#1a1a2e", type: "string" as const, group: "branding" as const, isPublic: true },
    { key: "accent_color", value: "#C9A84C", type: "string" as const, group: "branding" as const, isPublic: true },
    { key: "contact_email", value: "support@w-fx.com", type: "string" as const, group: "branding" as const, isPublic: true },
    { key: "support_phone", value: "+1-800-WFX-TRADE", type: "string" as const, group: "branding" as const, isPublic: true },
    { key: "maintenance_mode", value: "false", type: "boolean" as const, group: "security" as const, isPublic: false },
    { key: "default_currency", value: "USD", type: "string" as const, group: "trading" as const, isPublic: true },
    { key: "min_deposit", value: "10", type: "number" as const, group: "payment" as const, isPublic: true },
    { key: "max_leverage", value: "500", type: "number" as const, group: "trading" as const, isPublic: true },
  ];

  for (const setting of settings) {
    await db
      .insert(systemSettings)
      .values(setting)
      .onDuplicateKeyUpdate({
        set: { value: setting.value, updatedAt: new Date() },
      });
  }
  console.log("Settings seeded.");

  // Seed market pairs
  const pairs = [
    { symbol: "EUR/USD", baseCurrency: "EUR", quoteCurrency: "USD", type: "forex" as const, minLotSize: "0.01", maxLotSize: "100", pipValue: "0.0001", spread: "0.00010" },
    { symbol: "GBP/USD", baseCurrency: "GBP", quoteCurrency: "USD", type: "forex" as const, minLotSize: "0.01", maxLotSize: "100", pipValue: "0.0001", spread: "0.00015" },
    { symbol: "USD/JPY", baseCurrency: "USD", quoteCurrency: "JPY", type: "forex" as const, minLotSize: "0.01", maxLotSize: "100", pipValue: "0.01", spread: "0.01000" },
    { symbol: "AUD/USD", baseCurrency: "AUD", quoteCurrency: "USD", type: "forex" as const, minLotSize: "0.01", maxLotSize: "100", pipValue: "0.0001", spread: "0.00012" },
    { symbol: "USD/CHF", baseCurrency: "USD", quoteCurrency: "CHF", type: "forex" as const, minLotSize: "0.01", maxLotSize: "100", pipValue: "0.0001", spread: "0.00014" },
    { symbol: "GBP/JPY", baseCurrency: "GBP", quoteCurrency: "JPY", type: "forex" as const, minLotSize: "0.01", maxLotSize: "100", pipValue: "0.01", spread: "0.01800" },
    { symbol: "EUR/GBP", baseCurrency: "EUR", quoteCurrency: "GBP", type: "forex" as const, minLotSize: "0.01", maxLotSize: "100", pipValue: "0.0001", spread: "0.00009" },
    { symbol: "XAU/USD", baseCurrency: "XAU", quoteCurrency: "USD", type: "forex" as const, minLotSize: "0.01", maxLotSize: "50", pipValue: "0.01", spread: "0.15000" },
    { symbol: "BTC/USD", baseCurrency: "BTC", quoteCurrency: "USD", type: "crypto" as const, minLotSize: "0.001", maxLotSize: "10", pipValue: "0.01", spread: "1.50000" },
    { symbol: "ETH/USD", baseCurrency: "ETH", quoteCurrency: "USD", type: "crypto" as const, minLotSize: "0.01", maxLotSize: "50", pipValue: "0.01", spread: "0.80000" },
    { symbol: "SOL/USD", baseCurrency: "SOL", quoteCurrency: "USD", type: "crypto" as const, minLotSize: "0.1", maxLotSize: "500", pipValue: "0.01", spread: "0.05000" },
    { symbol: "XRP/USD", baseCurrency: "XRP", quoteCurrency: "USD", type: "crypto" as const, minLotSize: "1", maxLotSize: "10000", pipValue: "0.0001", spread: "0.00100" },
  ];

  for (const pair of pairs) {
    await db
      .insert(marketPairs)
      .values(pair)
      .onDuplicateKeyUpdate({
        set: { updatedAt: new Date() },
      });
  }
  console.log("Market pairs seeded.");

  // Seed investment packages
  const packages = [
    {
      name: "Bronze Starter",
      description: "Perfect for beginners. Start your investment journey with a low-risk entry plan.",
      minAmount: "50",
      maxAmount: "499",
      dailyReturnPercent: "1.20",
      durationDays: 30,
      totalReturnPercent: "36.00",
      tier: "bronze" as const,
    },
    {
      name: "Silver Growth",
      description: "Accelerated returns for growing investors. Balanced risk-reward profile.",
      minAmount: "500",
      maxAmount: "1999",
      dailyReturnPercent: "1.50",
      durationDays: 45,
      totalReturnPercent: "67.50",
      tier: "silver" as const,
    },
    {
      name: "Gold Pro",
      description: "Premium plan for serious investors. Higher daily returns with professional support.",
      minAmount: "2000",
      maxAmount: "4999",
      dailyReturnPercent: "2.00",
      durationDays: 60,
      totalReturnPercent: "120.00",
      tier: "gold" as const,
    },
    {
      name: "Platinum Elite",
      description: "Elite tier with maximum returns. Priority withdrawals and VIP support.",
      minAmount: "5000",
      maxAmount: "9999",
      dailyReturnPercent: "2.50",
      durationDays: 90,
      totalReturnPercent: "225.00",
      tier: "platinum" as const,
    },
    {
      name: "Diamond Crown",
      description: "The ultimate investment experience. Highest returns with dedicated account manager.",
      minAmount: "10000",
      maxAmount: "50000",
      dailyReturnPercent: "3.20",
      durationDays: 120,
      totalReturnPercent: "384.00",
      tier: "diamond" as const,
    },
  ];

  for (const pkg of packages) {
    await db
      .insert(investmentPackages)
      .values(pkg)
      .onDuplicateKeyUpdate({
        set: { updatedAt: new Date() },
      });
  }
  console.log("Investment packages seeded.");

  console.log("Seed complete!");
}

seed().catch(console.error);
