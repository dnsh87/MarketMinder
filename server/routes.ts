import type { Express, Request, Response } from "express";
import type { Session } from "express-session";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { marketDataService } from "./market-data";
import { insertWatchlistSchema, insertOrderSchema, type Portfolio } from "@shared/schema";
import { getUpstoxService } from "./upstox-service";

// Extend Express Request to include session with Upstox data
interface SessionWithUpstox extends Session {
  upstoxToken?: string;
  upstoxTokenExpiry?: number;
}

interface RequestWithSession extends Request {
  session: SessionWithUpstox;
}

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);

  // Upstox OAuth routes
  app.get("/auth/upstox", (req: Request, res: Response) => {
    try {
      const upstox = getUpstoxService();
      const authUrl = upstox.getAuthorizationUrl();
      res.json({ authUrl });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/auth/upstox/callback", async (req: RequestWithSession, res: Response) => {
    try {
      const { code } = req.query;
      
      if (!code || typeof code !== 'string') {
        return res.status(400).send('Authorization code missing');
      }

      const upstox = getUpstoxService();
      const tokenData = await upstox.getAccessToken(code);
      
      // Store token in session
      req.session.upstoxToken = tokenData.access_token;
      req.session.upstoxTokenExpiry = Date.now() + tokenData.expires_in * 1000;

      // Save session before redirecting
      req.session.save((err) => {
        if (err) {
          console.error('Session save error:', err);
          return res.redirect('/?upstox=error');
        }
        console.log('✅ Upstox token saved to session');
        res.redirect('/?upstox=connected');
      });
    } catch (error: any) {
      console.error('Upstox OAuth error:', error);
      res.redirect('/?upstox=error');
    }
  });

  app.get("/api/upstox/status", (req: RequestWithSession, res: Response) => {
    const hasToken = req.session && !!req.session.upstoxToken;
    const isValid = hasToken && 
      (!req.session.upstoxTokenExpiry || Date.now() < req.session.upstoxTokenExpiry);
    
    res.json({ 
      connected: isValid,
      expiresAt: req.session?.upstoxTokenExpiry 
    });
  });

  // WebSocket server for real-time price updates
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (ws: WebSocket) => {
    console.log('WebSocket client connected');

    // Send initial stock data
    const stocks = marketDataService.getAllStocks();
    ws.send(JSON.stringify({
      type: 'INITIAL_DATA',
      data: stocks,
    }));

    // Subscribe to price updates
    const unsubscribe = marketDataService.onPriceUpdate((updates) => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({
          type: 'PRICE_UPDATE',
          data: updates,
        }));
      }
    });

    ws.on('close', () => {
      console.log('WebSocket client disconnected');
      unsubscribe();
    });

    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
    });
  });

  // Market indices
  app.get("/api/indices", async (req, res) => {
    const indices = marketDataService.getIndices();
    res.json(indices);
  });

  // Stock data endpoints
  app.get("/api/stocks/top-gainers", async (req: RequestWithSession, res: Response) => {
    try {
      // Try to use Upstox if connected
      if (req.session && req.session.upstoxToken) {
        const upstox = getUpstoxService();
        upstox.setAccessToken(req.session.upstoxToken, req.session.upstoxTokenExpiry);
        
        if (upstox.isTokenValid()) {
          const symbols = ['RELIANCE', 'TCS', 'HDFCBANK', 'INFY', 'ICICIBANK', 'WIPRO', 
                          'BHARTIARTL', 'SBIN', 'HINDUNILVR', 'ITC', 'LT', 'AXISBANK'];
          const quotes = await upstox.getQuotes(symbols);
          const stocks = Array.from(quotes.values())
            .sort((a, b) => b.changePercent - a.changePercent)
            .slice(0, 5);
          return res.json(stocks);
        }
      }
    } catch (error) {
      console.error('Upstox error, falling back to mock data:', error);
    }
    
    // Fallback to mock data
    const gainers = marketDataService.getTopGainers(5);
    res.json(gainers);
  });

  app.get("/api/stocks/top-losers", async (req: RequestWithSession, res: Response) => {
    try {
      // Try to use Upstox if connected
      if (req.session && req.session.upstoxToken) {
        const upstox = getUpstoxService();
        upstox.setAccessToken(req.session.upstoxToken, req.session.upstoxTokenExpiry);
        
        if (upstox.isTokenValid()) {
          const symbols = ['RELIANCE', 'TCS', 'HDFCBANK', 'INFY', 'ICICIBANK', 'WIPRO', 
                          'BHARTIARTL', 'SBIN', 'HINDUNILVR', 'ITC', 'LT', 'AXISBANK'];
          const quotes = await upstox.getQuotes(symbols);
          const stocks = Array.from(quotes.values())
            .sort((a, b) => a.changePercent - b.changePercent)
            .slice(0, 5);
          return res.json(stocks);
        }
      }
    } catch (error) {
      console.error('Upstox error, falling back to mock data:', error);
    }
    
    // Fallback to mock data
    const losers = marketDataService.getTopLosers(5);
    res.json(losers);
  });

  app.get("/api/stocks/live", async (req: RequestWithSession, res: Response) => {
    try {
      // Try to use Upstox if connected
      if (req.session && req.session.upstoxToken) {
        const upstox = getUpstoxService();
        upstox.setAccessToken(req.session.upstoxToken, req.session.upstoxTokenExpiry);
        
        if (upstox.isTokenValid()) {
          const symbols = ['RELIANCE', 'TCS', 'HDFCBANK', 'INFY', 'ICICIBANK', 'WIPRO', 
                          'BHARTIARTL', 'SBIN', 'HINDUNILVR', 'ITC', 'LT', 'AXISBANK'];
          const quotes = await upstox.getQuotes(symbols);
          const stocks = Array.from(quotes.values());
          return res.json(stocks);
        }
      }
    } catch (error) {
      console.error('Upstox error, falling back to mock data:', error);
    }
    
    // Fallback to mock data
    const stocks = marketDataService.getAllStocks();
    res.json(stocks);
  });

  app.get("/api/stocks/search", async (req, res) => {
    const results = marketDataService.getSearchResults();
    res.json(results);
  });

  app.get("/api/stocks/:symbol", async (req, res) => {
    const { symbol } = req.params;
    const stock = marketDataService.getStock(symbol);
    if (!stock) {
      return res.status(404).json({ error: "Stock not found" });
    }
    res.json(stock);
  });

  app.get("/api/stocks/:symbol/history", async (req, res) => {
    const { symbol } = req.params;
    const history = marketDataService.generateHistoricalData(symbol, 90);
    res.json(history);
  });

  // Watchlist endpoints
  app.get("/api/watchlists", async (req, res) => {
    const watchlists = await storage.getWatchlists();
    res.json(watchlists);
  });

  app.post("/api/watchlists", async (req, res) => {
    try {
      const result = insertWatchlistSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: "Invalid watchlist data", details: result.error });
      }
      const watchlist = await storage.createWatchlist(result.data);
      res.status(201).json(watchlist);
    } catch (error) {
      res.status(400).json({ error: "Failed to create watchlist" });
    }
  });

  app.delete("/api/watchlists/:id", async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteWatchlist(id);
      res.status(204).send();
    } catch (error) {
      res.status(400).json({ error: "Failed to delete watchlist" });
    }
  });

  app.post("/api/watchlists/:id/stocks", async (req, res) => {
    try {
      const { id } = req.params;
      const { symbol } = req.body;
      await storage.addStockToWatchlist(id, symbol);
      res.status(200).json({ success: true });
    } catch (error) {
      res.status(400).json({ error: "Failed to add stock" });
    }
  });

  app.delete("/api/watchlists/:id/stocks/:symbol", async (req, res) => {
    try {
      const { id, symbol } = req.params;
      await storage.removeStockFromWatchlist(id, symbol);
      res.status(204).send();
    } catch (error) {
      res.status(400).json({ error: "Failed to remove stock" });
    }
  });

  // Portfolio endpoints
  app.get("/api/portfolio", async (req, res) => {
    const holdings = await storage.getHoldings();
    
    // Update holdings with current prices
    const updatedHoldings = holdings.map(holding => {
      const stock = marketDataService.getStock(holding.symbol);
      const investedValue = parseFloat(holding.investedValue);
      
      if (stock) {
        const currentValue = holding.quantity * stock.ltp;
        const pnl = currentValue - investedValue;
        const pnlPercent = (pnl / investedValue) * 100;
        
        return {
          ...holding,
          currentPrice: stock.ltp.toString(),
          currentValue: currentValue.toString(),
          pnl: pnl.toString(),
          pnlPercent: pnlPercent.toString(),
        };
      }
      return holding;
    });

    const totalInvested = updatedHoldings.reduce((sum, h) => sum + parseFloat(h.investedValue), 0);
    const currentValue = updatedHoldings.reduce((sum, h) => sum + parseFloat(h.currentValue), 0);
    const totalPnL = currentValue - totalInvested;
    const totalPnLPercent = totalInvested > 0 ? (totalPnL / totalInvested) * 100 : 0;

    // Mock day change (for MVP)
    const dayChange = totalPnL * 0.2; // Assume 20% of total P&L is today's change
    const dayChangePercent = totalInvested > 0 ? (dayChange / totalInvested) * 100 : 0;

    const portfolio: Portfolio = {
      holdings: updatedHoldings,
      totalInvested,
      currentValue,
      totalPnL,
      totalPnLPercent,
      dayChange,
      dayChangePercent,
    };

    res.json(portfolio);
  });

  // Order endpoints
  app.get("/api/orders", async (req, res) => {
    const orders = await storage.getOrders();
    res.json(orders);
  });

  app.post("/api/orders", async (req, res) => {
    try {
      const result = insertOrderSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: "Invalid order data", details: result.error });
      }
      const order = await storage.createOrder(result.data);
      res.status(201).json(order);
    } catch (error) {
      res.status(400).json({ error: "Failed to place order" });
    }
  });

  return httpServer;
}
