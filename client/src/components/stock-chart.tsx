import { useEffect, useRef, useState } from "react";
import { createChart, ColorType, IChartApi, ISeriesApi, CandlestickData, LineData } from "lightweight-charts";
import type { CandleData } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface StockChartProps {
  data: CandleData[];
  symbol: string;
}

type Timeframe = "1D" | "1W" | "1M" | "3M" | "1Y" | "ALL";
type Indicator = "MA20" | "MA50" | "RSI" | "MACD" | "NONE";

export function StockChart({ data, symbol }: StockChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candleSeriesRef = useRef<ISeriesApi<"Candlestick"> | null>(null);
  const [timeframe, setTimeframe] = useState<Timeframe>("1D");
  const [indicator, setIndicator] = useState<Indicator>("NONE");

  useEffect(() => {
    if (!chartContainerRef.current || !data || data.length === 0) return;

    try {
      const chart = createChart(chartContainerRef.current, {
        layout: {
          background: { type: ColorType.Solid, color: "transparent" },
          textColor: "#9ca3af",
        },
        grid: {
          vertLines: { color: "#1f2937" },
          horzLines: { color: "#1f2937" },
        },
        width: chartContainerRef.current.clientWidth,
        height: 500,
        timeScale: {
          timeVisible: true,
          secondsVisible: false,
        },
        rightPriceScale: {
          borderVisible: false,
        },
        crosshair: {
          vertLine: {
            color: "#4b5563",
            width: 1,
            style: 1,
          },
          horzLine: {
            color: "#4b5563",
            width: 1,
            style: 1,
          },
        },
      });

      const candleSeries = chart.addCandlestickSeries({
        upColor: "#10b981",
        downColor: "#ef4444",
        borderUpColor: "#10b981",
        borderDownColor: "#ef4444",
        wickUpColor: "#10b981",
        wickDownColor: "#ef4444",
      });

      const chartData: CandlestickData[] = data.map((d) => ({
        time: d.time as any,
        open: d.open,
        high: d.high,
        low: d.low,
        close: d.close,
      }));

      candleSeries.setData(chartData);
      chart.timeScale().fitContent();

      chartRef.current = chart;
      candleSeriesRef.current = candleSeries;

      const handleResize = () => {
        if (chartContainerRef.current) {
          chart.applyOptions({
            width: chartContainerRef.current.clientWidth,
          });
        }
      };

      window.addEventListener("resize", handleResize);

      return () => {
        window.removeEventListener("resize", handleResize);
        chart.remove();
      };
    } catch (error) {
      console.error("Chart rendering error:", error);
    }
  }, [data]);

  useEffect(() => {
    if (!chartRef.current || !candleSeriesRef.current) return;

    // Simulate indicator overlay (simplified for MVP)
    if (indicator === "MA20" || indicator === "MA50") {
      const lineSeries = chartRef.current.addLineSeries({
        color: indicator === "MA20" ? "#3b82f6" : "#f59e0b",
        lineWidth: 2,
      });

      const period = indicator === "MA20" ? 20 : 50;
      const maData: LineData[] = data.map((d, i) => {
        if (i < period - 1) return null;
        const slice = data.slice(Math.max(0, i - period + 1), i + 1);
        const avg = slice.reduce((sum, candle) => sum + candle.close, 0) / slice.length;
        return { time: d.time as any, value: avg };
      }).filter((d): d is LineData => d !== null);

      lineSeries.setData(maData);
    }
  }, [indicator, data]);

  const timeframes: Timeframe[] = ["1D", "1W", "1M", "3M", "1Y", "ALL"];
  const indicators: { value: Indicator; label: string }[] = [
    { value: "NONE", label: "None" },
    { value: "MA20", label: "MA 20" },
    { value: "MA50", label: "MA 50" },
    { value: "RSI", label: "RSI" },
    { value: "MACD", label: "MACD" },
  ];

  if (!data || data.length === 0) {
    return (
      <div className="w-full h-[500px] rounded-md border border-border bg-card flex items-center justify-center">
        <p className="text-muted-foreground">No chart data available</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">Timeframe:</span>
          <div className="flex gap-1">
            {timeframes.map((tf) => (
              <Button
                key={tf}
                variant={timeframe === tf ? "default" : "outline"}
                size="sm"
                onClick={() => setTimeframe(tf)}
                data-testid={`button-timeframe-${tf}`}
                className="h-8 px-3"
              >
                {tf}
              </Button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">Indicators:</span>
          <div className="flex gap-1">
            {indicators.map((ind) => (
              <Button
                key={ind.value}
                variant={indicator === ind.value ? "default" : "outline"}
                size="sm"
                onClick={() => setIndicator(ind.value)}
                data-testid={`button-indicator-${ind.value}`}
                className="h-8 px-3"
              >
                {ind.label}
              </Button>
            ))}
          </div>
        </div>
      </div>
      <div
        ref={chartContainerRef}
        className="w-full rounded-md border border-border bg-card"
        data-testid="chart-candlestick"
      />
    </div>
  );
}
