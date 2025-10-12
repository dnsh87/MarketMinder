import { TrendingUp, TrendingDown } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { Stock } from "@shared/schema";
import { cn } from "@/lib/utils";

interface StockCardProps {
  stock: Stock;
  onClick?: () => void;
}

export function StockCard({ stock, onClick }: StockCardProps) {
  const isPositive = stock.change >= 0;

  return (
    <Card
      className={cn(
        "p-4 cursor-pointer hover-elevate active-elevate-2 transition-all",
        onClick && "cursor-pointer"
      )}
      onClick={onClick}
      data-testid={`card-stock-${stock.symbol}`}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-sm" data-testid={`text-symbol-${stock.symbol}`}>
              {stock.symbol}
            </h3>
            <span className="text-xs text-muted-foreground">
              {stock.exchange}
            </span>
          </div>
          <p className="text-xs text-muted-foreground line-clamp-1">
            {stock.name}
          </p>
        </div>
        <div className="text-right space-y-1">
          <p className="font-mono font-semibold text-sm" data-testid={`text-price-${stock.symbol}`}>
            ₹{stock.ltp.toFixed(2)}
          </p>
          <div
            className={cn(
              "flex items-center gap-1 text-xs font-mono",
              isPositive ? "text-chart-2" : "text-destructive"
            )}
            data-testid={`text-change-${stock.symbol}`}
          >
            {isPositive ? (
              <TrendingUp className="h-3 w-3" />
            ) : (
              <TrendingDown className="h-3 w-3" />
            )}
            <span>
              {isPositive ? "+" : ""}
              {stock.changePercent.toFixed(2)}%
            </span>
          </div>
        </div>
      </div>
      <div className="mt-3 pt-3 border-t border-border/50 flex items-center justify-between text-xs">
        <div>
          <span className="text-muted-foreground">Vol: </span>
          <span className="font-mono">{(stock.volume / 1000).toFixed(1)}K</span>
        </div>
        <div className="flex gap-3">
          <div>
            <span className="text-muted-foreground">H: </span>
            <span className="font-mono">₹{stock.high.toFixed(2)}</span>
          </div>
          <div>
            <span className="text-muted-foreground">L: </span>
            <span className="font-mono">₹{stock.low.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </Card>
  );
}
