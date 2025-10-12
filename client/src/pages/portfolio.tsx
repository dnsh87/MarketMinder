import { useQuery } from "@tanstack/react-query";
import { TrendingUp, TrendingDown } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { Portfolio, Holding } from "@shared/schema";
import { cn } from "@/lib/utils";

export default function PortfolioPage() {
  const { data: portfolio, isLoading } = useQuery<Portfolio>({
    queryKey: ["/api/portfolio"],
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  if (!portfolio) {
    return (
      <Card className="py-12">
        <div className="text-center space-y-2">
          <p className="text-muted-foreground">No portfolio data available</p>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold" data-testid="text-page-title">
          Portfolio
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Track your holdings and performance
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Current Value
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-mono font-semibold" data-testid="text-current-value">
              ₹{portfolio.currentValue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Invested
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-mono font-semibold" data-testid="text-invested-value">
              ₹{portfolio.totalInvested.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total P&L
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <p
                className={cn(
                  "text-2xl font-mono font-semibold",
                  portfolio.totalPnL >= 0 ? "text-chart-2" : "text-destructive"
                )}
                data-testid="text-total-pnl"
              >
                {portfolio.totalPnL >= 0 ? "+" : ""}₹{Math.abs(portfolio.totalPnL).toLocaleString('en-IN', { maximumFractionDigits: 2 })}
              </p>
              <span
                className={cn(
                  "text-sm font-mono",
                  portfolio.totalPnL >= 0 ? "text-chart-2" : "text-destructive"
                )}
              >
                ({portfolio.totalPnLPercent >= 0 ? "+" : ""}{portfolio.totalPnLPercent.toFixed(2)}%)
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Day's Change
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <p
                className={cn(
                  "text-2xl font-mono font-semibold",
                  portfolio.dayChange >= 0 ? "text-chart-2" : "text-destructive"
                )}
                data-testid="text-day-change"
              >
                {portfolio.dayChange >= 0 ? "+" : ""}₹{Math.abs(portfolio.dayChange).toLocaleString('en-IN', { maximumFractionDigits: 2 })}
              </p>
              <span
                className={cn(
                  "text-sm font-mono",
                  portfolio.dayChange >= 0 ? "text-chart-2" : "text-destructive"
                )}
              >
                ({portfolio.dayChangePercent >= 0 ? "+" : ""}{portfolio.dayChangePercent.toFixed(2)}%)
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Holdings</CardTitle>
        </CardHeader>
        <CardContent>
          {portfolio.holdings.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              No holdings yet
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border text-sm text-muted-foreground">
                    <th className="text-left py-3 px-2">Stock</th>
                    <th className="text-right py-3 px-2">Qty</th>
                    <th className="text-right py-3 px-2">Avg. Price</th>
                    <th className="text-right py-3 px-2">LTP</th>
                    <th className="text-right py-3 px-2">Current Value</th>
                    <th className="text-right py-3 px-2">P&L</th>
                  </tr>
                </thead>
                <tbody>
                  {portfolio.holdings.map((holding: Holding) => {
                    const avgPrice = parseFloat(holding.avgPrice);
                    const currentPrice = parseFloat(holding.currentPrice);
                    const currentValue = parseFloat(holding.currentValue);
                    const pnl = parseFloat(holding.pnl);
                    const pnlPercent = parseFloat(holding.pnlPercent);
                    
                    return (
                      <tr
                        key={holding.id}
                        className="border-b border-border/50 hover-elevate"
                        data-testid={`row-holding-${holding.symbol}`}
                      >
                        <td className="py-3 px-2">
                          <span className="font-semibold">{holding.symbol}</span>
                        </td>
                        <td className="text-right py-3 px-2 font-mono">
                          {holding.quantity}
                        </td>
                        <td className="text-right py-3 px-2 font-mono">
                          ₹{avgPrice.toFixed(2)}
                        </td>
                        <td className="text-right py-3 px-2 font-mono">
                          ₹{currentPrice.toFixed(2)}
                        </td>
                        <td className="text-right py-3 px-2 font-mono">
                          ₹{currentValue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                        </td>
                        <td className="text-right py-3 px-2">
                          <div className="flex items-center justify-end gap-1">
                            <span
                              className={cn(
                                "font-mono",
                                pnl >= 0 ? "text-chart-2" : "text-destructive"
                              )}
                            >
                              {pnl >= 0 ? "+" : ""}₹{Math.abs(pnl).toFixed(2)}
                            </span>
                            <span
                              className={cn(
                                "text-sm font-mono",
                                pnl >= 0 ? "text-chart-2" : "text-destructive"
                              )}
                            >
                              ({pnlPercent >= 0 ? "+" : ""}{pnlPercent.toFixed(2)}%)
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
