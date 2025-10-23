import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { StockCard } from "@/components/stock-card";
import { MarketIndexCard } from "@/components/market-index-card";
import { StockSearch } from "@/components/stock-search";
import { StockChart } from "@/components/stock-chart";
import { OrderForm } from "@/components/order-form";
import { UpstoxConnectionBanner } from "@/components/upstox-connection-banner";
import { Skeleton } from "@/components/ui/skeleton";
import type { Stock, MarketIndex, CandleData, StockSearchResult, InsertOrder } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

export default function Dashboard() {
  const [selectedStock, setSelectedStock] = useState<string | null>(null);
  const { toast } = useToast();

  const { data: indices, isLoading: indicesLoading } = useQuery<MarketIndex[]>({
    queryKey: ["/api/indices"],
  });

  const { data: topGainers, isLoading: gainersLoading } = useQuery<Stock[]>({
    queryKey: ["/api/stocks/top-gainers"],
  });

  const { data: topLosers, isLoading: losersLoading } = useQuery<Stock[]>({
    queryKey: ["/api/stocks/top-losers"],
  });

  const { data: allStocks } = useQuery<StockSearchResult[]>({
    queryKey: ["/api/stocks/search"],
  });

  const { data: chartData } = useQuery<CandleData[]>({
    queryKey: ["/api/stocks", selectedStock, "history"],
    enabled: !!selectedStock,
  });

  const { data: stockDetail } = useQuery<Stock>({
    queryKey: ["/api/stocks", selectedStock],
    enabled: !!selectedStock,
  });

  const handleStockSelect = (symbol: string) => {
    setSelectedStock(symbol);
  };

  const handleOrderSubmit = async (order: InsertOrder) => {
    try {
      await apiRequest("POST", "/api/orders", order);
      toast({
        title: "Order Placed",
        description: `${order.type} order for ${order.quantity} ${order.symbol} placed successfully.`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
    } catch (error) {
      toast({
        title: "Order Failed",
        description: "Failed to place order. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-semibold" data-testid="text-page-title">
            Market Overview
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Real-time NSE & BSE stock prices
          </p>
        </div>
        <StockSearch
          stocks={allStocks || []}
          onSelect={handleStockSelect}
        />
      </div>

      <UpstoxConnectionBanner />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {indicesLoading ? (
          <>
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
          </>
        ) : (
          indices?.map((index) => (
            <MarketIndexCard key={index.name} index={index} />
          ))
        )}
      </div>

      {selectedStock && chartData && stockDetail && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold">{selectedStock}</h2>
                <p className="text-sm text-muted-foreground">{stockDetail.name}</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-mono font-semibold">
                  ₹{stockDetail.ltp.toFixed(2)}
                </p>
                <p className={`text-sm font-mono ${stockDetail.change >= 0 ? "text-chart-2" : "text-destructive"}`}>
                  {stockDetail.change >= 0 ? "+" : ""}
                  {stockDetail.changePercent.toFixed(2)}%
                </p>
              </div>
            </div>
            <StockChart data={chartData} symbol={selectedStock} />
          </div>
          <div>
            <OrderForm
              symbol={selectedStock}
              currentPrice={stockDetail.ltp}
              onSubmit={handleOrderSubmit}
            />
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Top Gainers</h2>
          {gainersLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-32" />
              <Skeleton className="h-32" />
              <Skeleton className="h-32" />
            </div>
          ) : (
            <div className="space-y-3">
              {topGainers?.map((stock) => (
                <StockCard
                  key={stock.symbol}
                  stock={stock}
                  onClick={() => handleStockSelect(stock.symbol)}
                />
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Top Losers</h2>
          {losersLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-32" />
              <Skeleton className="h-32" />
              <Skeleton className="h-32" />
            </div>
          ) : (
            <div className="space-y-3">
              {topLosers?.map((stock) => (
                <StockCard
                  key={stock.symbol}
                  stock={stock}
                  onClick={() => handleStockSelect(stock.symbol)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
