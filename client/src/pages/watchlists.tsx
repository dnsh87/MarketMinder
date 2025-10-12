import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { StockSearch } from "@/components/stock-search";
import { Badge } from "@/components/ui/badge";
import { insertWatchlistSchema, type Watchlist, type Stock, type StockSearchResult, type InsertWatchlist } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { cn } from "@/lib/utils";

export default function Watchlists() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const { toast } = useToast();

  const form = useForm<InsertWatchlist>({
    resolver: zodResolver(insertWatchlistSchema),
    defaultValues: {
      name: "",
      stocks: [],
    },
  });

  const { data: watchlists, isLoading } = useQuery<Watchlist[]>({
    queryKey: ["/api/watchlists"],
  });

  const { data: stocksData } = useQuery<Stock[]>({
    queryKey: ["/api/stocks/live"],
  });

  const { data: allStocks } = useQuery<StockSearchResult[]>({
    queryKey: ["/api/stocks/search"],
  });

  const handleCreateWatchlist = async (data: InsertWatchlist) => {
    try {
      await apiRequest("POST", "/api/watchlists", data);
      toast({
        title: "Watchlist Created",
        description: `Watchlist "${data.name}" created successfully.`,
      });
      form.reset();
      setDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ["/api/watchlists"] });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create watchlist.",
        variant: "destructive",
      });
    }
  };

  const handleAddStock = async (watchlistId: string, symbol: string) => {
    try {
      await apiRequest("POST", `/api/watchlists/${watchlistId}/stocks`, { symbol });
      toast({
        title: "Stock Added",
        description: `${symbol} added to watchlist.`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/watchlists"] });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add stock.",
        variant: "destructive",
      });
    }
  };

  const handleRemoveStock = async (watchlistId: string, symbol: string) => {
    try {
      await apiRequest("DELETE", `/api/watchlists/${watchlistId}/stocks/${symbol}`, {});
      toast({
        title: "Stock Removed",
        description: `${symbol} removed from watchlist.`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/watchlists"] });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to remove stock.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteWatchlist = async (watchlistId: string) => {
    try {
      await apiRequest("DELETE", `/api/watchlists/${watchlistId}`, {});
      toast({
        title: "Watchlist Deleted",
        description: "Watchlist deleted successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/watchlists"] });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete watchlist.",
        variant: "destructive",
      });
    }
  };

  const getStockData = (symbol: string) => {
    return stocksData?.find((s) => s.symbol === symbol);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold" data-testid="text-page-title">
            Watchlists
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Track your favorite stocks
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-create-watchlist">
              <Plus className="h-4 w-4 mr-2" />
              Create Watchlist
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Watchlist</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleCreateWatchlist)} className="space-y-4 pt-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Watchlist Name</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g., Tech Stocks"
                          {...field}
                          data-testid="input-watchlist-name"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full" data-testid="button-submit-watchlist">
                  Create
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="h-64 animate-pulse" />
          ))}
        </div>
      ) : watchlists && watchlists.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {watchlists.map((watchlist) => (
            <Card key={watchlist.id} data-testid={`card-watchlist-${watchlist.id}`}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{watchlist.name}</CardTitle>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDeleteWatchlist(watchlist.id)}
                    data-testid={`button-delete-watchlist-${watchlist.id}`}
                    className="h-8 w-8"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <StockSearch
                  stocks={allStocks || []}
                  onSelect={(symbol) => handleAddStock(watchlist.id, symbol)}
                />
                <div className="space-y-2">
                  {watchlist.stocks.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-8">
                      No stocks added yet
                    </p>
                  ) : (
                    watchlist.stocks.map((symbol) => {
                      const stock = getStockData(symbol);
                      return (
                        <div
                          key={symbol}
                          className="flex items-center justify-between p-3 rounded-lg border border-border hover-elevate"
                          data-testid={`item-watchlist-stock-${symbol}`}
                        >
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-sm">{symbol}</span>
                              {stock && (
                                <Badge
                                  variant="outline"
                                  className={cn(
                                    "text-xs font-mono",
                                    stock.change >= 0 ? "text-chart-2 border-chart-2/50" : "text-destructive border-destructive/50"
                                  )}
                                >
                                  {stock.change >= 0 ? "+" : ""}
                                  {stock.changePercent.toFixed(2)}%
                                </Badge>
                              )}
                            </div>
                            {stock && (
                              <p className="text-sm font-mono text-muted-foreground mt-1">
                                ₹{stock.ltp.toFixed(2)}
                              </p>
                            )}
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleRemoveStock(watchlist.id, symbol)}
                            data-testid={`button-remove-stock-${symbol}`}
                            className="h-8 w-8"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      );
                    })
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="py-12">
          <div className="text-center space-y-2">
            <p className="text-muted-foreground">No watchlists yet</p>
            <p className="text-sm text-muted-foreground">
              Create a watchlist to track your favorite stocks
            </p>
          </div>
        </Card>
      )}
    </div>
  );
}
