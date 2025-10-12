import { useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { StockSearchResult } from "@shared/schema";

interface StockSearchProps {
  stocks: StockSearchResult[];
  onSelect: (symbol: string) => void;
}

export function StockSearch({ stocks, onSelect }: StockSearchProps) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");

  const filteredStocks = stocks.filter(
    (stock) =>
      stock.symbol.toLowerCase().includes(value.toLowerCase()) ||
      stock.name.toLowerCase().includes(value.toLowerCase())
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search stocks (e.g., RELIANCE, TCS)..."
            className="pl-10"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            data-testid="input-stock-search"
          />
        </div>
      </PopoverTrigger>
      <PopoverContent className="w-[400px] p-0" align="start">
        <Command>
          <CommandList>
            {filteredStocks.length === 0 ? (
              <CommandEmpty>No stocks found.</CommandEmpty>
            ) : (
              <CommandGroup>
                {filteredStocks.slice(0, 8).map((stock) => (
                  <CommandItem
                    key={stock.symbol}
                    value={stock.symbol}
                    onSelect={() => {
                      onSelect(stock.symbol);
                      setValue("");
                      setOpen(false);
                    }}
                    data-testid={`item-stock-${stock.symbol}`}
                  >
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm">
                          {stock.symbol}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {stock.exchange}
                        </span>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {stock.name}
                      </span>
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
