import { useState } from "react";
import { Link } from "react-router";
import { trpc } from "@/providers/trpc";
import { useAuth } from "@/hooks/useAuth";
import { useBranding } from "@/contexts/BrandingContext";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  Plus,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from "lucide-react";

export default function WalletPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const utils = trpc.useUtils();

  const { data: wallets, isLoading } = trpc.wallet.list.useQuery(undefined, { enabled: !!user });
  const { data: transactions } = trpc.wallet.transactions.useQuery(undefined, { enabled: !!user });

  const createWallet = trpc.wallet.getOrCreate.useMutation({
    onSuccess: () => { utils.wallet.list.invalidate(); toast({ title: "Wallet created" }); },
  });

  const deposit = trpc.wallet.deposit.useMutation({
    onSuccess: () => { utils.wallet.transactions.invalidate(); toast({ title: "Deposit request submitted" }); setDepositOpen(false); },
  });

  const withdraw = trpc.wallet.withdraw.useMutation({
    onSuccess: () => { utils.wallet.transactions.invalidate(); toast({ title: "Withdrawal request submitted" }); setWithdrawOpen(false); },
  });

  const [depositOpen, setDepositOpen] = useState(false);
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [depositAmount, setDepositAmount] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [selectedCurrency, setSelectedCurrency] = useState("USD");

  const currencies = ["USD", "EUR", "GBP", "JPY", "BTC", "ETH", "USDT"];

  const statusIcon = (status: string) => {
    switch (status) {
      case "completed": return <CheckCircle2 className="h-4 w-4 text-green-400" />;
      case "failed": return <XCircle className="h-4 w-4 text-red-400" />;
      case "pending": return <Clock className="h-4 w-4 text-yellow-400" />;
      default: return <AlertCircle className="h-4 w-4 text-gray-400" />;
    }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto lg:max-w-none">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold" style={{ background: "linear-gradient(135deg, #D4AF37, #F0E68C)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Wallet</h1>
          <p className="text-[#D4AF37]/40 mt-1">Manage your funds and transactions</p>
        </div>
        <button onClick={() => setDepositOpen(true)} className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-[#1a1a2e] bg-gradient-to-r from-[#D4AF37] to-[#C9A84C] hover:opacity-90 transition-opacity shadow-lg shadow-[#D4AF37]/20">
          <Plus className="h-4 w-4" /> Deposit
        </button>
      </div>

      {/* Wallet Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {isLoading ? Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="rounded-xl border border-[#D4AF37]/10 p-5 animate-pulse bg-[#1a1a2e]/50"><div className="h-4 bg-[#D4AF37]/10 rounded w-1/4 mb-3" /><div className="h-8 bg-[#D4AF37]/10 rounded w-1/2" /></div>
        )) : wallets && wallets.length > 0 ? wallets.map((w) => (
          <div key={w.id} className="rounded-xl border border-[#D4AF37]/10 p-5 bg-gradient-to-br from-[#1a1a2e]/80 to-[#16213e]/80">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-[#D4AF37]/60">{w.currency}</span>
              <Wallet className="h-4 w-4 text-[#D4AF37]/30" />
            </div>
            <div className="text-2xl font-bold text-[#D4AF37]">{parseFloat(w.balance.toString()).toFixed(4)}</div>
            <div className="text-xs text-[#D4AF37]/40 mt-1">Available: {(parseFloat(w.balance.toString()) - parseFloat(w.lockedBalance.toString())).toFixed(4)}</div>
          </div>
        )) : <div className="col-span-full rounded-xl border border-dashed border-[#D4AF37]/20 p-8 text-center text-[#D4AF37]/40"><Wallet className="h-8 w-8 mx-auto mb-3 opacity-50" /><p>No wallets yet</p></div>}

        {/* Create New */}
        <div className="rounded-xl border border-dashed border-[#D4AF37]/20 p-5 flex flex-col items-center justify-center gap-3 bg-[#1a1a2e]/30">
          <p className="text-sm text-[#D4AF37]/40">New Wallet</p>
          <select onChange={(e) => e.target.value && createWallet.mutate({ currency: e.target.value })} className="px-3 py-2 rounded-lg bg-[#1a1a2e] border border-[#D4AF37]/20 text-[#D4AF37] text-sm">
            <option value="">Select currency</option>
            {currencies.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      {/* Transaction History */}
      <div className="rounded-xl border border-[#D4AF37]/10 bg-gradient-to-br from-[#1a1a2e]/50 to-[#16213e]/50">
        <div className="p-4 border-b border-[#D4AF37]/10"><h2 className="font-semibold text-[#D4AF37]">Transaction History</h2></div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-[#D4AF37]/10 bg-[#D4AF37]/5">
              <th className="px-4 py-3 text-left text-[#D4AF37]/60">Type</th>
              <th className="px-4 py-3 text-right text-[#D4AF37]/60">Amount</th>
              <th className="px-4 py-3 text-right text-[#D4AF37]/60">Fee</th>
              <th className="px-4 py-3 text-left text-[#D4AF37]/60">Method</th>
              <th className="px-4 py-3 text-left text-[#D4AF37]/60">Status</th>
              <th className="px-4 py-3 text-left text-[#D4AF37]/60">Date</th>
            </tr></thead>
            <tbody>
              {transactions && transactions.length > 0 ? transactions.map((tx) => (
                <tr key={tx.id} className="border-b border-[#D4AF37]/5 hover:bg-[#D4AF37]/5">
                  <td className="px-4 py-3 capitalize">
                    <span className={`inline-flex items-center gap-1 ${tx.type === "deposit" ? "text-green-400" : "text-red-400"}`}>
                      {tx.type === "deposit" ? <ArrowDownLeft className="h-3.5 w-3.5" /> : <ArrowUpRight className="h-3.5 w-3.5" />}
                      {tx.type}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-white">{parseFloat(tx.amount.toString()).toFixed(4)}</td>
                  <td className="px-4 py-3 text-right text-[#D4AF37]/40">{parseFloat(tx.fee.toString()).toFixed(4)}</td>
                  <td className="px-4 py-3 capitalize text-[#D4AF37]/60">{tx.method.replace("_", " ")}</td>
                  <td className="px-4 py-3"><Badge variant={tx.status === "completed" ? "default" : tx.status === "pending" ? "outline" : "destructive"} className="text-xs flex items-center gap-1 w-fit">{statusIcon(tx.status)}{tx.status}</Badge></td>
                  <td className="px-4 py-3 text-[#D4AF37]/40">{tx.createdAt ? new Date(tx.createdAt).toLocaleDateString() : "-"}</td>
                </tr>
              )) : <tr><td colSpan={6} className="px-4 py-8 text-center text-[#D4AF37]/40">No transactions yet</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {/* Deposit Modal */}
      {depositOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-gradient-to-b from-[#1a1a2e] to-[#0f0f1a] w-full max-w-md rounded-2xl border border-[#D4AF37]/20 p-6 space-y-4">
            <h2 className="text-xl font-bold text-[#D4AF37]">Deposit {selectedCurrency}</h2>
            <div className="space-y-3">
              <Label className="text-[#D4AF37]/60">Currency</Label>
              <select value={selectedCurrency} onChange={(e) => setSelectedCurrency(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-[#D4AF37]/5 border border-[#D4AF37]/20 text-white">
                {currencies.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="space-y-3">
              <Label className="text-[#D4AF37]/60">Amount</Label>
              <Input type="number" value={depositAmount} onChange={(e) => setDepositAmount(e.target.value)} placeholder="0.00" className="bg-[#D4AF37]/5 border-[#D4AF37]/20 text-white" />
            </div>
            <div className="flex gap-3">
              <button onClick={() => setDepositOpen(false)} className="flex-1 py-2.5 rounded-lg border border-[#D4AF37]/20 font-medium text-[#D4AF37] hover:bg-[#D4AF37]/5">Cancel</button>
              <button onClick={() => deposit.mutate({ currency: selectedCurrency, amount: depositAmount, method: "crypto" })} disabled={!depositAmount || deposit.isPending} className="flex-1 py-2.5 rounded-lg font-bold text-[#1a1a2e] bg-gradient-to-r from-[#D4AF37] to-[#C9A84C] disabled:opacity-50">{deposit.isPending ? "Processing..." : "Deposit"}</button>
            </div>
          </div>
        </div>
      )}

      {/* Withdraw Modal */}
      {withdrawOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-gradient-to-b from-[#1a1a2e] to-[#0f0f1a] w-full max-w-md rounded-2xl border border-[#D4AF37]/20 p-6 space-y-4">
            <h2 className="text-xl font-bold text-[#D4AF37]">Withdraw {selectedCurrency}</h2>
            <div className="space-y-3">
              <Label className="text-[#D4AF37]/60">Currency</Label>
              <select value={selectedCurrency} onChange={(e) => setSelectedCurrency(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-[#D4AF37]/5 border border-[#D4AF37]/20 text-white">
                {currencies.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="space-y-3">
              <Label className="text-[#D4AF37]/60">Amount</Label>
              <Input type="number" value={withdrawAmount} onChange={(e) => setWithdrawAmount(e.target.value)} placeholder="0.00" className="bg-[#D4AF37]/5 border-[#D4AF37]/20 text-white" />
            </div>
            <div className="flex gap-3">
              <button onClick={() => setWithdrawOpen(false)} className="flex-1 py-2.5 rounded-lg border border-[#D4AF37]/20 font-medium text-[#D4AF37] hover:bg-[#D4AF37]/5">Cancel</button>
              <button onClick={() => withdraw.mutate({ currency: selectedCurrency, amount: withdrawAmount, method: "crypto" })} disabled={!withdrawAmount || withdraw.isPending} className="flex-1 py-2.5 rounded-lg font-bold text-[#1a1a2e] bg-gradient-to-r from-[#D4AF37] to-[#C9A84C] disabled:opacity-50">{withdraw.isPending ? "Processing..." : "Withdraw"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
