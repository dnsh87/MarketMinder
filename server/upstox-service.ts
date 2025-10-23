import axios, { AxiosInstance } from 'axios';
import type { Stock, MarketIndex, CandleData } from '@shared/schema';

interface UpstoxConfig {
  apiKey: string;
  apiSecret: string;
  redirectUri: string;
}

interface UpstoxAccessToken {
  access_token: string;
  expires_in: number;
  token_type: string;
}

interface UpstoxInstrument {
  instrument_key: string;
  exchange_token: string;
  trading_symbol: string;
  name: string;
  last_price: number;
  expiry?: string;
  strike?: number;
  tick_size: number;
  lot_size: number;
  instrument_type: string;
  exchange: string;
}

interface UpstoxQuote {
  instrument_key: string;
  ltp: number;
  ohlc: {
    open: number;
    high: number;
    low: number;
    close: number;
  };
  net_change: number;
  percent_change: number;
  volume: number;
  total_buy_quantity: number;
  total_sell_quantity: number;
  lower_circuit_limit: number;
  upper_circuit_limit: number;
}

interface UpstoxMarketQuoteResponse {
  status: string;
  data: {
    [key: string]: UpstoxQuote;
  };
}

interface UpstoxHistoricalData {
  candles: [string, number, number, number, number, number, number][];
}

// Map of common NSE symbols to their instrument keys (ISIN format)
const SYMBOL_TO_ISIN: { [key: string]: string } = {
  'RELIANCE': 'INE002A01018',
  'TCS': 'INE467B01029',
  'HDFCBANK': 'INE040A01034',
  'INFY': 'INE009A01021',
  'ICICIBANK': 'INE090A01021',
  'WIPRO': 'INE075A01022',
  'BHARTIARTL': 'INE397D01024',
  'SBIN': 'INE062A01020',
  'HINDUNILVR': 'INE030A01027',
  'ITC': 'INE154A01025',
  'LT': 'INE018A01030',
  'AXISBANK': 'INE238A01034',
};

export class UpstoxService {
  private config: UpstoxConfig;
  private client: AxiosInstance;
  private accessToken: string | null = null;
  private tokenExpiry: number | null = null;
  private instrumentCache: Map<string, UpstoxInstrument> = new Map();

  constructor(config: UpstoxConfig) {
    this.config = config;
    this.client = axios.create({
      baseURL: 'https://api.upstox.com/v2',
      headers: {
        'Accept': 'application/json',
        'Api-Version': '2.0',
      },
    });
  }

  // Get authorization URL for OAuth flow
  getAuthorizationUrl(state?: string): string {
    const params = new URLSearchParams({
      response_type: 'code',
      client_id: this.config.apiKey,
      redirect_uri: this.config.redirectUri,
      ...(state && { state }),
    });
    return `https://api.upstox.com/v2/login/authorization/dialog?${params.toString()}`;
  }

  // Exchange authorization code for access token
  async getAccessToken(code: string): Promise<UpstoxAccessToken> {
    try {
      console.log('🔑 Exchanging authorization code for token...');
      console.log('Redirect URI:', this.config.redirectUri);
      
      const params = new URLSearchParams({
        code,
        client_id: this.config.apiKey,
        client_secret: this.config.apiSecret,
        redirect_uri: this.config.redirectUri,
        grant_type: 'authorization_code',
      });

      const response = await axios.post<{ data: UpstoxAccessToken }>(
        'https://api.upstox.com/v2/login/authorization/token',
        params.toString(),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Accept': 'application/json',
          },
        }
      );

      console.log('✅ Token exchange successful');
      const tokenData = response.data.data;
      this.accessToken = tokenData.access_token;
      this.tokenExpiry = Date.now() + tokenData.expires_in * 1000;
      
