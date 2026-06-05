import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router";
import { trpc } from "@/providers/trpc";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import {
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  BarChart3,
} from "lucide-react";

function TradingChart({ symbol, data }: { symbol: string; data: Array<{ timestamp: Date; open: string; high: string; low: string; close: string }> }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<any>(null);
  const seriesRef = useRef<any>(null);

  useEffect(() => {
    let mounted = true;
    async function initChart() {
      if (!containerRef.current || !mounted) return;
      const { createChart, CandlestickSeries } = await import("lightweight-charts");
      if (!mounted || !containerRef.current) return;
      const chart = createChart(containerRef.current, {
        layout: { background: { color: "transparent" }, textColor: "#D4AF37" },
        grid: { vertLines: { color: "#D4AF3715" }, horzLines: { color: "#D4AF3715" } },
        crosshair: { mode: 1 },
        rightPriceScale: { borderColor: "#D4AF3720" },
        timeScale: { borderColor: "#D4AF3720", timeVisible: true },
        autoSize: true,
      });
      const candleSeries = chart.addSeries(CandlestickSeries, {
        upColor: "#22c55e", downColor: "#ef4444",
        borderUpColor: "#22c55e", borderDownColor: "#ef4444",
        wickUpColor: "#22c55e", wickDownColor: "#ef4444",
      });
      chartRef.current = chart;
      seriesRef.current = candleSeries;
    }
    initChart();
    return () => { mounted = false; if (chartRef.current) { chartRef.current.remove(); chartRef.current = null; } };
  }, []);

  useEffect(() => {
    if (!seriesRef.current || !data.length) return;
    const chartData = data.map((d) => ({
      time: (new Date(d.timestamp).getTime() / 1000) as any,
      open: parseFloat(d.open), high: parseFloat(d.high),
      low: parseFloat(d.low), close: parseFloat(d.close),
    }));
    seriesRef.current.setData(chartData);
    if (chartRef.current) chartRef.current.timeScale().fitContent();
  }, [data]);

  return <div ref={containerRef} className="w-full h-[400px] md:h-[500px] rounded-lg" />;
}

function OrderBook({ currentPrice }: { currentPrice: number }) {
  const asks = Array.from({ length: 8 }, (_, i) => {
    const offset = (i + 1) * 0.00005;
    const price = currentPrice + offset;
    const size = (Math.random() * 5 + 0.1).toFixed(2);
    return { price: price.toFixed(5), size, total: (parseFloat(size) * price).toFixed(2) };
  }).reverse();
  const bids = Array.from({ length: 8 }, (_, i) => {
    const offset = (i + 1) * 0.00005;
    const price = currentPrice - offset;
    const size = (Math.random() * 5 + 0.1).toFixed(2);
    return { price: price.toFixed(5), size, total: (parseFloat(size) * price).toFixed(2) };
  });

  return (
    <div className="space-y-1 text-xs">
      <div className="grid grid-cols-3 gap-2 px-2 text-[#D4AF37]/40 font-medium"><span>Price</span><span className="text-right">Size</span><span className="text-right">Total</span></div>
      {asks.map((a, i) => <div key={i} className="grid grid-cols-3 gap-2 px-2 py-0.5 hover:bg-red-400/5"><span className="text-red-400 font-mono">{a.price}</span><span className="text-right font-mono text-[#D4AF37]/60">{a.size}</span><span className="text-right font-mono text-[#D4AF37]/30">{a.total}</span></div>)}
      <div className="py-2 text-center font-bold text-lg text-[#D4AF37]">{currentPrice.toFixed(5)}</div>
      {bids.map((b, i) => <div key={i} className="grid grid-cols-3 gap-2 px-2 py-0.5 hover:bg-green-400/5"><span className="text-green-400 font-mono">{b.price}</span><span className="text-right font-mono text-[#D4AF37]/60">{b.size}</span><span className="text-right font-mono text-[#D4AF37]/30">{b.total}</span></div>)}
    </div>
  );
}

