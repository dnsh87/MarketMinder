import type { Stock, MarketIndex, CandleData, StockSearchResult } from "@shared/schema";

// Mock NSE & BSE stocks database
const MOCK_STOCKS: Stock[] = [
  {
    symbol: "RELIANCE",
    name: "Reliance Industries Ltd",
    exchange: "NSE",
    ltp: 2520.50,
    change: 35.75,
    changePercent: 1.44,
    volume: 12500000,
    open: 2490.00,
    high: 2535.00,
    low: 2485.00,
    prevClose: 2484.75,
    marketCap: 17000000000000,
    sector: "Energy",
  },
  {
    symbol: "TCS",
    name: "Tata Consultancy Services Ltd",
    exchange: "NSE",
    ltp: 3720.25,
    change: 48.50,
    changePercent: 1.32,
    volume: 3200000,
    open: 3680.00,
    high: 3735.00,
    low: 3675.00,
    prevClose: 3671.75,
    marketCap: 13500000000000,
    sector: "IT",
  },
  {
    symbol: "HDFCBANK",
    name: "HDFC Bank Ltd",
    exchange: "NSE",
    ltp: 1645.80,
    change: -12.30,
    changePercent: -0.74,
    volume: 8900000,
    open: 1658.00,
    high: 1662.00,
    low: 1640.00,
    prevClose: 1658.10,
    marketCap: 12000000000000,
    sector: "Banking",
  },
  {
    symbol: "INFY",
    name: "Infosys Ltd",
    exchange: "NSE",
    ltp: 1485.90,
    change: 22.40,
    changePercent: 1.53,
    volume: 6500000,
    open: 1465.00,
    high: 1492.00,
    low: 1462.00,
    prevClose: 1463.50,
    marketCap: 6200000000000,
    sector: "IT",
  },
  {
    symbol: "ICICIBANK",
    name: "ICICI Bank Ltd",
    exchange: "NSE",
    ltp: 1125.50,
    change: -8.75,
    changePercent: -0.77,
    volume: 15600000,
    open: 1135.00,
    high: 1138.00,
    low: 1122.00,
    prevClose: 1134.25,
    marketCap: 7900000000000,
    sector: "Banking",
  },
  {
    symbol: "WIPRO",
    name: "Wipro Ltd",
    exchange: "NSE",
    ltp: 445.60,
    change: 6.85,
    changePercent: 1.56,
    volume: 4200000,
    open: 440.00,
    high: 448.00,
    low: 438.50,
    prevClose: 438.75,
    marketCap: 2400000000000,
    sector: "IT",
  },
  {
    symbol: "BHARTIARTL",
    name: "Bharti Airtel Ltd",
    exchange: "NSE",
    ltp: 1542.30,
    change: 18.90,
    changePercent: 1.24,
    volume: 5800000,
    open: 1525.00,
    high: 1548.00,
    low: 1520.00,
    prevClose: 1523.40,
    marketCap: 9200000000000,
    sector: "Telecom",
  },
  {
    symbol: "SBIN",
    name: "State Bank of India",
    exchange: "NSE",
    ltp: 785.40,
    change: -5.60,
    changePercent: -0.71,
    volume: 18500000,
    open: 792.00,
    high: 795.00,
    low: 782.00,
    prevClose: 791.00,
    marketCap: 7000000000000,
    sector: "Banking",
  },
  {
    symbol: "HINDUNILVR",
    name: "Hindustan Unilever Ltd",
    exchange: "NSE",
    ltp: 2385.70,
    change: 32.15,
    changePercent: 1.37,
    volume: 2100000,
    open: 2360.00,
    high: 2395.00,
    low: 2355.00,
    prevClose: 2353.55,
    marketCap: 5600000000000,
    sector: "FMCG",
  },
  {
    symbol: "ITC",
    name: "ITC Ltd",
    exchange: "NSE",
    ltp: 462.85,
    change: -3.25,
    changePercent: -0.70,
    volume: 9200000,
    open: 466.00,
    high: 468.00,
    low: 461.00,
    prevClose: 466.10,
    marketCap: 5800000000000,
    sector: "FMCG",
  },
  {
    symbol: "LT",
    name: "Larsen & Toubro Ltd",
    exchange: "NSE",
    ltp: 3585.20,
    change: 45.30,
    changePercent: 1.28,
    volume: 1800000,
    open: 3545.00,
    high: 3598.00,
    low: 3540.00,
    prevClose: 3539.90,
    marketCap: 4900000000000,
    sector: "Engineering",
  },
  {
    symbol: "AXISBANK",
    name: "Axis Bank Ltd",
    exchange: "NSE",
    ltp: 1095.65,
    change: -7.85,
    changePercent: -0.71,
    volume: 7400000,
    open: 1104.00,
    high: 1106.00,
    low: 1092.00,
    prevClose: 1103.50,
    marketCap: 3400000000000,
    sector: "Banking",
  },
];

