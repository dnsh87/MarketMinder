import { type User, type InsertUser, type Watchlist, type InsertWatchlist, type Order, type InsertOrder, type Holding } from "@shared/schema";
import { randomUUID } from "crypto";
import { db } from "./db";
import { users, watchlists, orders, holdings } from "@shared/schema";
import { eq, sql } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Watchlist operations
  getWatchlists(): Promise<Watchlist[]>;
  getWatchlist(id: string): Promise<Watchlist | undefined>;
  createWatchlist(watchlist: InsertWatchlist): Promise<Watchlist>;
  deleteWatchlist(id: string): Promise<void>;
  addStockToWatchlist(watchlistId: string, symbol: string): Promise<void>;
  removeStockFromWatchlist(watchlistId: string, symbol: string): Promise<void>;
  
  // Order operations
  getOrders(): Promise<Order[]>;
  createOrder(order: InsertOrder): Promise<Order>;
  
  // Portfolio operations
  getHoldings(): Promise<Holding[]>;
  addHolding(holding: Omit<Holding, 'id'>): Promise<Holding>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private watchlists: Map<string, Watchlist>;
  private orders: Map<string, Order>;
  private holdings: Map<string, Holding>;

  constructor() {
    this.users = new Map();
    this.watchlists = new Map();
    this.orders = new Map();
    this.holdings = new Map();
    this.initializeMockData();
  }

  private initializeMockData() {
    // Initialize with some sample watchlists
    const defaultWatchlist: Watchlist = {
      id: randomUUID(),
      userId: null,
      name: "Tech Stocks",
      stocks: ["TCS", "INFY", "WIPRO"],
      createdAt: new Date(),
    };
    this.watchlists.set(defaultWatchlist.id, defaultWatchlist);

    // Initialize with some sample holdings
    const sampleHoldings: Omit<Holding, 'id'>[] = [
      {
        userId: null,
        symbol: "RELIANCE",
        quantity: 10,
        avgPrice: "2450.00",
        currentPrice: "2520.00",
        investedValue: "24500.00",
        currentValue: "25200.00",
        pnl: "700.00",
        pnlPercent: "2.86",
      },
      {
        userId: null,
        symbol: "TCS",
        quantity: 5,
        avgPrice: "3600.00",
        currentPrice: "3720.00",
        investedValue: "18000.00",
        currentValue: "18600.00",
        pnl: "600.00",
        pnlPercent: "3.33",
      },
    ];

    sampleHoldings.forEach(holding => {
      const id = randomUUID();
      this.holdings.set(id, { ...holding, id });
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getWatchlists(): Promise<Watchlist[]> {
    return Array.from(this.watchlists.values());
  }

  async getWatchlist(id: string): Promise<Watchlist | undefined> {
    return this.watchlists.get(id);
  }

  async createWatchlist(insertWatchlist: InsertWatchlist): Promise<Watchlist> {
    const id = randomUUID();
    const watchlist: Watchlist = {
      ...insertWatchlist,
      userId: null,
      stocks: insertWatchlist.stocks || [],
      id,
      createdAt: new Date(),
    };
    this.watchlists.set(id, watchlist);
    return watchlist;
  }

  async deleteWatchlist(id: string): Promise<void> {
    this.watchlists.delete(id);
  }

  async addStockToWatchlist(watchlistId: string, symbol: string): Promise<void> {
    const watchlist = this.watchlists.get(watchlistId);
    if (watchlist && !watchlist.stocks.includes(symbol)) {
      watchlist.stocks.push(symbol);
      this.watchlists.set(watchlistId, watchlist);
    }
  }

  async removeStockFromWatchlist(watchlistId: string, symbol: string): Promise<void> {
    const watchlist = this.watchlists.get(watchlistId);
    if (watchlist) {
      watchlist.stocks = watchlist.stocks.filter(s => s !== symbol);
      this.watchlists.set(watchlistId, watchlist);
    }
  }

  async getOrders(): Promise<Order[]> {
    return Array.from(this.orders.values()).sort(
      (a, b) => b.timestamp.getTime() - a.timestamp.getTime()
    );
  }

  async createOrder(insertOrder: InsertOrder): Promise<Order> {
    const id = randomUUID();
    const order: Order = {
      ...insertOrder,
      userId: null,
      price: insertOrder.price?.toString() || null,
      triggerPrice: insertOrder.triggerPrice?.toString() || null,
      id,
      status: Math.random() > 0.3 ? "EXECUTED" : "PENDING",
      timestamp: new Date(),
      executedPrice: insertOrder.orderType === "MARKET" ? null : insertOrder.price?.toString() || null,
    };
    this.orders.set(id, order);
    return order;
  }

  async getHoldings(): Promise<Holding[]> {
    return Array.from(this.holdings.values());
  }

  async addHolding(holding: Omit<Holding, 'id'>): Promise<Holding> {
    const id = randomUUID();
    const newHolding: Holding = { ...holding, id };
    this.holdings.set(id, newHolding);
    return newHolding;
  }
}

// Database storage implementation using PostgreSQL
export class DbStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id));
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username));
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values(insertUser).returning();
    return result[0];
  }

  async getWatchlists(): Promise<Watchlist[]> {
    return await db.select().from(watchlists);
  }

  async getWatchlist(id: string): Promise<Watchlist | undefined> {
    const result = await db.select().from(watchlists).where(eq(watchlists.id, id));
    return result[0];
  }

  async createWatchlist(insertWatchlist: InsertWatchlist): Promise<Watchlist> {
    const id = randomUUID();
    const result = await db.insert(watchlists).values({ ...insertWatchlist, id, userId: null }).returning();
    return result[0];
  }

  async deleteWatchlist(id: string): Promise<void> {
    await db.delete(watchlists).where(eq(watchlists.id, id));
  }

  async addStockToWatchlist(watchlistId: string, symbol: string): Promise<void> {
    await db.update(watchlists)
      .set({
        stocks: sql`array_append(${watchlists.stocks}, ${symbol})`
      })
      .where(eq(watchlists.id, watchlistId));
  }

  async removeStockFromWatchlist(watchlistId: string, symbol: string): Promise<void> {
    await db.update(watchlists)
      .set({
        stocks: sql`array_remove(${watchlists.stocks}, ${symbol})`
      })
      .where(eq(watchlists.id, watchlistId));
  }

  async getOrders(): Promise<Order[]> {
    return await db.select().from(orders).orderBy(sql`${orders.timestamp} DESC`);
  }

  async createOrder(insertOrder: InsertOrder): Promise<Order> {
    const id = randomUUID();
    const status = Math.random() > 0.3 ? "EXECUTED" : "PENDING";
    const executedPrice = insertOrder.orderType === "MARKET" ? undefined : insertOrder.price;
    
    const result = await db.insert(orders).values({
      ...insertOrder,
      id,
      userId: null,
      status,
      executedPrice: executedPrice?.toString(),
      price: insertOrder.price?.toString(),
      triggerPrice: insertOrder.triggerPrice?.toString(),
    }).returning();
    
    return result[0];
  }

  async getHoldings(): Promise<Holding[]> {
    return await db.select().from(holdings);
  }

  async addHolding(holding: Omit<Holding, 'id'>): Promise<Holding> {
    const id = randomUUID();
    const result = await db.insert(holdings).values({
      ...holding,
      id,
      userId: holding.userId || null,
      avgPrice: holding.avgPrice.toString(),
      currentPrice: holding.currentPrice.toString(),
      investedValue: holding.investedValue.toString(),
      currentValue: holding.currentValue.toString(),
      pnl: holding.pnl.toString(),
      pnlPercent: holding.pnlPercent.toString(),
    }).returning();
    return result[0];
  }
}

// Use database storage in production, memory storage for development/testing
export const storage = process.env.NODE_ENV === 'test' 
  ? new MemStorage() 
  : new DbStorage();