export default function Trade() {
  const { symbol } = useParams<{ symbol: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const formattedSymbol = symbol ? (symbol.length === 6 ? `${symbol.slice(0, 3)}/${symbol.slice(3)}` : symbol) : "EUR/USD";
  const { data: pair } = trpc.markets.getBySymbol.useQuery({ symbol: formattedSymbol }, { enabled: !!formattedSymbol });
  const { data: chartData } = trpc.markets.chartData.useQuery({ symbol: formattedSymbol, timeframe: "1h" }, { enabled: !!formattedSymbol });
  const utils = trpc.useUtils();
  const createOrder = trpc.orders.create.useMutation({
    onSuccess: () => { toast({ title: "Order created" }); utils.orders.active.invalidate(); utils.wallet.list.invalidate(); },
    onError: (err) => toast({ title: "Order failed", description: err.message, variant: "destructive" }),
  });

  const [side, setSide] = useState<"buy" | "sell">("buy");
  const [orderType, setOrderType] = useState<"market" | "limit" | "stop">("market");
  const [quantity, setQuantity] = useState("0.01");
  const [price, setPrice] = useState("");
  const [stopLoss, setStopLoss] = useState("");
  const [takeProfit, setTakeProfit] = useState("");
  const [leverage, setLeverage] = useState([1]);
  const currentPrice = pair?.price?.bid ?? 1.0845;
  const margin = ((parseFloat(quantity || "0") * currentPrice) / leverage[0]).toFixed(2);

  const handleSubmit = () => {
    if (!isAuthenticated) { toast({ title: "Please login to trade" }); return; }
    createOrder.mutate({ symbol: formattedSymbol, type: orderType, side, quantity, ...(orderType !== "market" && price ? { price } : {}), ...(stopLoss ? { stopLoss } : {}), ...(takeProfit ? { takeProfit } : {}), leverage: leverage[0] });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate("/markets")} className="p-2 rounded-lg border border-[#D4AF37]/20 text-[#D4AF37] hover:bg-[#D4AF37]/10 transition-colors"><ArrowLeft className="h-5 w-5" /></button>
        <div>
          <h1 className="text-2xl font-bold text-[#D4AF37]">{formattedSymbol}</h1>
          <div className="flex items-center gap-2 text-sm"><span className="px-2 py-0.5 rounded text-xs border border-[#D4AF37]/20 text-[#D4AF37]/60">{pair?.type ?? "forex"}</span><span className={`font-medium ${(pair?.price?.change24h ?? 0) >= 0 ? "text-green-400" : "text-red-400"}`}>{(pair?.price?.change24h ?? 0) >= 0 ? "+" : ""}{pair?.price?.change24h?.toFixed(2)}%</span></div>
        </div>
        <div className="ml-auto text-right"><div className="text-2xl font-bold font-mono text-[#D4AF37]">{currentPrice.toFixed(5)}</div><div className="flex items-center gap-2 text-sm"><span className="text-green-400">Bid: {pair?.price?.bid?.toFixed(5) ?? currentPrice.toFixed(5)}</span><span className="text-red-400">Ask: {pair?.price?.ask?.toFixed(5) ?? (currentPrice + 0.0001).toFixed(5)}</span></div></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <div className="lg:col-span-3 space-y-4">
          <div className="rounded-xl border border-[#D4AF37]/10 p-4 bg-gradient-to-br from-[#1a1a2e]/50 to-[#16213e]/50">
            <div className="flex items-center gap-2 mb-4"><BarChart3 className="h-4 w-4 text-[#D4AF37]/60" /><span className="text-sm font-medium text-[#D4AF37]">Price Chart</span><div className="ml-auto flex gap-1">{["1m", "5m", "15m", "1h", "4h", "1d"].map((tf) => <button key={tf} className="px-2 py-1 text-xs rounded hover:bg-[#D4AF37]/10 text-[#D4AF37]/60">{tf}</button>)}</div></div>
            <TradingChart symbol={formattedSymbol} data={chartData ?? []} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-[#D4AF37]/10 p-4 bg-gradient-to-br from-[#1a1a2e]/50 to-[#16213e]/50"><h3 className="text-sm font-medium text-[#D4AF37] mb-3">Order Book</h3><OrderBook currentPrice={currentPrice} /></div>
            <div className="rounded-xl border border-[#D4AF37]/10 p-4 bg-gradient-to-br from-[#1a1a2e]/50 to-[#16213e]/50"><h3 className="text-sm font-medium text-[#D4AF37] mb-3">Recent Trades</h3>
              <div className="space-y-1 text-xs max-h-[300px] overflow-y-auto">
                <div className="grid grid-cols-3 gap-2 px-2 text-[#D4AF37]/40 font-medium"><span>Price</span><span className="text-right">Size</span><span className="text-right">Time</span></div>
                {Array.from({ length: 20 }).map((_, i) => (
                  <div key={i} className="grid grid-cols-3 gap-2 px-2 py-0.5"><span className={Math.random() > 0.5 ? "text-green-400" : "text-red-400"}>{(1.08 + Math.random() * 0.002).toFixed(5)}</span><span className="text-right text-[#D4AF37]/60">{(Math.random() * 2 + 0.01).toFixed(2)}</span><span className="text-right text-[#D4AF37]/30">{new Date(Date.now() - i * 5000).toLocaleTimeString()}</span></div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-xl border border-[#D4AF37]/10 p-4 space-y-4 bg-gradient-to-br from-[#1a1a2e]/50 to-[#16213e]/50">
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => setSide("buy")} className={`py-2 rounded-lg text-sm font-medium transition-all ${side === "buy" ? "bg-green-500 text-white shadow-lg shadow-green-500/20" : "border border-[#D4AF37]/20 text-[#D4AF37]/60 hover:bg-green-500/10"}`}><TrendingUp className="h-4 w-4 inline mr-1" />Buy</button>
              <button onClick={() => setSide("sell")} className={`py-2 rounded-lg text-sm font-medium transition-all ${side === "sell" ? "bg-red-500 text-white shadow-lg shadow-red-500/20" : "border border-[#D4AF37]/20 text-[#D4AF37]/60 hover:bg-red-500/10"}`}><TrendingDown className="h-4 w-4 inline mr-1" />Sell</button>
            </div>
            <div className="grid grid-cols-3 gap-1">{(["market", "limit", "stop"] as const).map((t) => <button key={t} onClick={() => setOrderType(t)} className={`py-1.5 rounded text-xs font-medium capitalize transition-all ${orderType === t ? "bg-gradient-to-r from-[#D4AF37] to-[#C9A84C] text-[#1a1a2e] font-bold" : "border border-[#D4AF37]/20 text-[#D4AF37]/60 hover:bg-[#D4AF37]/10"}`}>{t}</button>)}</div>
            <div className="space-y-1.5"><label className="text-xs text-[#D4AF37]/60">Lot Size</label><div className="relative"><input type="number" step="0.01" min="0.01" value={quantity} onChange={(e) => setQuantity(e.target.value)} className="w-full px-3 py-2 pr-12 rounded-lg bg-[#D4AF37]/5 border border-[#D4AF37]/20 text-white focus:outline-none focus:border-[#D4AF37]/40" /><span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#D4AF37]/40">Lots</span></div></div>
            {orderType !== "market" && <div className="space-y-1.5"><label className="text-xs text-[#D4AF37]/60">{orderType === "limit" ? "Limit Price" : "Stop Price"}</label><input type="number" step="0.00001" value={price} onChange={(e) => setPrice(e.target.value)} placeholder={currentPrice.toFixed(5)} className="w-full px-3 py-2 rounded-lg bg-[#D4AF37]/5 border border-[#D4AF37]/20 text-white focus:outline-none focus:border-[#D4AF37]/40" /></div>}
            <div className="space-y-1.5"><div className="flex justify-between"><label className="text-xs text-[#D4AF37]/60">Leverage</label><span className="text-xs font-medium text-[#D4AF37]">{leverage[0]}x</span></div><input type="range" value={leverage[0]} onChange={(e) => setLeverage([parseInt(e.target.value)])} min={1} max={500} step={1} className="w-full accent-[#D4AF37]" /></div>
            <div className="space-y-1.5"><label className="text-xs text-[#D4AF37]/60">Stop Loss</label><input type="number" step="0.00001" value={stopLoss} onChange={(e) => setStopLoss(e.target.value)} placeholder="Optional" className="w-full px-3 py-2 rounded-lg bg-[#D4AF37]/5 border border-[#D4AF37]/20 text-white focus:outline-none focus:border-[#D4AF37]/40" /></div>
            <div className="space-y-1.5"><label className="text-xs text-[#D4AF37]/60">Take Profit</label><input type="number" step="0.00001" value={takeProfit} onChange={(e) => setTakeProfit(e.target.value)} placeholder="Optional" className="w-full px-3 py-2 rounded-lg bg-[#D4AF37]/5 border border-[#D4AF37]/20 text-white focus:outline-none focus:border-[#D4AF37]/40" /></div>
            <div className="rounded-lg bg-[#D4AF37]/5 p-3 space-y-1 text-sm border border-[#D4AF37]/10"><div className="flex justify-between"><span className="text-[#D4AF37]/40">Required Margin</span><span className="font-medium text-[#D4AF37]">${margin}</span></div><div className="flex justify-between"><span className="text-[#D4AF37]/40">Leverage</span><span className="font-medium text-[#D4AF37]">{leverage[0]}x</span></div></div>
            <button onClick={handleSubmit} disabled={createOrder.isPending} className={`w-full py-3 rounded-lg font-bold transition-all active:scale-95 disabled:opacity-50 ${side === "buy" ? "bg-green-500 text-white shadow-lg shadow-green-500/20" : "bg-red-500 text-white shadow-lg shadow-red-500/20"}`}>{createOrder.isPending ? "Submitting..." : `${side === "buy" ? "Buy" : "Sell"} ${formattedSymbol}`}</button>
            {!isAuthenticated && <p className="text-xs text-center text-[#D4AF37]/40">Login required to place trades</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
