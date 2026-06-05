import { Link } from "react-router";
import { trpc } from "@/providers/trpc";
import { useAuth } from "@/hooks/useAuth";
import { Badge } from "@/components/ui/badge";
import {
  Wallet,
  TrendingUp,
  DollarSign,
  BarChart3,
  ArrowRight,
  Clock,
  Shield,
  Crown,
  Zap,
} from "lucide-react";

export default function Dashboard() {
  const { user } = useAuth();

  const { data: wallets, isLoading: walletsLoading } =
    trpc.wallet.list.useQuery(undefined, { enabled: !!user });
  const { data: activeOrders } = trpc.orders.active.useQuery(undefined, { enabled: !!user });
  const { data: allOrders } = trpc.orders.list.useQuery(undefined, { enabled: !!user });
  const { data: transactions } = trpc.wallet.transactions.useQuery(undefined, { enabled: !!user });
  const { data: myInvestments } = trpc.packages.myActiveInvestments.useQuery(undefined, { enabled: !!user });

  const totalBalance = wallets?.reduce((sum, w) => sum + parseFloat(w.balance.toString()), 0) ?? 0;
  const lockedBalance = wallets?.reduce((sum, w) => sum + parseFloat(w.lockedBalance.toString()), 0) ?? 0;
  const totalInvested = myInvestments?.reduce((sum, inv) => sum + parseFloat(inv.amount.toString()), 0) ?? 0;
  const totalEarned = myInvestments?.reduce((sum, inv) => sum + parseFloat(inv.totalEarned.toString()), 0) ?? 0;

  const StatCard = ({ icon: Icon, label, value, sub, color = "#D4AF37" }: any) => (
    <div className="rounded-xl border border-[#D4AF37]/10 p-5 bg-gradient-to-br from-[#1a1a2e]/80 to-[#16213e]/80">
      <div className="flex items-center gap-3 mb-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg" style={{ backgroundColor: `${color}15` }}>
          <Icon className="h-4 w-4" style={{ color }} />
        </div>
        <span className="text-sm text-[#D4AF37]/50">{label}</span>
      </div>
      <div className="text-2xl font-bold" style={{ color }}>{value}</div>
      {sub && <div className="text-xs text-[#D4AF37]/40 mt-1">{sub}</div>}
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold" style={{ background: "linear-gradient(135deg, #D4AF37, #F0E68C)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          Dashboard
        </h1>
        <p className="text-[#D4AF37]/40 mt-1">Welcome back, {user?.name || "Trader"}</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Wallet} label="Total Balance" value={`$${totalBalance.toFixed(2)}`} sub={`${wallets?.length ?? 0} currencies`} />
        <StatCard icon={DollarSign} label="Invested" value={`$${totalInvested.toFixed(2)}`} sub="In active packages" />
        <StatCard icon={Zap} label="Earned" value={`$${totalEarned.toFixed(2)}`} sub="Total returns" color="#22c55e" />
        <StatCard icon={Shield} label="KYC" value={user?.kycStatus ?? "Pending"} sub={<Link to="/profile" className="hover:underline text-[#D4AF37]">Complete verification</Link>} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Wallets */}
        <div className="lg:col-span-2 rounded-xl border border-[#D4AF37]/10 bg-gradient-to-br from-[#1a1a2e]/50 to-[#16213e]/50">
          <div className="p-4 border-b border-[#D4AF37]/10 flex items-center justify-between">
            <h2 className="font-semibold flex items-center gap-2 text-[#D4AF37]"><Wallet className="h-4 w-4" />Wallets</h2>
            <Link to="/wallet" className="text-xs flex items-center gap-1 text-[#D4AF37]/50 hover:text-[#D4AF37]">View All <ArrowRight className="h-3 w-3" /></Link>
          </div>
          <div className="divide-y divide-[#D4AF37]/5">
            {walletsLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="p-4 animate-pulse"><div className="h-4 bg-[#D4AF37]/10 rounded w-1/3 mb-2" /><div className="h-4 bg-[#D4AF37]/10 rounded w-1/4" /></div>
              ))
            ) : wallets && wallets.length > 0 ? (
              wallets.map((w) => (
                <div key={w.id} className="p-4 flex items-center justify-between hover:bg-[#D4AF37]/5 transition-colors">
                  <div>
                    <span className="font-medium text-[#D4AF37]">{w.currency}</span>
                    <div className="text-xs text-[#D4AF37]/40">Available: {(parseFloat(w.balance.toString()) - parseFloat(w.lockedBalance.toString())).toFixed(8)} {w.currency}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-white">{parseFloat(w.balance.toString()).toFixed(8)}</div>
                    {parseFloat(w.lockedBalance.toString()) > 0 && <div className="text-xs text-orange-400">Locked: {parseFloat(w.lockedBalance.toString()).toFixed(8)}</div>}
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-[#D4AF37]/40">No wallets yet. Create one to start trading.</div>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="rounded-xl border border-[#D4AF37]/10 bg-gradient-to-br from-[#1a1a2e]/50 to-[#16213e]/50">
          <div className="p-4 border-b border-[#D4AF37]/10"><h2 className="font-semibold flex items-center gap-2 text-[#D4AF37]"><Clock className="h-4 w-4" />Recent Activity</h2></div>
          <div className="divide-y divide-[#D4AF37]/5 max-h-[400px] overflow-y-auto">
            {transactions && transactions.length > 0 ? transactions.slice(0, 10).map((tx) => (
              <div key={tx.id} className="p-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-[#D4AF37]/70 capitalize">{tx.type}</span>
                  <Badge variant={tx.status === "completed" ? "default" : tx.status === "pending" ? "outline" : "destructive"} className="text-xs">{tx.status}</Badge>
                </div>
                <div className="text-[#D4AF37]/40 text-xs mt-1">{parseFloat(tx.amount.toString()).toFixed(4)} via {tx.method}</div>
              </div>
            )) : <div className="p-6 text-center text-sm text-[#D4AF37]/40">No recent activity</div>}
          </div>
        </div>
      </div>

      {/* Active Investments */}
      {myInvestments && myInvestments.length > 0 && (
        <div className="rounded-xl border border-[#D4AF37]/10 bg-gradient-to-br from-[#1a1a2e]/50 to-[#16213e]/50">
          <div className="p-4 border-b border-[#D4AF37]/10 flex items-center justify-between">
            <h2 className="font-semibold flex items-center gap-2 text-[#D4AF37]"><Crown className="h-4 w-4" />Active Investments</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-[#D4AF37]/10 bg-[#D4AF37]/5">
                <th className="px-4 py-3 text-left text-[#D4AF37]/60">Package</th>
                <th className="px-4 py-3 text-right text-[#D4AF37]/60">Amount</th>
                <th className="px-4 py-3 text-right text-[#D4AF37]/60">Daily</th>
                <th className="px-4 py-3 text-right text-[#D4AF37]/60">Earned</th>
                <th className="px-4 py-3 text-left text-[#D4AF37]/60">Status</th>
              </tr></thead>
              <tbody>
                {myInvestments.map((inv) => (
                  <tr key={inv.id} className="border-b border-[#D4AF37]/5 hover:bg-[#D4AF37]/5">
                    <td className="px-4 py-3">Package #{inv.packageId}</td>
                    <td className="px-4 py-3 text-right">${parseFloat(inv.amount.toString()).toFixed(2)}</td>
                    <td className="px-4 py-3 text-right text-green-400">+${parseFloat(inv.dailyReturn.toString()).toFixed(2)}</td>
                    <td className="px-4 py-3 text-right text-[#D4AF37]">${parseFloat(inv.totalEarned.toString()).toFixed(2)}</td>
                    <td className="px-4 py-3"><Badge variant="outline" className="text-xs">{inv.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
