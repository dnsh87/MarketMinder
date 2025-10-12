import { TrendingUp, TrendingDown } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { MarketIndex } from "@shared/schema";
import { cn } from "@/lib/utils";

interface MarketIndexCardProps {
  index: MarketIndex;
}

export function MarketIndexCard({ index }: MarketIndexCardProps) {
  const isPositive = index.change >= 0;

  return (
    <Card className="p-4" data-testid={`card-index-${index.name}`}>
      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">{index.name}</p>
        <div className="flex items-end justify-between">
          <p className="text-2xl font-mono font-semibold" data-testid={`text-index-value-${index.name}`}>
            {index.value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
          </p>
          <div
            className={cn(
              "flex items-center gap-1 text-sm font-mono",
              isPositive ? "text-chart-2" : "text-destructive"
            )}
            data-testid={`text-index-change-${index.name}`}
          >
            {isPositive ? (
              <TrendingUp className="h-4 w-4" />
            ) : (
              <TrendingDown className="h-4 w-4" />
            )}
            <span>
              {isPositive ? "+" : ""}
              {index.changePercent.toFixed(2)}%
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}
