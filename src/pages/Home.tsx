import { useState } from "react";
import { Link } from "react-router";
import { trpc } from "@/providers/trpc";
import { useAuth } from "@/hooks/useAuth";
import { useBranding } from "@/contexts/BrandingContext";
import { useToast } from "@/hooks/use-toast";
import {
  Wallet,
  Crown,
  ArrowDownLeft,
  ArrowUpRight,
  TrendingUp,
  Clock,
  Percent,
  Shield,
  Gem,
  ChevronRight,
  Star,
  Zap,
} from "lucide-react";

// Investment Chart Component
function InvestmentChart() {
  const data = [
    { day: "Mon", value: 120 },
    { day: "Tue", value: 180 },
    { day: "Wed", value: 150 },
    { day: "Thu", value: 220 },
    { day: "Fri", value: 280 },
    { day: "Sat", value: 260 },
    { day: "Sun", value: 340 },
  ];
  const max = Math.max(...data.map((d) => d.value));

  return (
    <div className="rounded-2xl p-5 border border-[#D4AF37]/20 bg-gradient-to-br from-[#1a1a2e] to-[#16213e]">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-sm flex items-center gap-2 text-[#D4AF37]">
          <TrendingUp className="h-4 w-4" />
          Weekly Revenue
        </h3>
        <span className="text-xs text-[#D4AF37]/70">+28.5% this week</span>
      </div>
      <div className="flex items-end gap-2 h-32">
        {data.map((d, i) => (
          <div key={i} className="flex-1 flex flex-col items-center gap-1">
            <div
              className="w-full rounded-t-md transition-all duration-500 bg-gradient-to-t from-[#D4AF37]/40 to-[#D4AF37]"
              style={{ height: `${(d.value / max) * 100}%` }}
            />
            <span className="text-[10px] text-[#D4AF37]/60">{d.day}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// 3D Button Component
function Button3D({
  children,
  onClick,
  variant = "gold",
  icon: Icon,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: "gold" | "cream";
  icon?: React.ElementType;
}) {
  const isGold = variant === "gold";
  return (
    <button
      onClick={onClick}
      className={`relative w-full py-4 rounded-xl font-bold text-sm uppercase tracking-wider transition-all duration-200 active:scale-95 ${
        isGold
          ? "bg-gradient-to-b from-[#E8C547] via-[#D4AF37] to-[#B8941F] text-[#1a1a2e] shadow-[0_6px_0_#8B6914,0_8px_20px_rgba(212,175,55,0.4)] hover:shadow-[0_4px_0_#8B6914,0_6px_16px_rgba(212,175,55,0.5)] active:shadow-[0_2px_0_#8B6914] active:translate-y-1"
          : "bg-gradient-to-b from-[#FFF8E7] via-[#F5E6C8] to-[#E8D5A3] text-[#1a1a2e] shadow-[0_6px_0_#C4A855,0_8px_20px_rgba(212,175,55,0.3)] hover:shadow-[0_4px_0_#C4A855,0_6px_16px_rgba(212,175,55,0.4)] active:shadow-[0_2px_0_#C4A855] active:translate-y-1"
      }`}
    >
      <span className="flex items-center justify-center gap-2">
        {Icon && <Icon className="h-5 w-5" />}
        {children}
      </span>
    </button>
  );
}

// Package Card Component
function PackageCard({
  pkg,
  onInvest,
}: {
  pkg: {
    id: number;
    name: string;
    description: string;
    minAmount: string;
    maxAmount: string;
    dailyReturnPercent: string;
    durationDays: number;
    totalReturnPercent: string;
    tier: string;
  };
  onInvest: (pkgId: number, minAmount: string) => void;
}) {
  const tierColors: Record<string, string> = {
    bronze: "from-[#CD7F32] to-[#8B4513]",
    silver: "from-[#C0C0C0] to-[#808080]",
    gold: "from-[#FFD700] to-[#D4AF37]",
    platinum: "from-[#E5E4E2] to-[#A0A0A0]",
    diamond: "from-[#B9F2FF] to-[#4FC3F7]",
  };

  const tierIcons: Record<string, React.ElementType> = {
    bronze: Star,
    silver: Star,
    gold: Gem,
    platinum: Crown,
    diamond: Crown,
  };

  const TierIcon = tierIcons[pkg.tier] || Star;
  const min = parseFloat(pkg.minAmount.toString());

  return (
    <div
      className="rounded-2xl overflow-hidden flex flex-col h-full"
      style={{
        background: "linear-gradient(135deg, #FFF8E7 0%, #F5E6C8 50%, #EDD99A 100%)",
        border: "2px solid #D4AF37",
        boxShadow: "0 8px 32px rgba(212,175,55,0.25), 0 2px 8px rgba(212,175,55,0.15), inset 0 1px 0 rgba(255,255,255,0.8)",
      }}
    >
      {/* Header */}
      <div className={`p-4 bg-gradient-to-r ${tierColors[pkg.tier]} relative`}>
        <div className="flex items-center gap-2">
          <TierIcon className="h-5 w-5 text-white" />
          <h3 className="font-bold text-white text-sm uppercase tracking-wide">
            {pkg.name}
          </h3>
        </div>
        <div className="absolute top-2 right-2">
          <span className="text-[10px] uppercase font-bold text-white/90 bg-black/25 px-2 py-0.5 rounded-full">
            {pkg.tier}
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="p-4 flex-1 space-y-3">
        <p className="text-xs text-[#7A5C1E] leading-relaxed">{pkg.description}</p>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg p-2 text-center" style={{ background: "rgba(212,175,55,0.15)", border: "1px solid rgba(212,175,55,0.4)" }}>
            <div className="text-lg font-bold text-[#8B6914]">
              {pkg.dailyReturnPercent}%
            </div>
            <div className="text-[10px] text-[#A07820]">Daily Return</div>
          </div>
          <div className="rounded-lg p-2 text-center" style={{ background: "rgba(212,175,55,0.15)", border: "1px solid rgba(212,175,55,0.4)" }}>
            <div className="text-lg font-bold text-[#8B6914]">
              {pkg.durationDays}
            </div>
            <div className="text-[10px] text-[#A07820]">Days</div>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs">
          <span className="text-[#8B6914]">Min: ${min}</span>
          <span className="text-[#8B6914]">Max: ${parseFloat(pkg.maxAmount.toString())}</span>
        </div>

        <div className="rounded-lg p-2 text-center" style={{ background: "rgba(212,175,55,0.2)", border: "1px solid rgba(212,175,55,0.5)" }}>
          <span className="text-xs text-[#7A5C1E]">Total Return </span>
          <span className="text-sm font-bold text-[#8B6914]">{pkg.totalReturnPercent}%</span>
        </div>
      </div>

      {/* Action */}
      <div className="p-4 pt-0">
        <button
          onClick={() => onInvest(pkg.id, pkg.minAmount.toString())}
          className="w-full py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all hover:scale-[1.02] active:scale-95"
          style={{
            background: "linear-gradient(135deg, #FF8C00 0%, #FF6B00 50%, #E55A00 100%)",
            color: "#fff",
            boxShadow: "0 4px 12px rgba(255,107,0,0.4), 0 2px 4px rgba(255,107,0,0.3)",
          }}
        >
          Invest Now
        </button>
      </div>
    </div>
  );
}

// Deposit/Withdraw Modal
function ActionModal({
  open,
  onClose,
  type,
}: {
  open: boolean;
  onClose: () => void;
  type: "deposit" | "withdraw";
}) {
  const [amount, setAmount] = useState("");
  const { toast } = useToast();
  const utils = trpc.useUtils();

  const deposit = trpc.wallet.deposit.useMutation({
    onSuccess: () => {
      utils.wallet.transactions.invalidate();
      utils.wallet.list.invalidate();
      toast({ title: "Deposit request submitted" });
      onClose();
      setAmount("");
    },
  });

  const withdraw = trpc.wallet.withdraw.useMutation({
    onSuccess: () => {
      utils.wallet.transactions.invalidate();
      utils.wallet.list.invalidate();
      toast({ title: "Withdrawal request submitted" });
      onClose();
      setAmount("");
    },
  });

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-gradient-to-b from-[#1a1a2e] to-[#0f0f1a] w-full sm:w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl border border-[#D4AF37]/20 p-6 space-y-4 animate-in slide-in-from-bottom">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-[#D4AF37]">
            {type === "deposit" ? "Deposit" : "Withdrawal"}
          </h2>
          <button onClick={onClose} className="text-[#D4AF37]/50 hover:text-[#D4AF37]">
            ✕
          </button>
        </div>
        <div className="space-y-3">
          <label className="text-sm text-[#D4AF37]/70">Amount (USD)</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            className="w-full px-4 py-3 rounded-xl bg-[#D4AF37]/5 border border-[#D4AF37]/20 text-white placeholder-[#D4AF37]/30 focus:outline-none focus:border-[#D4AF37]/50 text-lg font-mono"
          />
        </div>
        <button
          onClick={() =>
            type === "deposit"
              ? deposit.mutate({ currency: "USD", amount, method: "crypto" })
              : withdraw.mutate({ currency: "USD", amount, method: "crypto" })
          }
          disabled={!amount || (type === "deposit" ? deposit : withdraw).isPending}
          className="w-full py-3 rounded-xl font-bold uppercase tracking-wider bg-gradient-to-r from-[#D4AF37] to-[#C9A84C] text-[#1a1a2e] disabled:opacity-50 transition-opacity"
        >
          {(type === "deposit" ? deposit : withdraw).isPending
            ? "Processing..."
            : type === "deposit"
            ? "Confirm Deposit"
            : "Confirm Withdrawal"}
        </button>
      </div>
    </div>
  );
}

// Investment Modal
function InvestModal({
  open,
  onClose,
  pkgId,
  minAmount,
}: {
  open: boolean;
  onClose: () => void;
  pkgId: number;
  minAmount: string;
}) {
  const [amount, setAmount] = useState(minAmount);
  const { toast } = useToast();
  const utils = trpc.useUtils();

  const invest = trpc.packages.invest.useMutation({
    onSuccess: () => {
      utils.packages.myInvestments.invalidate();
      utils.wallet.list.invalidate();
      toast({ title: "Investment successful!" });
      onClose();
    },
    onError: (err) => {
      toast({ title: "Investment failed", description: err.message, variant: "destructive" });
    },
  });

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-gradient-to-b from-[#1a1a2e] to-[#0f0f1a] w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl border border-[#D4AF37]/20 p-6 space-y-4 animate-in slide-in-from-bottom">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-[#D4AF37]">Invest</h2>
          <button onClick={onClose} className="text-[#D4AF37]/50 hover:text-[#D4AF37]">✕</button>
        </div>
        <div className="space-y-3">
          <label className="text-sm text-[#D4AF37]/70">Amount (USD)</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            className="w-full px-4 py-3 rounded-xl bg-[#D4AF37]/5 border border-[#D4AF37]/20 text-white placeholder-[#D4AF37]/30 focus:outline-none focus:border-[#D4AF37]/50 text-lg font-mono"
          />
          <p className="text-xs text-[#D4AF37]/50">Min: ${minAmount}</p>
        </div>
        <button
          onClick={() => invest.mutate({ packageId: pkgId, amount })}
          disabled={!amount || invest.isPending}
          className="w-full py-3 rounded-xl font-bold uppercase tracking-wider bg-gradient-to-r from-[#D4AF37] to-[#C9A84C] text-[#1a1a2e] disabled:opacity-50 transition-opacity"
        >
          {invest.isPending ? "Processing..." : "Confirm Investment"}
        </button>
      </div>
    </div>
  );
}

export default function Home() {
  const { branding } = useBranding();
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();

  const { data: wallets } = trpc.wallet.list.useQuery(undefined, { enabled: !!user });
  const { data: packages } = trpc.packages.list.useQuery();
  const { data: myInvestments } = trpc.packages.myInvestments.useQuery(undefined, { enabled: !!user });
  const { data: markets } = trpc.markets.list.useQuery(undefined, { refetchInterval: 5000 });

  const totalBalance = wallets?.reduce((sum, w) => sum + parseFloat(w.balance.toString()), 0) ?? 0;
  const totalEarned = myInvestments?.reduce((sum, inv) => sum + parseFloat(inv.totalEarned.toString()), 0) ?? 0;

  const [depositOpen, setDepositOpen] = useState(false);
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [investOpen, setInvestOpen] = useState(false);
  const [selectedPkg, setSelectedPkg] = useState<{ id: number; minAmount: string } | null>(null);

  const handleInvest = (pkgId: number, minAmount: string) => {
    if (!isAuthenticated) {
      toast({ title: "Please login to invest" });
      return;
    }
    setSelectedPkg({ id: pkgId, minAmount });
    setInvestOpen(true);
  };

  const membershipColor: Record<string, string> = {
    none: "#6B7280",
    bronze: "#CD7F32",
    silver: "#C0C0C0",
    gold: "#D4AF37",
    platinum: "#E5E4E2",
    diamond: "#B9F2FF",
  };

  return (
    <div className="space-y-5 max-w-md mx-auto lg:max-w-none">
      {/* TOP SECTION: Balance & Membership */}
      <div className="grid grid-cols-2 gap-3">
        {/* Balance Card */}
        <div className="rounded-2xl p-4 border border-[#D4AF37]/20 bg-gradient-to-br from-[#1a1a2e] to-[#16213e] relative overflow-hidden">
          <div className="absolute top-0 right-0 w-20 h-20 bg-[#D4AF37]/5 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="relative">
            <div className="flex items-center gap-1.5 mb-2">
              <Wallet className="h-3.5 w-3.5 text-[#D4AF37]" />
              <span className="text-[10px] uppercase tracking-wider text-[#D4AF37]/60 font-medium">
                Total Balance
              </span>
            </div>
            <div className="text-xl font-bold text-[#D4AF37]">
              ${totalBalance.toFixed(2)}
            </div>
            <div className="text-[10px] text-[#D4AF37]/40 mt-1">
              +${totalEarned.toFixed(2)} earned
            </div>
          </div>
        </div>

        {/* Membership Card */}
        <div className="rounded-2xl p-4 border border-[#D4AF37]/20 bg-gradient-to-br from-[#1a1a2e] to-[#16213e] relative overflow-hidden">
          <div
            className="absolute top-0 right-0 w-20 h-20 rounded-full -translate-y-1/2 translate-x-1/2 opacity-10"
            style={{
              backgroundColor: membershipColor[user?.membershipTier || "none"],
            }}
          />
          <div className="relative">
            <div className="flex items-center gap-1.5 mb-2">
              <Crown className="h-3.5 w-3.5 text-[#D4AF37]" />
              <span className="text-[10px] uppercase tracking-wider text-[#D4AF37]/60 font-medium">
                Membership
              </span>
            </div>
            <div
              className="text-lg font-bold capitalize"
              style={{ color: membershipColor[user?.membershipTier || "none"] }}
            >
              {user?.membershipTier || "None"}
            </div>
            <div className="text-[10px] text-[#D4AF37]/40 mt-1">
              {user?.kycStatus === "verified" ? "Verified" : "Unverified"}
            </div>
          </div>
        </div>
      </div>

      {/* 3D ACTION BUTTONS */}
      <div className="grid grid-cols-2 gap-3">
        <Button3D
          variant="gold"
          icon={ArrowDownLeft}
          onClick={() => isAuthenticated ? setDepositOpen(true) : toast({ title: "Please login first" })}
        >
          Deposit
        </Button3D>
        <Button3D
          variant="cream"
          icon={ArrowUpRight}
          onClick={() => isAuthenticated ? setWithdrawOpen(true) : toast({ title: "Please login first" })}
        >
          Withdraw
        </Button3D>
      </div>

      {/* INVESTMENT CHART */}
      <InvestmentChart />

      {/* INVESTMENT PACKAGES */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-[#D4AF37] flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Investment Packages
          </h2>
          <Link
            to="/markets"
            className="text-xs flex items-center gap-1 text-[#D4AF37]/60 hover:text-[#D4AF37] transition-colors"
          >
            View Markets <ChevronRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {packages?.map((pkg) => (
            <PackageCard
              key={pkg.id}
              pkg={{
                id: pkg.id,
                name: pkg.name,
                description: pkg.description || "",
                minAmount: pkg.minAmount.toString(),
                maxAmount: pkg.maxAmount.toString(),
                dailyReturnPercent: pkg.dailyReturnPercent.toString(),
                durationDays: pkg.durationDays,
                totalReturnPercent: pkg.totalReturnPercent.toString(),
                tier: pkg.tier,
              }}
              onInvest={handleInvest}
            />
          ))}
        </div>
      </div>

      {/* QUICK STATS */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-[#D4AF37]/10 bg-[#1a1a2e]/50 p-3 text-center">
          <Shield className="h-4 w-4 mx-auto mb-1 text-[#D4AF37]/50" />
          <div className="text-xs font-bold text-[#D4AF37]">Secure</div>
          <div className="text-[9px] text-[#D4AF37]/40">Bank Grade</div>
        </div>
        <div className="rounded-xl border border-[#D4AF37]/10 bg-[#1a1a2e]/50 p-3 text-center">
          <Clock className="h-4 w-4 mx-auto mb-1 text-[#D4AF37]/50" />
          <div className="text-xs font-bold text-[#D4AF37]">24/7</div>
          <div className="text-[9px] text-[#D4AF37]/40">Trading</div>
        </div>
        <div className="rounded-xl border border-[#D4AF37]/10 bg-[#1a1a2e]/50 p-3 text-center">
          <Percent className="h-4 w-4 mx-auto mb-1 text-[#D4AF37]/50" />
          <div className="text-xs font-bold text-[#D4AF37]">3.2%</div>
          <div className="text-[9px] text-[#D4AF37]/40">Max Daily</div>
        </div>
      </div>

      {/* Live Ticker */}
      {markets && markets.length > 0 && (
        <div className="rounded-2xl border border-[#D4AF37]/10 p-4 bg-[#1a1a2e]/50">
          <h3 className="text-xs font-medium text-[#D4AF37]/60 uppercase tracking-wider mb-3">
            Live Markets
          </h3>
          <div className="flex gap-3 overflow-x-auto pb-1">
            {markets.slice(0, 6).map((m) => (
              <Link
                key={m.symbol}
                to={`/trade/${m.symbol.replace("/", "")}`}
                className="flex-shrink-0 rounded-lg border border-[#D4AF37]/10 bg-[#0f0f1a] px-3 py-2 min-w-[100px]"
              >
                <div className="text-xs font-semibold text-[#D4AF37]">{m.symbol}</div>
                <div className="text-[10px] text-white/70">{m.bid?.toFixed(4)}</div>
                <div
                  className={`text-[10px] font-medium ${
                    (m.change24h ?? 0) >= 0 ? "text-green-400" : "text-red-400"
                  }`}
                >
                  {(m.change24h ?? 0) >= 0 ? "+" : ""}
                  {m.change24h?.toFixed(2)}%
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Modals */}
      <ActionModal open={depositOpen} onClose={() => setDepositOpen(false)} type="deposit" />
      <ActionModal open={withdrawOpen} onClose={() => setWithdrawOpen(false)} type="withdraw" />
      {selectedPkg && (
        <InvestModal
          open={investOpen}
          onClose={() => setInvestOpen(false)}
          pkgId={selectedPkg.id}
          minAmount={selectedPkg.minAmount}
        />
      )}
    </div>
  );
}
