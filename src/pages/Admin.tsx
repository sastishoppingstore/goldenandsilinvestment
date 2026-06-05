import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { trpc } from "@/providers/trpc";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import {
  Shield,
  Users,
  BarChart3,
  Wallet,
  Settings,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowUpRight,
  ArrowDownLeft,
  Search,
  TrendingUp,
  DollarSign,
  Activity,
  Lock,
  Crown,
  Gem,
} from "lucide-react";

export default function Admin() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<"dashboard" | "users" | "orders" | "transactions" | "settings">("dashboard");
  const [userSearch, setUserSearch] = useState("");
  const [txFilter, setTxFilter] = useState<"all" | "pending">("all");

  if (isAuthenticated && user?.role !== "admin") {
    return (
      <div className="text-center py-16">
        <Lock className="h-12 w-12 mx-auto mb-4 text-red-400" />
        <h2 className="text-xl font-semibold mb-2 text-[#D4AF37]">Access Denied</h2>
        <p className="text-[#D4AF37]/40">Admin privileges required</p>
      </div>
    );
  }

  const { data: dashboard, isLoading: dashLoading } = trpc.admin.dashboard.useQuery(undefined, { enabled: user?.role === "admin" && activeTab === "dashboard" });
  const { data: users } = trpc.admin.users.useQuery(undefined, { enabled: user?.role === "admin" && activeTab === "users" });
  const { data: orders } = trpc.admin.orders.useQuery(undefined, { enabled: user?.role === "admin" && activeTab === "orders" });
  const { data: transactions } = trpc.admin.transactions.useQuery(undefined, { enabled: user?.role === "admin" && activeTab === "transactions" });
  const { data: allSettings } = trpc.admin.settings.useQuery(undefined, { enabled: user?.role === "admin" && activeTab === "settings" });

  const utils = trpc.useUtils();

  const updateUserStatus = trpc.admin.updateUserStatus.useMutation({
    onSuccess: () => { utils.admin.users.invalidate(); utils.admin.dashboard.invalidate(); toast({ title: "User status updated" }); },
  });

  const approveTx = trpc.wallet.approveTransaction.useMutation({
    onSuccess: () => { utils.admin.transactions.invalidate(); utils.admin.dashboard.invalidate(); toast({ title: "Transaction approved" }); },
  });

  const rejectTx = trpc.wallet.rejectTransaction.useMutation({
    onSuccess: () => { utils.admin.transactions.invalidate(); utils.admin.dashboard.invalidate(); toast({ title: "Transaction rejected" }); },
  });

  const bulkUpdateSettings = trpc.admin.bulkUpdateSettings.useMutation({
    onSuccess: () => { utils.admin.settings.invalidate(); utils.settings.public.invalidate(); toast({ title: "Settings updated" }); },
  });

  const { data: publicSettings } = trpc.settings.public.useQuery();
  const [siteName, setSiteName] = useState("W-FX");
  const [primaryColor, setPrimaryColor] = useState("#D4AF37");
  const [contactEmail, setContactEmail] = useState("support@w-fx.com");
  const [supportPhone, setSupportPhone] = useState("+1-800-WFX-TRADE");
  const [minDeposit, setMinDeposit] = useState("10");
  const [maxLeverage, setMaxLeverage] = useState("500");

  // Load settings from DB when available
  useEffect(() => {
    if (publicSettings) {
      setSiteName(publicSettings.siteName);
      setPrimaryColor(publicSettings.primaryColor);
      setContactEmail(publicSettings.contactEmail);
      setSupportPhone(publicSettings.supportPhone);
      setMinDeposit(publicSettings.minDeposit);
      setMaxLeverage(publicSettings.maxLeverage);
    }
  }, [publicSettings]);

  const handleSaveSettings = () => {
    bulkUpdateSettings.mutate([
      { key: "site_name", value: siteName, type: "string", group: "branding", isPublic: true },
      { key: "primary_color", value: primaryColor, type: "string", group: "branding", isPublic: true },
      { key: "contact_email", value: contactEmail, type: "string", group: "branding", isPublic: true },
      { key: "support_phone", value: supportPhone, type: "string", group: "branding", isPublic: true },
      { key: "min_deposit", value: minDeposit, type: "number", group: "payment", isPublic: true },
      { key: "max_leverage", value: maxLeverage, type: "number", group: "trading", isPublic: true },
    ]);
  };

  const tabs = [
    { key: "dashboard", label: "Dashboard", icon: Activity },
    { key: "users", label: "Users", icon: Users },
    { key: "orders", label: "Orders", icon: BarChart3 },
    { key: "transactions", label: "Transactions", icon: Wallet },
    { key: "settings", label: "Settings", icon: Settings },
  ] as const;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Shield className="h-6 w-6 text-[#D4AF37]" />
        <div>
          <h1 className="text-3xl font-bold text-[#D4AF37]">Admin Panel</h1>
          <p className="text-[#D4AF37]/40 text-sm">Manage your trading platform</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-[#D4AF37]/10">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)} className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === tab.key ? "border-[#D4AF37] text-[#D4AF37]" : "border-transparent text-[#D4AF37]/40 hover:text-[#D4AF37]"}`}>
              <Icon className="h-4 w-4" />{tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === "dashboard" && (
        <div className="space-y-6">
          {dashLoading ? <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="rounded-xl border border-[#D4AF37]/10 p-5 animate-pulse bg-[#1a1a2e]/50"><div className="h-4 bg-[#D4AF37]/10 rounded w-1/3 mb-3" /><div className="h-8 bg-[#D4AF37]/10 rounded w-1/2" /></div>)}</div> : dashboard ? <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-xl border border-[#D4AF37]/10 p-5 bg-gradient-to-br from-[#1a1a2e]/80 to-[#16213e]/80">
                <div className="flex items-center gap-3 mb-3"><div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#D4AF37]/10"><Users className="h-4 w-4 text-[#D4AF37]" /></div><span className="text-sm text-[#D4AF37]/50">Total Users</span></div>
                <div className="text-2xl font-bold text-[#D4AF37]">{dashboard.stats.totalUsers}</div>
                <div className="text-xs text-green-400 mt-1">{dashboard.stats.activeUsers} active</div>
              </div>
              <div className="rounded-xl border border-[#D4AF37]/10 p-5 bg-gradient-to-br from-[#1a1a2e]/80 to-[#16213e]/80">
                <div className="flex items-center gap-3 mb-3"><div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#D4AF37]/10"><BarChart3 className="h-4 w-4 text-[#D4AF37]" /></div><span className="text-sm text-[#D4AF37]/50">Total Orders</span></div>
                <div className="text-2xl font-bold text-[#D4AF37]">{dashboard.stats.totalOrders}</div>
                <div className="text-xs text-yellow-400 mt-1">{dashboard.stats.pendingOrders} pending</div>
              </div>
              <div className="rounded-xl border border-[#D4AF37]/10 p-5 bg-gradient-to-br from-[#1a1a2e]/80 to-[#16213e]/80">
                <div className="flex items-center gap-3 mb-3"><div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#D4AF37]/10"><DollarSign className="h-4 w-4 text-[#D4AF37]" /></div><span className="text-sm text-[#D4AF37]/50">Total Volume</span></div>
                <div className="text-2xl font-bold text-[#D4AF37]">${dashboard.stats.totalVolume}</div>
                <div className="text-xs text-[#D4AF37]/40 mt-1">Completed transactions</div>
              </div>
              <div className="rounded-xl border border-[#D4AF37]/10 p-5 bg-gradient-to-br from-[#1a1a2e]/80 to-[#16213e]/80">
                <div className="flex items-center gap-3 mb-3"><div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#D4AF37]/10"><Wallet className="h-4 w-4 text-[#D4AF37]" /></div><span className="text-sm text-[#D4AF37]/50">Pending</span></div>
                <div className="text-2xl font-bold text-[#D4AF37]">{dashboard.stats.pendingDeposits + dashboard.stats.pendingWithdrawals}</div>
                <div className="text-xs text-[#D4AF37]/40 mt-1">{dashboard.stats.pendingDeposits} deposits / {dashboard.stats.pendingWithdrawals} withdrawals</div>
              </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-xl border border-[#D4AF37]/10 bg-gradient-to-br from-[#1a1a2e]/50 to-[#16213e]/50">
                <div className="p-4 border-b border-[#D4AF37]/10 font-semibold text-sm text-[#D4AF37]">Recent Users</div>
                <div className="divide-y divide-[#D4AF37]/5 max-h-[300px] overflow-y-auto">
                  {dashboard.recentUsers.map((u) => (
                    <div key={u.id} className="p-3 flex items-center justify-between text-sm">
                      <div><span className="font-medium text-[#D4AF37]/80">{u.name || "Unknown"}</span><div className="text-xs text-[#D4AF37]/40">{u.email}</div></div>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${u.status === "active" ? "bg-green-400/10 text-green-400" : "bg-red-400/10 text-red-400"}`}>{u.status}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-xl border border-[#D4AF37]/10 bg-gradient-to-br from-[#1a1a2e]/50 to-[#16213e]/50">
                <div className="p-4 border-b border-[#D4AF37]/10 font-semibold text-sm text-[#D4AF37]">Recent Transactions</div>
                <div className="divide-y divide-[#D4AF37]/5 max-h-[300px] overflow-y-auto">
                  {dashboard.recentTransactions.map((tx) => (
                    <div key={tx.id} className="p-3 flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">{tx.type === "deposit" ? <ArrowDownLeft className="h-4 w-4 text-green-400" /> : <ArrowUpRight className="h-4 w-4 text-red-400" />}<span className="capitalize text-[#D4AF37]/70">{tx.type}</span></div>
                      <div className="text-right"><div className="font-medium text-white">{parseFloat(tx.amount.toString()).toFixed(4)}</div><span className={`text-xs px-1.5 py-0.5 rounded ${tx.status === "completed" ? "bg-green-400/10 text-green-400" : "bg-yellow-400/10 text-yellow-400"}`}>{tx.status}</span></div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </> : null}
        </div>
      )}

      {activeTab === "users" && (
        <div className="rounded-xl border border-[#D4AF37]/10 overflow-hidden bg-gradient-to-br from-[#1a1a2e]/50 to-[#16213e]/50">
          <div className="p-4 border-b border-[#D4AF37]/10 flex items-center justify-between">
            <h2 className="font-semibold text-[#D4AF37]">All Users</h2>
            <div className="relative max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#D4AF37]/30" />
              <input placeholder="Search users..." value={userSearch} onChange={(e) => setUserSearch(e.target.value)} className="w-full pl-9 pr-4 py-2 rounded-lg bg-[#1a1a2e] border border-[#D4AF37]/20 text-white placeholder-[#D4AF37]/30 focus:outline-none focus:border-[#D4AF37]/40 text-sm" />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-[#D4AF37]/10 bg-[#D4AF37]/5">
                <th className="px-4 py-3 text-left text-[#D4AF37]/60">ID</th><th className="px-4 py-3 text-left text-[#D4AF37]/60">Name</th><th className="px-4 py-3 text-left text-[#D4AF37]/60">Email</th><th className="px-4 py-3 text-left text-[#D4AF37]/60">Role</th><th className="px-4 py-3 text-left text-[#D4AF37]/60">Status</th><th className="px-4 py-3 text-left text-[#D4AF37]/60">KYC</th><th className="px-4 py-3 text-center text-[#D4AF37]/60">Actions</th>
              </tr></thead>
              <tbody>
                {users?.filter((u) => !userSearch || u.name?.toLowerCase().includes(userSearch.toLowerCase()) || u.email?.toLowerCase().includes(userSearch.toLowerCase())).map((u) => (
                  <tr key={u.id} className="border-b border-[#D4AF37]/5 hover:bg-[#D4AF37]/5">
                    <td className="px-4 py-3 font-mono text-xs text-[#D4AF37]/60">#{u.id}</td><td className="px-4 py-3 text-[#D4AF37]/80">{u.name || "-"}</td><td className="px-4 py-3 text-[#D4AF37]/60">{u.email || "-"}</td>
                    <td className="px-4 py-3"><span className="text-xs px-2 py-0.5 rounded-full border border-[#D4AF37]/20 text-[#D4AF37]/60 capitalize">{u.role}</span></td>
                    <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full ${u.status === "active" ? "bg-green-400/10 text-green-400" : "bg-red-400/10 text-red-400"}`}>{u.status}</span></td>
                    <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full ${u.kycStatus === "verified" ? "bg-green-400/10 text-green-400" : u.kycStatus === "rejected" ? "bg-red-400/10 text-red-400" : "bg-yellow-400/10 text-yellow-400"} capitalize`}>{u.kycStatus}</span></td>
                    <td className="px-4 py-3 text-center"><div className="flex gap-1 justify-center"><button onClick={() => updateUserStatus.mutate({ id: u.id, status: u.status === "active" ? "suspended" : "active" })} className="px-2 py-1 text-xs rounded border border-[#D4AF37]/20 text-[#D4AF37]/60 hover:text-[#D4AF37] hover:bg-[#D4AF37]/5">{u.status === "active" ? "Suspend" : "Activate"}</button><button onClick={() => updateUserStatus.mutate({ id: u.id, status: "banned" })} className="px-2 py-1 text-xs rounded border border-red-400/20 text-red-400 hover:bg-red-400/10">Ban</button></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "transactions" && (
        <div className="space-y-4">
          <div className="flex gap-2">
            {(["all", "pending"] as const).map((f) => (
              <button key={f} onClick={() => setTxFilter(f)} className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all ${txFilter === f ? "text-[#1a1a2e] font-bold bg-gradient-to-r from-[#D4AF37] to-[#C9A84C]" : "border border-[#D4AF37]/20 text-[#D4AF37]/60 hover:text-[#D4AF37]"}`}>{f}</button>
            ))}
          </div>
          <div className="rounded-xl border border-[#D4AF37]/10 overflow-hidden bg-gradient-to-br from-[#1a1a2e]/50 to-[#16213e]/50">
            <div className="p-4 border-b border-[#D4AF37]/10 font-semibold text-[#D4AF37]">Transactions</div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-[#D4AF37]/10 bg-[#D4AF37]/5">
                  <th className="px-4 py-3 text-left text-[#D4AF37]/60">ID</th><th className="px-4 py-3 text-left text-[#D4AF37]/60">Type</th><th className="px-4 py-3 text-right text-[#D4AF37]/60">Amount</th><th className="px-4 py-3 text-left text-[#D4AF37]/60">Method</th><th className="px-4 py-3 text-left text-[#D4AF37]/60">Status</th><th className="px-4 py-3 text-center text-[#D4AF37]/60">Actions</th>
                </tr></thead>
                <tbody>
                  {transactions?.filter((tx) => txFilter === "all" || tx.status === txFilter).map((tx) => (
                    <tr key={tx.id} className="border-b border-[#D4AF37]/5 hover:bg-[#D4AF37]/5">
                      <td className="px-4 py-3 font-mono text-xs text-[#D4AF37]/60">#{tx.id}</td>
                      <td className="px-4 py-3"><span className={tx.type === "deposit" ? "text-green-400" : "text-red-400"}>{tx.type}</span></td>
                      <td className="px-4 py-3 text-right font-medium text-white">{parseFloat(tx.amount.toString()).toFixed(4)}</td>
                      <td className="px-4 py-3 capitalize text-[#D4AF37]/60">{tx.method.replace("_", " ")}</td>
                      <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full ${tx.status === "completed" ? "bg-green-400/10 text-green-400" : tx.status === "pending" ? "bg-yellow-400/10 text-yellow-400" : "bg-red-400/10 text-red-400"}`}>{tx.status}</span></td>
                      <td className="px-4 py-3 text-center">{tx.status === "pending" && <div className="flex gap-1 justify-center"><button onClick={() => approveTx.mutate({ id: tx.id })} className="px-2 py-1 text-xs rounded bg-green-400/10 text-green-400 hover:bg-green-400/20">Approve</button><button onClick={() => rejectTx.mutate({ id: tx.id })} className="px-2 py-1 text-xs rounded bg-red-400/10 text-red-400 hover:bg-red-400/20">Reject</button></div>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === "settings" && (
        <div className="max-w-2xl space-y-6">
          <div className="rounded-xl border border-[#D4AF37]/10 p-6 space-y-4 bg-gradient-to-br from-[#1a1a2e]/80 to-[#16213e]/80">
            <h2 className="text-lg font-semibold flex items-center gap-2 text-[#D4AF37]"><Settings className="h-5 w-5" />Platform Settings</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5"><label className="text-sm text-[#D4AF37]/60">Site Name</label><input value={siteName} onChange={(e) => setSiteName(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-[#D4AF37]/5 border border-[#D4AF37]/20 text-white focus:outline-none focus:border-[#D4AF37]/40" /></div>
              <div className="space-y-1.5"><label className="text-sm text-[#D4AF37]/60">Primary Color</label><div className="flex gap-2"><input value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="flex-1 px-3 py-2 rounded-lg bg-[#D4AF37]/5 border border-[#D4AF37]/20 text-white focus:outline-none focus:border-[#D4AF37]/40" /><div className="w-10 h-10 rounded border border-[#D4AF37]/20" style={{ backgroundColor: primaryColor }} /></div></div>
              <div className="space-y-1.5"><label className="text-sm text-[#D4AF37]/60">Contact Email</label><input value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-[#D4AF37]/5 border border-[#D4AF37]/20 text-white focus:outline-none focus:border-[#D4AF37]/40" /></div>
              <div className="space-y-1.5"><label className="text-sm text-[#D4AF37]/60">Support Phone</label><input value={supportPhone} onChange={(e) => setSupportPhone(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-[#D4AF37]/5 border border-[#D4AF37]/20 text-white focus:outline-none focus:border-[#D4AF37]/40" /></div>
              <div className="space-y-1.5"><label className="text-sm text-[#D4AF37]/60">Min Deposit ($)</label><input type="number" value={minDeposit} onChange={(e) => setMinDeposit(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-[#D4AF37]/5 border border-[#D4AF37]/20 text-white focus:outline-none focus:border-[#D4AF37]/40" /></div>
              <div className="space-y-1.5"><label className="text-sm text-[#D4AF37]/60">Max Leverage</label><input type="number" value={maxLeverage} onChange={(e) => setMaxLeverage(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-[#D4AF37]/5 border border-[#D4AF37]/20 text-white focus:outline-none focus:border-[#D4AF37]/40" /></div>
            </div>
            <button onClick={handleSaveSettings} disabled={bulkUpdateSettings.isPending} className="px-6 py-2.5 rounded-xl font-bold text-[#1a1a2e] bg-gradient-to-r from-[#D4AF37] to-[#C9A84C] disabled:opacity-50 transition-opacity hover:opacity-90">{bulkUpdateSettings.isPending ? "Saving..." : "Save Settings"}</button>
          </div>

          {allSettings && allSettings.length > 0 && (
            <div className="rounded-xl border border-[#D4AF37]/10 overflow-hidden bg-gradient-to-br from-[#1a1a2e]/50 to-[#16213e]/50">
              <div className="p-4 border-b border-[#D4AF37]/10 font-semibold text-sm text-[#D4AF37]">Current Settings</div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b border-[#D4AF37]/10 bg-[#D4AF37]/5"><th className="px-4 py-3 text-left text-[#D4AF37]/60">Key</th><th className="px-4 py-3 text-left text-[#D4AF37]/60">Value</th><th className="px-4 py-3 text-left text-[#D4AF37]/60">Type</th><th className="px-4 py-3 text-left text-[#D4AF37]/60">Group</th><th className="px-4 py-3 text-left text-[#D4AF37]/60">Public</th></tr></thead>
                  <tbody>
                    {allSettings.map((s) => (
                      <tr key={s.id} className="border-b border-[#D4AF37]/5 hover:bg-[#D4AF37]/5">
                        <td className="px-4 py-3 font-mono text-xs text-[#D4AF37]/60">{s.key}</td>
                        <td className="px-4 py-3 max-w-[200px] truncate text-[#D4AF37]/80">{s.value}</td>
                        <td className="px-4 py-3"><span className="text-xs px-2 py-0.5 rounded-full border border-[#D4AF37]/20 text-[#D4AF37]/60">{s.type}</span></td>
                        <td className="px-4 py-3 capitalize text-[#D4AF37]/60">{s.group}</td>
                        <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full ${s.isPublic ? "bg-green-400/10 text-green-400" : "bg-[#D4AF37]/10 text-[#D4AF37]/60"}`}>{s.isPublic ? "Yes" : "No"}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
