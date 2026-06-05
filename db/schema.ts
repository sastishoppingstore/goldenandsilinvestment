import {
  mysqlTable,
  mysqlEnum,
  serial,
  varchar,
  text,
  timestamp,
  bigint,
  decimal,
  json,
  int,
  boolean,
  index,
  uniqueIndex,
} from "drizzle-orm/mysql-core";

// ============================================
// 1. USERS - Traders and Admins
// ============================================
export const users = mysqlTable(
  "users",
  {
    id: serial("id").primaryKey(),
    unionId: varchar("unionId", { length: 255 }).notNull().unique(),
    name: varchar("name", { length: 255 }),
    email: varchar("email", { length: 320 }),
    avatar: text("avatar"),
    phone: varchar("phone", { length: 50 }),
    country: varchar("country", { length: 100 }),
    kycStatus: mysqlEnum("kyc_status", ["pending", "verified", "rejected"])
      .default("pending")
      .notNull(),
    kycDocuments: json("kyc_documents"),
    role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
    status: mysqlEnum("status", ["active", "suspended", "banned"])
      .default("active")
      .notNull(),
    membershipTier: mysqlEnum("membership_tier", [
      "none",
      "bronze",
      "silver",
      "gold",
      "platinum",
      "diamond",
    ])
      .default("none")
      .notNull(),
    emailVerifiedAt: timestamp("email_verified_at"),
    twoFactorEnabled: boolean("two_factor_enabled").default(false).notNull(),
    lastLoginIp: varchar("last_login_ip", { length: 45 }),
    lastLoginAt: timestamp("last_login_at"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt")
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
    lastSignInAt: timestamp("lastSignInAt").defaultNow().notNull(),
  },
  (table) => ({
    emailIdx: index("email_idx").on(table.email),
    roleIdx: index("role_idx").on(table.role),
    statusIdx: index("status_idx").on(table.status),
    kycStatusIdx: index("kyc_status_idx").on(table.kycStatus),
  })
);

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ============================================
// 2. SYSTEM_SETTINGS - Dynamic platform configuration
// ============================================
export const systemSettings = mysqlTable(
  "system_settings",
  {
    id: serial("id").primaryKey(),
    key: varchar("key", { length: 100 }).notNull().unique(),
    value: text("value").notNull(),
    type: mysqlEnum("type", ["string", "json", "boolean", "number"])
      .default("string")
      .notNull(),
    group: mysqlEnum("group", ["branding", "payment", "trading", "security"])
      .default("branding")
      .notNull(),
    isPublic: boolean("is_public").default(false).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => ({
    keyIdx: index("settings_key_idx").on(table.key),
    groupIdx: index("settings_group_idx").on(table.group),
  })
);

export type SystemSetting = typeof systemSettings.$inferSelect;
export type InsertSystemSetting = typeof systemSettings.$inferInsert;

// ============================================
// 3. WALLETS - User balance management
// ============================================
export const wallets = mysqlTable(
  "wallets",
  {
    id: serial("id").primaryKey(),
    userId: bigint("user_id", { mode: "number", unsigned: true })
      .notNull(),
    currency: varchar("currency", { length: 10 }).notNull(),
    balance: decimal("balance", { precision: 20, scale: 8 })
      .default("0")
      .notNull(),
    lockedBalance: decimal("locked_balance", { precision: 20, scale: 8 })
      .default("0")
      .notNull(),
    totalDeposited: decimal("total_deposited", { precision: 20, scale: 8 })
      .default("0")
      .notNull(),
    totalWithdrawn: decimal("total_withdrawn", { precision: 20, scale: 8 })
      .default("0")
      .notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => ({
    userCurrencyIdx: uniqueIndex("user_currency_idx").on(
      table.userId,
      table.currency
    ),
    userIdx: index("wallet_user_idx").on(table.userId),
  })
);

export type Wallet = typeof wallets.$inferSelect;
export type InsertWallet = typeof wallets.$inferInsert;

// ============================================
// 4. MARKET_PAIRS - Forex and Crypto trading pairs
// ============================================
export const marketPairs = mysqlTable(
  "market_pairs",
  {
    id: serial("id").primaryKey(),
    symbol: varchar("symbol", { length: 20 }).notNull().unique(),
    baseCurrency: varchar("base_currency", { length: 10 }).notNull(),
    quoteCurrency: varchar("quote_currency", { length: 10 }).notNull(),
    type: mysqlEnum("type", ["forex", "crypto"]).notNull(),
    minLotSize: decimal("min_lot_size", { precision: 10, scale: 4 })
      .default("0.01")
      .notNull(),
    maxLotSize: decimal("max_lot_size", { precision: 10, scale: 4 })
      .default("100")
      .notNull(),
    pipValue: decimal("pip_value", { precision: 20, scale: 8 })
      .default("0.0001")
      .notNull(),
    spread: decimal("spread", { precision: 10, scale: 5 })
      .default("0.00010")
      .notNull(),
    status: mysqlEnum("status", ["active", "inactive"])
      .default("active")
      .notNull(),
    iconUrl: text("icon_url"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => ({
    symbolIdx: index("symbol_idx").on(table.symbol),
    typeIdx: index("type_idx").on(table.type),
    statusIdx: index("pair_status_idx").on(table.status),
  })
);

export type MarketPair = typeof marketPairs.$inferSelect;
export type InsertMarketPair = typeof marketPairs.$inferInsert;

// ============================================
// 5. ORDERS - Trading orders
// ============================================
export const orders = mysqlTable(
  "orders",
  {
    id: serial("id").primaryKey(),
    userId: bigint("user_id", { mode: "number", unsigned: true })
      .notNull(),
    marketPairId: bigint("market_pair_id", {
      mode: "number",
      unsigned: true,
    }).notNull(),
    type: mysqlEnum("type", ["market", "limit", "stop"]).notNull(),
    side: mysqlEnum("side", ["buy", "sell"]).notNull(),
    status: mysqlEnum("status", [
      "pending",
      "executed",
      "cancelled",
      "rejected",
    ])
      .default("pending")
      .notNull(),
    price: decimal("price", { precision: 20, scale: 8 }),
    quantity: decimal("quantity", { precision: 20, scale: 8 }).notNull(),
    filledQuantity: decimal("filled_quantity", { precision: 20, scale: 8 })
      .default("0")
      .notNull(),
    remainingQuantity: decimal("remaining_quantity", {
      precision: 20,
      scale: 8,
    })
      .notNull(),
    stopLoss: decimal("stop_loss", { precision: 20, scale: 8 }),
    takeProfit: decimal("take_profit", { precision: 20, scale: 8 }),
    leverage: int("leverage").default(1).notNull(),
    marginUsed: decimal("margin_used", { precision: 20, scale: 8 })
      .default("0")
      .notNull(),
    profitLoss: decimal("profit_loss", { precision: 20, scale: 8 })
      .default("0")
      .notNull(),
    executedAt: timestamp("executed_at"),
    cancelledAt: timestamp("cancelled_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => ({
    userIdx: index("order_user_idx").on(table.userId),
    statusIdx: index("order_status_idx").on(table.status),
    marketPairIdx: index("order_pair_idx").on(table.marketPairId),
    createdAtIdx: index("order_created_idx").on(table.createdAt),
  })
);

export type Order = typeof orders.$inferSelect;
export type InsertOrder = typeof orders.$inferInsert;

// ============================================
// 6. TRANSACTIONS - Deposits and Withdrawals
// ============================================
export const transactions = mysqlTable(
  "transactions",
  {
    id: serial("id").primaryKey(),
    userId: bigint("user_id", { mode: "number", unsigned: true })
      .notNull(),
    walletId: bigint("wallet_id", { mode: "number", unsigned: true })
      .notNull(),
    type: mysqlEnum("type", ["deposit", "withdrawal"]).notNull(),
    amount: decimal("amount", { precision: 20, scale: 8 }).notNull(),
    fee: decimal("fee", { precision: 20, scale: 8 }).default("0").notNull(),
    netAmount: decimal("net_amount", { precision: 20, scale: 8 }).notNull(),
    status: mysqlEnum("status", [
      "pending",
      "completed",
      "failed",
      "cancelled",
    ])
      .default("pending")
      .notNull(),
    method: mysqlEnum("method", [
      "bank_transfer",
      "crypto",
      "credit_card",
    ]).notNull(),
    txHash: varchar("tx_hash", { length: 255 }),
    referenceId: varchar("reference_id", { length: 100 }),
    approvedBy: bigint("approved_by", { mode: "number", unsigned: true }),
    approvedAt: timestamp("approved_at"),
    remarks: text("remarks"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => ({
    userIdx: index("tx_user_idx").on(table.userId),
    statusIdx: index("tx_status_idx").on(table.status),
    typeIdx: index("tx_type_idx").on(table.type),
    walletIdx: index("tx_wallet_idx").on(table.walletId),
    createdAtIdx: index("tx_created_idx").on(table.createdAt),
  })
);

export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = typeof transactions.$inferInsert;

// ============================================
// 7. PRICE_TICKS - Real-time price data
// ============================================
export const priceTicks = mysqlTable(
  "price_ticks",
  {
    id: serial("id").primaryKey(),
    marketPairId: bigint("market_pair_id", {
      mode: "number",
      unsigned: true,
    }).notNull(),
    bid: decimal("bid", { precision: 20, scale: 8 }).notNull(),
    ask: decimal("ask", { precision: 20, scale: 8 }).notNull(),
    high: decimal("high", { precision: 20, scale: 8 }).notNull(),
    low: decimal("low", { precision: 20, scale: 8 }).notNull(),
    open: decimal("open", { precision: 20, scale: 8 }).notNull(),
    close: decimal("close", { precision: 20, scale: 8 }).notNull(),
    volume: decimal("volume", { precision: 20, scale: 8 })
      .default("0")
      .notNull(),
    timestamp: timestamp("timestamp").defaultNow().notNull(),
  },
  (table) => ({
    pairIdx: index("tick_pair_idx").on(table.marketPairId),
    timestampIdx: index("tick_timestamp_idx").on(table.timestamp),
  })
);

export type PriceTick = typeof priceTicks.$inferSelect;
export type InsertPriceTick = typeof priceTicks.$inferInsert;

// ============================================
// 8. TRADING_SESSIONS - Active user trading sessions
// ============================================
export const tradingSessions = mysqlTable(
  "trading_sessions",
  {
    id: serial("id").primaryKey(),
    userId: bigint("user_id", { mode: "number", unsigned: true })
      .notNull(),
    ipAddress: varchar("ip_address", { length: 45 }),
    userAgent: text("user_agent"),
    loginAt: timestamp("login_at").defaultNow().notNull(),
    logoutAt: timestamp("logout_at"),
    isActive: boolean("is_active").default(true).notNull(),
  },
  (table) => ({
    userIdx: index("session_user_idx").on(table.userId),
    activeIdx: index("session_active_idx").on(table.isActive),
  })
);

export type TradingSession = typeof tradingSessions.$inferSelect;
export type InsertTradingSession = typeof tradingSessions.$inferInsert;

// ============================================
// 9. AUDIT_LOGS - Financial audit trail (immutable)
// ============================================
export const auditLogs = mysqlTable(
  "audit_logs",
  {
    id: serial("id").primaryKey(),
    userId: bigint("user_id", { mode: "number", unsigned: true }),
    action: varchar("action", { length: 100 }).notNull(),
    entityType: varchar("entity_type", { length: 50 }).notNull(),
    entityId: bigint("entity_id", { mode: "number", unsigned: true }),
    oldValues: json("old_values"),
    newValues: json("new_values"),
    ipAddress: varchar("ip_address", { length: 45 }),
    userAgent: text("user_agent"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    userIdx: index("audit_user_idx").on(table.userId),
    entityIdx: index("audit_entity_idx").on(table.entityType, table.entityId),
    actionIdx: index("audit_action_idx").on(table.action),
    createdAtIdx: index("audit_created_idx").on(table.createdAt),
  })
);

export type AuditLog = typeof auditLogs.$inferSelect;
export type InsertAuditLog = typeof auditLogs.$inferInsert;

// ============================================
// 10. INVESTMENT_PACKAGES - Investment plans / packages
// ============================================
export const investmentPackages = mysqlTable(
  "investment_packages",
  {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 100 }).notNull(),
    description: text("description"),
    minAmount: decimal("min_amount", { precision: 20, scale: 8 }).notNull(),
    maxAmount: decimal("max_amount", { precision: 20, scale: 8 }).notNull(),
    dailyReturnPercent: decimal("daily_return_percent", { precision: 5, scale: 2 }).notNull(),
    durationDays: int("duration_days").notNull(),
    totalReturnPercent: decimal("total_return_percent", { precision: 5, scale: 2 }).notNull(),
    status: mysqlEnum("status", ["active", "inactive"])
      .default("active")
      .notNull(),
    tier: mysqlEnum("tier", ["bronze", "silver", "gold", "platinum", "diamond"]).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => ({
    statusIdx: index("pkg_status_idx").on(table.status),
    tierIdx: index("pkg_tier_idx").on(table.tier),
  })
);

export type InvestmentPackage = typeof investmentPackages.$inferSelect;
export type InsertInvestmentPackage = typeof investmentPackages.$inferInsert;

// ============================================
// 11. USER_INVESTMENTS - User package subscriptions
// ============================================
export const userInvestments = mysqlTable(
  "user_investments",
  {
    id: serial("id").primaryKey(),
    userId: bigint("user_id", { mode: "number", unsigned: true }).notNull(),
    packageId: bigint("package_id", { mode: "number", unsigned: true }).notNull(),
    amount: decimal("amount", { precision: 20, scale: 8 }).notNull(),
    dailyReturn: decimal("daily_return", { precision: 20, scale: 8 }).default("0").notNull(),
    totalEarned: decimal("total_earned", { precision: 20, scale: 8 }).default("0").notNull(),
    status: mysqlEnum("status", ["active", "completed", "cancelled"])
      .default("active")
      .notNull(),
    startDate: timestamp("start_date").defaultNow().notNull(),
    endDate: timestamp("end_date"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => ({
    userIdx: index("inv_user_idx").on(table.userId),
    statusIdx: index("inv_status_idx").on(table.status),
  })
);

export type UserInvestment = typeof userInvestments.$inferSelect;
export type InsertUserInvestment = typeof userInvestments.$inferInsert;
