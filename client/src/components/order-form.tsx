import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { insertOrderSchema, type InsertOrder } from "@shared/schema";
import { cn } from "@/lib/utils";

interface OrderFormProps {
  symbol: string;
  currentPrice: number;
  onSubmit: (order: InsertOrder) => void;
}

export function OrderForm({ symbol, currentPrice, onSubmit }: OrderFormProps) {
  const form = useForm<InsertOrder>({
    resolver: zodResolver(insertOrderSchema),
    defaultValues: {
      symbol,
      type: "BUY",
      orderType: "MARKET",
      quantity: 0,
      price: undefined,
      triggerPrice: undefined,
    },
  });

  const orderType = form.watch("orderType");
  const quantity = form.watch("quantity");
  const price = form.watch("price");
  const type = form.watch("type");

  const handleFormSubmit = (data: InsertOrder) => {
    onSubmit({ ...data, symbol });
    form.reset({
      symbol,
      type: data.type,
      orderType: "MARKET",
      quantity: 0,
      price: undefined,
      triggerPrice: undefined,
    });
  };

  const total = orderType === "MARKET"
    ? (quantity || 0) * currentPrice
    : (quantity || 0) * (price || currentPrice);

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Place Order</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <Tabs value={field.value} onValueChange={field.onChange}>
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="BUY" className="data-[state=active]:text-chart-2" data-testid="tab-buy">
                        Buy
                      </TabsTrigger>
                      <TabsTrigger value="SELL" className="data-[state=active]:text-destructive" data-testid="tab-sell">
                        Sell
                      </TabsTrigger>
                    </TabsList>
                  </Tabs>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="orderType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Order Type</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger data-testid="select-order-type">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="MARKET">Market</SelectItem>
                      <SelectItem value="LIMIT">Limit</SelectItem>
                      <SelectItem value="SL">Stop Loss</SelectItem>
                      <SelectItem value="SL-M">SL-Market</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="quantity"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Quantity</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder="0"
                      {...field}
                      onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                      data-testid="input-quantity"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {(orderType === "LIMIT" || orderType === "SL") && (
              <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Price</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        placeholder={currentPrice.toFixed(2)}
                        {...field}
                        value={field.value || ""}
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                        data-testid="input-price"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {(orderType === "SL" || orderType === "SL-M") && (
              <FormField
                control={form.control}
                name="triggerPrice"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Trigger Price</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        placeholder={currentPrice.toFixed(2)}
                        {...field}
                        value={field.value || ""}
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                        data-testid="input-trigger-price"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <div className="pt-2 border-t border-border">
              <div className="flex justify-between text-sm mb-3">
                <span className="text-muted-foreground">Total</span>
                <span className="font-mono font-semibold">₹{total.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</span>
              </div>
              <Button
                type="submit"
                className={cn(
                  "w-full",
                  type === "BUY" ? "bg-chart-2 hover:bg-chart-2/90" : "bg-destructive hover:bg-destructive/90"
                )}
                data-testid="button-submit-order"
              >
                {type} {symbol}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