      return tokenData;
    } catch (error: any) {
      console.error('❌ Failed to get access token');
      console.error('Status:', error.response?.status);
      console.error('Error data:', JSON.stringify(error.response?.data, null, 2));
      console.error('Request redirect_uri:', this.config.redirectUri);
      throw new Error('Failed to authenticate with Upstox');
    }
  }

  // Set access token manually (from session)
  setAccessToken(token: string, expiresAt?: number): void {
    this.accessToken = token;
    this.tokenExpiry = expiresAt || null;
  }

  // Check if token is valid
  isTokenValid(): boolean {
    return !!this.accessToken && (!this.tokenExpiry || Date.now() < this.tokenExpiry);
  }

  // Get instrument key from symbol
  private getInstrumentKey(symbol: string, exchange: 'NSE' | 'BSE' = 'NSE'): string {
    const isin = SYMBOL_TO_ISIN[symbol];
    if (!isin) {
      throw new Error(`Unknown symbol: ${symbol}`);
    }
    return `${exchange}_EQ|${isin}`;
  }

  // Fetch market quotes for multiple symbols
  async getQuotes(symbols: string[]): Promise<Map<string, Stock>> {
    if (!this.isTokenValid()) {
      throw new Error('Access token not available or expired');
    }

    try {
      const instrumentKeys = symbols.map(s => this.getInstrumentKey(s));
      const response = await this.client.get<UpstoxMarketQuoteResponse>('/market-quote/quotes', {
        params: {
          instrument_key: instrumentKeys.join(','),
        },
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
        },
      });

      const stockMap = new Map<string, Stock>();
      
      Object.entries(response.data.data).forEach(([key, quote]) => {
        const symbol = symbols.find(s => this.getInstrumentKey(s) === key);
        if (!symbol) return;

        const stock: Stock = {
          symbol,
          name: this.getStockName(symbol),
          exchange: key.startsWith('NSE') ? 'NSE' : 'BSE',
          ltp: quote.ltp,
          change: quote.net_change,
          changePercent: quote.percent_change,
          volume: quote.volume,
          open: quote.ohlc.open,
          high: quote.ohlc.high,
          low: quote.ohlc.low,
          prevClose: quote.ohlc.close,
          marketCap: 0, // Not provided by Upstox quote API
          sector: this.getSector(symbol),
        };

        stockMap.set(symbol, stock);
      });

      return stockMap;
    } catch (error: any) {
      console.error('Failed to fetch quotes:', error.response?.data || error.message);
      throw new Error('Failed to fetch market data from Upstox');
    }
  }

  // Fetch historical candle data
  async getHistoricalData(
    symbol: string,
    interval: '1minute' | '30minute' | 'day' = 'day',
    fromDate: string,
    toDate: string
  ): Promise<CandleData[]> {
    if (!this.isTokenValid()) {
      throw new Error('Access token not available or expired');
    }

    try {
      const instrumentKey = this.getInstrumentKey(symbol);
      const response = await this.client.get<{ data: UpstoxHistoricalData }>(
        `/historical-candle/${instrumentKey}/${interval}/${toDate}/${fromDate}`,
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
          },
        }
      );

      const candles: CandleData[] = response.data.data.candles.map(candle => ({
        time: Math.floor(new Date(candle[0]).getTime() / 1000),
        open: candle[1],
        high: candle[2],
        low: candle[3],
        close: candle[4],
        volume: candle[5],
      }));

      return candles.reverse(); // Upstox returns newest first, we need oldest first
    } catch (error: any) {
      console.error('Failed to fetch historical data:', error.response?.data || error.message);
      throw new Error('Failed to fetch historical data from Upstox');
    }
  }

  // Get WebSocket authorization URL for real-time data
  async getMarketDataFeedUrl(): Promise<string> {
    if (!this.isTokenValid()) {
      throw new Error('Access token not available or expired');
    }

    try {
      const response = await this.client.get<{ data: { authorizedRedirectUri: string } }>(
        '/feed/market-data-feed/authorize',
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
          },
        }
      );

      return response.data.data.authorizedRedirectUri;
    } catch (error: any) {
      console.error('Failed to get market data feed URL:', error.response?.data || error.message);
      throw new Error('Failed to authorize market data feed');
    }
  }

  // Helper: Get stock name from symbol
  private getStockName(symbol: string): string {
    const names: { [key: string]: string } = {
      'RELIANCE': 'Reliance Industries Ltd',
      'TCS': 'Tata Consultancy Services Ltd',
      'HDFCBANK': 'HDFC Bank Ltd',
      'INFY': 'Infosys Ltd',
      'ICICIBANK': 'ICICI Bank Ltd',
      'WIPRO': 'Wipro Ltd',
      'BHARTIARTL': 'Bharti Airtel Ltd',
      'SBIN': 'State Bank of India',
      'HINDUNILVR': 'Hindustan Unilever Ltd',
      'ITC': 'ITC Ltd',
      'LT': 'Larsen & Toubro Ltd',
      'AXISBANK': 'Axis Bank Ltd',
    };
    return names[symbol] || symbol;
  }

  // Helper: Get sector from symbol
  private getSector(symbol: string): string {
    const sectors: { [key: string]: string } = {
      'RELIANCE': 'Energy',
      'TCS': 'IT',
      'HDFCBANK': 'Banking',
      'INFY': 'IT',
      'ICICIBANK': 'Banking',
      'WIPRO': 'IT',
      'BHARTIARTL': 'Telecom',
      'SBIN': 'Banking',
      'HINDUNILVR': 'FMCG',
      'ITC': 'FMCG',
      'LT': 'Engineering',
      'AXISBANK': 'Banking',
    };
    return sectors[symbol] || 'Others';
  }
}

// Export singleton instance
let upstoxService: UpstoxService | null = null;

export function getUpstoxService(): UpstoxService {
  if (!upstoxService) {
    const apiKey = process.env.UPSTOX_API_KEY;
    const apiSecret = process.env.UPSTOX_API_SECRET;
    
    // Use Replit dev domain for OAuth redirect in production
    const replitDomain = process.env.REPLIT_DEV_DOMAIN;
    const redirectUri = process.env.UPSTOX_REDIRECT_URI || 
      (replitDomain ? `https://${replitDomain}/auth/upstox/callback` : 'http://localhost:5000/auth/upstox/callback');

    if (!apiKey || !apiSecret) {
      throw new Error('Upstox API credentials not configured');
    }

    upstoxService = new UpstoxService({
      apiKey,
      apiSecret,
      redirectUri,
    });
  }

  return upstoxService;
}
