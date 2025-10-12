import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { OrderForm } from "@/components/order-form";
import { StockSearch } from "@/components/stock-search";
import type { Order, StockSearchResult } from "@shared/schema";
import { cn } from "@/lib/utils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

function OrderFormWrapper({ onSuccess }: { onSuccess: () => void }) {
  const [selectedStock, setSelectedStock] = useState<StockSearchResult | null>(null);
  const { toast } = useToast();

  const { data: allStocks } = useQuery<StockSearchResult[]>({
    queryKey: ["/api/stocks/search"],
  });

  const handleStockSelect = (symbol: string) => {
    const stock = allStocks?.find(s => s.symbol === symbol);
    if (stock) {
      setSelectedStock(stock);
    }
  };

  const handleOrderSubmit = async (order: any) => {
    try {
      await apiRequest("POST", "/api/orders", order);
      toast({
        title: "Order Placed",
        description: `${order.type} order for ${order.symbol} placed successfully.`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      setSelectedStock(null);
      onSuccess();
    } catch (error) {
      toast({
        title: "Order Failed",
        description: "Failed to place order. Please try again.",
        variant: "destructive",
      });
    }
  };

  if (!selectedStock) {
    return (
      <div className="py-4">
        <StockSearch 
          stocks={allStocks || []} 
          onSelect={handleStockSelect} 
        />
      </div>
    );
  }

  return (
    <OrderForm
      symbol={selectedStock.symbol}
      currentPrice={selectedStock.ltp}
      onSubmit={handleOrderSubmit}
    />
  );
}

export default function Orders() {
  const [orderDialogOpen, setOrderDialogOpen] = useState(false);
  
  const { data: orders, isLoading } = useQuery<Order[]>({
    queryKey: ["/api/orders"],
  });

  const getStatusColor = (status: Order["status"]) => {
    switch (status) {
      case "EXECUTED":
        return "bg-chart-2/20 text-chart-2 border-chart-2/50";
      case "PENDING":
        return "bg-chart-4/20 text-chart-4 border-chart-4/50";
      case "CANCELLED":
        return "bg-muted/50 text-muted-foreground border-muted-foreground/50";
      case "REJECTED":
        return "bg-destructive/20 text-destructive border-destructive/50";
      default:
        return "";
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold" data-testid="text-page-title">
            Orders
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            View and manage your trading orders
          </p>
        </div>
        
        <Dialog open={orderDialogOpen} onOpenChange={setOrderDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-place-order">
              <Plus className="h-4 w-4 mr-2" />
              Place Order
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Place Order</DialogTitle>
            </DialogHeader>
            <OrderFormWrapper onSuccess={() => setOrderDialogOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Order Book</CardTitle>
        </CardHeader>
        <CardContent>
          {!orders || orders.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              No orders placed yet
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border text-sm text-muted-foreground">
                    <th className="text-left py-3 px-2">Time</th>
                    <th className="text-left py-3 px-2">Stock</th>
                    <th className="text-left py-3 px-2">Type</th>
                    <th className="text-left py-3 px-2">Order Type</th>
                    <th className="text-right py-3 px-2">Qty</th>
                    <th className="text-right py-3 px-2">Price</th>
                    <th className="text-left py-3 px-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr
                      key={order.id}
                      className="border-b border-border/50 hover-elevate"
                      data-testid={`row-order-${order.id}`}
                    >
                      <td className="py-3 px-2 text-sm text-muted-foreground">
                        {new Date(order.timestamp).toLocaleTimeString('en-IN', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="py-3 px-2">
                        <span className="font-semibold">{order.symbol}</span>
                      </td>
                      <td className="py-3 px-2">
                        <Badge
                          variant="outline"
                          className={cn(
                            order.type === "BUY"
                              ? "bg-chart-2/20 text-chart-2 border-chart-2/50"
                              : "bg-destructive/20 text-destructive border-destructive/50"
                          )}
                        >
                          {order.type}
                        </Badge>
                      </td>
                      <td className="py-3 px-2 text-sm">{order.orderType}</td>
                      <td className="text-right py-3 px-2 font-mono">
                        {order.quantity}
                      </td>
                      <td className="text-right py-3 px-2 font-mono">
                        {order.orderType === "MARKET" || order.orderType === "SL-M"
                          ? "Market"
                          : `₹${order.price?.toFixed(2)}`}
                      </td>
                      <td className="py-3 px-2">
                        <Badge
                          variant="outline"
                          className={getStatusColor(order.status)}
                          data-testid={`badge-status-${order.id}`}
                        >
                          {order.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