const INDICES: MarketIndex[] = [
  {
    name: "NIFTY 50",
    value: 21850.75,
    change: 125.40,
    changePercent: 0.58,
  },
  {
    name: "SENSEX",
    value: 72485.30,
    change: 320.85,
    changePercent: 0.44,
  },
  {
    name: "NIFTY BANK",
    value: 47320.60,
    change: -85.20,
    changePercent: -0.18,
  },
];

export class MarketDataService {
  private stocks: Map<string, Stock>;
  private priceUpdateCallbacks: Set<(updates: Stock[]) => void>;

  constructor() {
    this.stocks = new Map();
    this.priceUpdateCallbacks = new Set();
    this.initializeStocks();
    this.startPriceUpdates();
  }

  private initializeStocks() {
    MOCK_STOCKS.forEach(stock => {
      this.stocks.set(stock.symbol, { ...stock });
    });
  }

  private startPriceUpdates() {
    // Simulate real-time price updates every 2-5 seconds
    setInterval(() => {
      const updates: Stock[] = [];
      
      this.stocks.forEach((stock, symbol) => {
        // Random price change between -0.5% to +0.5%
        const changePercent = (Math.random() - 0.5) * 1;
        const priceChange = (stock.ltp * changePercent) / 100;
        const newLtp = Math.max(stock.ltp + priceChange, 1);
        
        const updatedStock: Stock = {
          ...stock,
          ltp: parseFloat(newLtp.toFixed(2)),
          change: parseFloat((newLtp - stock.prevClose).toFixed(2)),
          changePercent: parseFloat(((newLtp - stock.prevClose) / stock.prevClose * 100).toFixed(2)),
          high: Math.max(stock.high, newLtp),
          low: Math.min(stock.low, newLtp),
        };
        
        this.stocks.set(symbol, updatedStock);
        updates.push(updatedStock);
      });

      // Notify all callbacks
      this.priceUpdateCallbacks.forEach(callback => callback(updates));
    }, 3000);
  }

  getStock(symbol: string): Stock | undefined {
    return this.stocks.get(symbol);
  }

  getAllStocks(): Stock[] {
    return Array.from(this.stocks.values());
  }

  getTopGainers(limit: number = 5): Stock[] {
    return Array.from(this.stocks.values())
      .sort((a, b) => b.changePercent - a.changePercent)
      .slice(0, limit);
  }

  getTopLosers(limit: number = 5): Stock[] {
    return Array.from(this.stocks.values())
      .sort((a, b) => a.changePercent - b.changePercent)
      .slice(0, limit);
  }

  getIndices(): MarketIndex[] {
    return INDICES;
  }

  getSearchResults(): StockSearchResult[] {
    return Array.from(this.stocks.values()).map(stock => ({
      symbol: stock.symbol,
      name: stock.name,
      exchange: stock.exchange,
    }));
  }

  generateHistoricalData(symbol: string, days: number = 90): CandleData[] {
    const stock = this.stocks.get(symbol);
    if (!stock) return [];

    const data: CandleData[] = [];
    let currentPrice = stock.prevClose;
    const now = Date.now();
    const dayInMs = 24 * 60 * 60 * 1000;

    for (let i = days; i >= 0; i--) {
      const timestamp = Math.floor((now - i * dayInMs) / 1000);
      
      // Random daily change between -3% to +3%
      const dailyChange = (Math.random() - 0.5) * 6;
      const open = currentPrice;
      const close = currentPrice * (1 + dailyChange / 100);
      const high = Math.max(open, close) * (1 + Math.random() * 0.02);
      const low = Math.min(open, close) * (1 - Math.random() * 0.02);

      data.push({
        time: timestamp,
        open: parseFloat(open.toFixed(2)),
        high: parseFloat(high.toFixed(2)),
        low: parseFloat(low.toFixed(2)),
        close: parseFloat(close.toFixed(2)),
        volume: Math.floor(Math.random() * 5000000) + 1000000,
      });

      currentPrice = close;
    }

    return data;
  }

  onPriceUpdate(callback: (updates: Stock[]) => void) {
    this.priceUpdateCallbacks.add(callback);
    return () => this.priceUpdateCallbacks.delete(callback);
  }
}

export const marketDataService = new MarketDataService();
