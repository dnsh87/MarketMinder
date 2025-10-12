import { sql } from "drizzle-orm";
import { pgTable, text, varchar, decimal, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Watchlist table (for when database is added)
export const watchlists = pgTable("watchlists", {
  id: varchar("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id),
  name: text("name").notNull(),
  stocks: text("stocks").array().notNull().default(sql`ARRAY[]::text[]`),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertWatchlistSchema = createInsertSchema(watchlists).omit({
  id: true,
  userId: true,
  createdAt: true,
});

export type InsertWatchlist = z.infer<typeof insertWatchlistSchema>;
export type Watchlist = typeof watchlists.$inferSelect;

// Orders table (for when database is added)
export const orders = pgTable("orders", {
  id: varchar("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id),
  symbol: text("symbol").notNull(),
  type: text("type", { enum: ["BUY", "SELL"] }).notNull(),
  orderType: text("order_type", { enum: ["MARKET", "LIMIT", "SL", "SL-M"] }).notNull(),
  quantity: integer("quantity").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }),
  triggerPrice: decimal("trigger_price", { precision: 10, scale: 2 }),
  status: text("status", { enum: ["PENDING", "EXECUTED", "CANCELLED", "REJECTED"] }).notNull(),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  executedPrice: decimal("executed_price", { precision: 10, scale: 2 }),
});

export const insertOrderSchema = createInsertSchema(orders, {
  quantity: z.number().positive("Quantity must be positive"),
  price: z.number().positive("Price must be positive").optional(),
  triggerPrice: z.number().positive("Trigger price must be positive").optional(),
}).omit({
  id: true,
  userId: true,
  status: true,
  timestamp: true,
  executedPrice: true,
});

export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = typeof orders.$inferSelect;

// Holdings table (for when database is added)
export const holdings = pgTable("holdings", {
  id: varchar("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id),
  symbol: text("symbol").notNull(),
  quantity: integer("quantity").notNull(),
  avgPrice: decimal("avg_price", { precision: 10, scale: 2 }).notNull(),
  currentPrice: decimal("current_price", { precision: 10, scale: 2 }).notNull(),
  investedValue: decimal("invested_value", { precision: 12, scale: 2 }).notNull(),
  currentValue: decimal("current_value", { precision: 12, scale: 2 }).notNull(),
  pnl: decimal("pnl", { precision: 12, scale: 2 }).notNull(),
  pnlPercent: decimal("pnl_percent", { precision: 6, scale: 2 }).notNull(),
});

export type Holding = typeof holdings.$inferSelect;

// Runtime types for non-persisted data (market data from external API)
export interface Stock {
  symbol: string;
  name: string;
  exchange: "NSE" | "BSE";
  ltp: number;
  change: number;
  changePercent: number;
  volume: number;
  open: number;
  high: number;
  low: number;
  prevClose: number;
  marketCap?: number;
  sector?: string;
}

export interface MarketIndex {
  name: string;
  value: number;
  change: number;
  changePercent: number;
}

export interface CandleData {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
}

export interface StockSearchResult {
  symbol: string;
  name: string;
  exchange: "NSE" | "BSE";
}

export interface Portfolio {
  holdings: Holding[];
  totalInvested: number;
  currentValue: number;
  totalPnL: number;
  totalPnLPercent: number;
  dayChange: number;
  dayChangePercent: number;
}

export interface WSMessage {
  type: "PRICE_UPDATE" | "INDEX_UPDATE" | "SUBSCRIBE" | "UNSUBSCRIBE";
  data: any;
}

export interface PriceUpdate {
  symbol: string;
  ltp: number;
  change: number;
  changePercent: number;
  volume: number;
  timestamp: number;
}
