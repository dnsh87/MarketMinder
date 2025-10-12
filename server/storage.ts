import { type User, type InsertUser, type Watchlist, type InsertWatchlist, type Order, type InsertOrder, type Holding } from "@shared/schema";
import { randomUUID } from "crypto";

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
      name: "Tech Stocks",
      stocks: ["TCS", "INFY", "WIPRO"],
      createdAt: new Date(),
    };
    this.watchlists.set(defaultWatchlist.id, defaultWatchlist);

    // Initialize with some sample holdings
    const sampleHoldings: Omit<Holding, 'id'>[] = [
      {
        symbol: "RELIANCE",
        quantity: 10,
        avgPrice: 2450.00,
        currentPrice: 2520.00,
        investedValue: 24500.00,
        currentValue: 25200.00,
        pnl: 700.00,
        pnlPercent: 2.86,
      },
      {
        symbol: "TCS",
        quantity: 5,
        avgPrice: 3600.00,
        currentPrice: 3720.00,
        investedValue: 18000.00,
        currentValue: 18600.00,
        pnl: 600.00,
        pnlPercent: 3.33,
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
      id,
      status: Math.random() > 0.3 ? "EXECUTED" : "PENDING",
      timestamp: new Date(),
      executedPrice: insertOrder.orderType === "MARKET" ? undefined : insertOrder.price,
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

export const storage = new MemStorage();
