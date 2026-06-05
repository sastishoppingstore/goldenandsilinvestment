import { useState } from "react";
import { trpc } from "@/providers/trpc";
import { useAuth } from "@/hooks/useAuth";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Briefcase,
  X,
  TrendingUp,
  TrendingDown,
  Clock,
  CheckCircle2,
  XCircle,
  Ban,
} from "lucide-react";

export default function OrdersPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const utils = trpc.useUtils();
  const [activeTab, setActiveTab] = useState<"active" | "history">("active");

  const { data: activeOrders, isLoading: loadingActive } = trpc.orders.active.useQuery(undefined, { enabled: !!user });
  const { data: allOrders, isLoading: loadingAll } = trpc.orders.list.useQuery(undefined, { enabled: !!user });

  const cancelOrder = trpc.orders.cancel.useMutation({
    onSuccess: () => { utils.orders.active.invalidate(); utils.orders.list.invalidate(); utils.wallet.list.invalidate(); toast({ title: "Order cancelled" }); },
  });

  const statusIcon = (status: string) => {
    switch (status) {
      case "executed": return <CheckCircle2 className="h-4 w-4 text-green-400" />;
      case "cancelled": return <Ban className="h-4 w-4 text-gray-400" />;
      case "rejected": return <XCircle className="h-4 w-4 text-red-400" />;
      case "pending": return <Clock className="h-4 w-4 text-yellow-400" />;
      default: return null;
    }
  };

  const displayOrders = activeTab === "active" ? activeOrders : allOrders;
  const isLoading = activeTab === "active" ? loadingActive : loadingAll;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold" style={{ background: "linear-gradient(135deg, #D4AF37, #F0E68C)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Orders</h1>
        <p className="text-[#D4AF37]/40 mt-1">Manage your trading orders</p>
      </div>

      <div className="flex gap-2 border-b border-[#D4AF37]/10">
        <button onClick={() => setActiveTab("active")} className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === "active" ? "border-[#D4AF37] text-[#D4AF37]" : "border-transparent text-[#D4AF37]/40 hover:text-[#D4AF37]"}`}>Active Orders ({activeOrders?.length ?? 0})</button>
        <button onClick={() => setActiveTab("history")} className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === "history" ? "border-[#D4AF37] text-[#D4AF37]" : "border-transparent text-[#D4AF37]/40 hover:text-[#D4AF37]"}`}>Order History</button>
      </div>

      <div className="rounded-xl border border-[#D4AF37]/10 overflow-hidden bg-gradient-to-br from-[#1a1a2e]/50 to-[#16213e]/50">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-[#D4AF37]/10 bg-[#D4AF37]/5">
              <th className="px-4 py-3 text-left text-[#D4AF37]/60">Type</th>
              <th className="px-4 py-3 text-left text-[#D4AF37]/60">Side</th>
              <th className="px-4 py-3 text-right text-[#D4AF37]/60">Price</th>
              <th className="px-4 py-3 text-right text-[#D4AF37]/60">Quantity</th>
              <th className="px-4 py-3 text-right text-[#D4AF37]/60">Margin</th>
              <th className="px-4 py-3 text-right text-[#D4AF37]/60">P&L</th>
              <th className="px-4 py-3 text-left text-[#D4AF37]/60">Status</th>
              {activeTab === "active" && <th className="px-4 py-3 text-center text-[#D4AF37]/60">Action</th>}
            </tr></thead>
            <tbody>
              {isLoading ? Array.from({ length: 5 }).map((_, i) => <tr key={i} className="border-b border-[#D4AF37]/5">{Array.from({ length: activeTab === "active" ? 8 : 7 }).map((_, j) => <td key={j} className="px-4 py-3"><div className="h-4 bg-[#D4AF37]/10 rounded animate-pulse" /></td>)}</tr>) : displayOrders && displayOrders.length > 0 ? displayOrders.map((order) => (
                <tr key={order.id} className="border-b border-[#D4AF37]/5 hover:bg-[#D4AF37]/5">
                  <td className="px-4 py-3 capitalize text-[#D4AF37]/60">{order.type}</td>
                  <td className="px-4 py-3"><span className={`font-medium ${order.side === "buy" ? "text-green-400" : "text-red-400"}`}>{order.side === "buy" ? <TrendingUp className="h-3.5 w-3.5 inline mr-1" /> : <TrendingDown className="h-3.5 w-3.5 inline mr-1" />}{order.side.toUpperCase()}</span></td>
                  <td className="px-4 py-3 text-right">{order.price ? parseFloat(order.price.toString()).toFixed(5) : "Market"}</td>
                  <td className="px-4 py-3 text-right">{parseFloat(order.quantity.toString()).toFixed(4)}</td>
                  <td className="px-4 py-3 text-right">{order.marginUsed ? `$${parseFloat(order.marginUsed.toString()).toFixed(2)}` : "-"}</td>
                  <td className={`px-4 py-3 text-right font-medium ${parseFloat(order.profitLoss?.toString() ?? "0") >= 0 ? "text-green-400" : "text-red-400"}`}>{parseFloat(order.profitLoss?.toString() ?? "0") >= 0 ? "+" : ""}{parseFloat(order.profitLoss?.toString() ?? "0").toFixed(2)}</td>
                  <td className="px-4 py-3"><Badge variant={order.status === "executed" ? "default" : order.status === "pending" ? "secondary" : "outline"} className="text-xs flex items-center gap-1 w-fit">{statusIcon(order.status)}{order.status}</Badge></td>
                  {activeTab === "active" && <td className="px-4 py-3 text-center">{order.status === "pending" && <button onClick={() => cancelOrder.mutate({ id: order.id })} disabled={cancelOrder.isPending} className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium text-red-400 hover:bg-red-400/10 transition-colors"><X className="h-3 w-3" />Cancel</button>}</td>}
                </tr>
              )) : <tr><td colSpan={activeTab === "active" ? 8 : 7} className="px-4 py-12 text-center text-[#D4AF37]/40"><Briefcase className="h-8 w-8 mx-auto mb-3 opacity-50" /><p>No {activeTab} orders</p></td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
