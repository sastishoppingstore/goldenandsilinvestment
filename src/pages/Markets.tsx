import { useState } from "react";
import { Link } from "react-router";
import { trpc } from "@/providers/trpc";
import { Badge } from "@/components/ui/badge";
import { Search, TrendingUp, TrendingDown, ArrowUpDown } from "lucide-react";

export default function Markets() {
  const { data: markets, isLoading } = trpc.markets.list.useQuery(undefined, { refetchInterval: 5000 });
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "forex" | "crypto">("all");
  const [sortBy, setSortBy] = useState<"symbol" | "change">("symbol");

  const filtered = (markets ?? [])
    .filter((m) => {
      if (filter !== "all" && m.type !== filter) return false;
      if (search) return m.symbol.toUpperCase().includes(search.toUpperCase()) || m.baseCurrency.toUpperCase().includes(search.toUpperCase());
      return true;
    })
    .sort((a, b) => sortBy === "change" ? (b.change24h ?? 0) - (a.change24h ?? 0) : a.symbol.localeCompare(b.symbol));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold" style={{ background: "linear-gradient(135deg, #D4AF37, #F0E68C)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Markets</h1>
        <p className="text-[#D4AF37]/40 mt-1">Browse and trade all available instruments</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#D4AF37]/30" />
          <input placeholder="Search pairs..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-9 pr-4 py-2 rounded-lg bg-[#1a1a2e] border border-[#D4AF37]/20 text-white placeholder-[#D4AF37]/30 focus:outline-none focus:border-[#D4AF37]/40" />
        </div>
        <div className="flex gap-2 flex-wrap">
          {(["all", "forex", "crypto"] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all ${filter === f ? "text-[#1a1a2e] font-bold" : "border border-[#D4AF37]/20 text-[#D4AF37]/60 hover:text-[#D4AF37]"}`} style={filter === f ? { background: "linear-gradient(135deg, #D4AF37, #C9A84C)" } : {}}>{f}</button>
          ))}
          <button onClick={() => setSortBy(sortBy === "symbol" ? "change" : "symbol")} className="flex items-center gap-1 px-4 py-2 rounded-lg text-sm font-medium border border-[#D4AF37]/20 text-[#D4AF37]/60 hover:text-[#D4AF37]"><ArrowUpDown className="h-3.5 w-3.5" />{sortBy === "symbol" ? "Name" : "Change"}</button>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-[#D4AF37]/10 overflow-hidden bg-gradient-to-br from-[#1a1a2e]/50 to-[#16213e]/50">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-[#D4AF37]/10 bg-[#D4AF37]/5">
              <th className="px-4 py-3 text-left font-medium text-[#D4AF37]/60">Pair</th>
              <th className="px-4 py-3 text-right font-medium text-[#D4AF37]/60">Bid</th>
              <th className="px-4 py-3 text-right font-medium text-[#D4AF37]/60">Ask</th>
              <th className="px-4 py-3 text-right font-medium text-[#D4AF37]/60">24h Change</th>
              <th className="px-4 py-3 text-right font-medium text-[#D4AF37]/60">High</th>
              <th className="px-4 py-3 text-right font-medium text-[#D4AF37]/60">Low</th>
              <th className="px-4 py-3 text-right font-medium text-[#D4AF37]/60">Volume</th>
              <th className="px-4 py-3 text-center font-medium text-[#D4AF37]/60">Action</th>
            </tr></thead>
            <tbody>
              {isLoading ? Array.from({ length: 6 }).map((_, i) => (
                <tr key={i} className="border-b border-[#D4AF37]/5">{Array.from({ length: 8 }).map((_, j) => <td key={j} className="px-4 py-3"><div className="h-4 bg-[#D4AF37]/10 rounded animate-pulse" /></td>)}</tr>
              )) : filtered.length === 0 ? <tr><td colSpan={8} className="px-4 py-12 text-center text-[#D4AF37]/40">No markets found</td></tr> : filtered.map((market) => (
                <tr key={market.symbol} className="border-b border-[#D4AF37]/5 hover:bg-[#D4AF37]/5 transition-colors">
                  <td className="px-4 py-3"><div className="flex items-center gap-2"><span className="font-semibold text-[#D4AF37]">{market.symbol}</span><Badge variant="outline" className="text-xs border-[#D4AF37]/20 text-[#D4AF37]/60">{market.type}</Badge></div></td>
                  <td className="px-4 py-3 text-right font-medium text-white">{market.bid?.toFixed(market.symbol.includes("JPY") ? 3 : 5)}</td>
                  <td className="px-4 py-3 text-right text-[#D4AF37]/60">{market.ask?.toFixed(market.symbol.includes("JPY") ? 3 : 5)}</td>
                  <td className="px-4 py-3 text-right"><span className={`inline-flex items-center gap-1 font-medium ${(market.change24h ?? 0) >= 0 ? "text-green-400" : "text-red-400"}`}>{(market.change24h ?? 0) >= 0 ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}{(market.change24h ?? 0) >= 0 ? "+" : ""}{market.change24h?.toFixed(2)}%</span></td>
                  <td className="px-4 py-3 text-right text-[#D4AF37]/40">{market.high?.toFixed(market.symbol.includes("JPY") ? 3 : 5)}</td>
                  <td className="px-4 py-3 text-right text-[#D4AF37]/40">{market.low?.toFixed(market.symbol.includes("JPY") ? 3 : 5)}</td>
                  <td className="px-4 py-3 text-right text-[#D4AF37]/40">{(market.volume ?? 0).toLocaleString()}</td>
                  <td className="px-4 py-3 text-center"><Link to={`/trade/${market.symbol.replace("/", "")}`} className="inline-flex items-center px-4 py-1.5 rounded-lg text-xs font-bold text-[#1a1a2e] bg-gradient-to-r from-[#D4AF37] to-[#C9A84C] hover:opacity-90 transition-opacity">Trade</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
