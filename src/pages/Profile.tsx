import { useState } from "react";
import { trpc } from "@/providers/trpc";
import { useAuth } from "@/hooks/useAuth";
import { Badge } from "@/components/ui/badge";
import {
  User,
  Shield,
  Clock,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Mail,
  Phone,
  Globe,
} from "lucide-react";

export default function Profile() {
  const { user, isLoading } = useAuth();

  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [country, setCountry] = useState(user?.country ?? "");

  const kycSteps = [
    { label: "Identity Document", status: user?.kycStatus === "verified" ? "complete" : "pending" },
    { label: "Proof of Address", status: user?.kycStatus === "verified" ? "complete" : "pending" },
    { label: "Selfie Verification", status: user?.kycStatus === "verified" ? "complete" : "pending" },
  ];

  const kycStatusIcon = () => {
    switch (user?.kycStatus) {
      case "verified": return <CheckCircle2 className="h-5 w-5 text-green-400" />;
      case "rejected": return <XCircle className="h-5 w-5 text-red-400" />;
      default: return <AlertCircle className="h-5 w-5 text-yellow-400" />;
    }
  };

  if (isLoading) return <div className="flex items-center justify-center h-64"><div className="animate-spin h-8 w-8 border-4 border-[#D4AF37] border-t-transparent rounded-full" /></div>;
  if (!user) return <div className="text-center py-16"><User className="h-12 w-12 mx-auto mb-4 opacity-50 text-[#D4AF37]" /><h2 className="text-xl font-semibold mb-2 text-[#D4AF37]">Not Authenticated</h2><p className="text-[#D4AF37]/40">Please login to view your profile</p></div>;

  return (
    <div className="space-y-6 max-w-2xl mx-auto lg:max-w-none">
      <div>
        <h1 className="text-3xl font-bold" style={{ background: "linear-gradient(135deg, #D4AF37, #F0E68C)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Profile</h1>
        <p className="text-[#D4AF37]/40 mt-1">Manage your account and verification</p>
      </div>

      {/* Account Card */}
      <div className="rounded-xl border border-[#D4AF37]/10 p-5 bg-gradient-to-br from-[#1a1a2e]/80 to-[#16213e]/80">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full text-2xl font-bold text-[#1a1a2e]" style={{ background: "linear-gradient(135deg, #D4AF37, #C9A84C)" }}>{user.name?.charAt(0)?.toUpperCase() || "U"}</div>
          <div className="flex-1">
            <h2 className="text-lg font-semibold text-[#D4AF37]">{user.name || "Trader"}</h2>
            <div className="flex items-center gap-3 mt-1 text-sm text-[#D4AF37]/40"><Mail className="h-3.5 w-3.5" />{user.email || "No email"}</div>
            <div className="flex items-center gap-2 mt-2">
              <Badge variant={user.status === "active" ? "default" : "destructive"} className="text-xs">{user.status}</Badge>
              <Badge variant="outline" className="text-xs capitalize border-[#D4AF37]/20 text-[#D4AF37]">{user.role}</Badge>
            </div>
          </div>
        </div>
      </div>

      {/* Personal Info */}
      <div className="rounded-xl border border-[#D4AF37]/10 p-5 space-y-4 bg-gradient-to-br from-[#1a1a2e]/80 to-[#16213e]/80">
        <h3 className="font-semibold flex items-center gap-2 text-[#D4AF37]"><User className="h-4 w-4" />Personal Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5"><label className="text-sm text-[#D4AF37]/60">Name</label><input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className="w-full px-3 py-2 rounded-lg bg-[#D4AF37]/5 border border-[#D4AF37]/20 text-white focus:outline-none focus:border-[#D4AF37]/40" /></div>
          <div className="space-y-1.5"><label className="text-sm text-[#D4AF37]/60">Email</label><input value={user.email ?? ""} disabled className="w-full px-3 py-2 rounded-lg bg-[#D4AF37]/5 border border-[#D4AF37]/10 text-[#D4AF37]/40" /></div>
          <div className="space-y-1.5"><label className="text-sm text-[#D4AF37]/60 flex items-center gap-1"><Phone className="h-3 w-3" />Phone</label><input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1-234-567-8900" className="w-full px-3 py-2 rounded-lg bg-[#D4AF37]/5 border border-[#D4AF37]/20 text-white focus:outline-none focus:border-[#D4AF37]/40" /></div>
          <div className="space-y-1.5"><label className="text-sm text-[#D4AF37]/60 flex items-center gap-1"><Globe className="h-3 w-3" />Country</label><input value={country} onChange={(e) => setCountry(e.target.value)} placeholder="United States" className="w-full px-3 py-2 rounded-lg bg-[#D4AF37]/5 border border-[#D4AF37]/20 text-white focus:outline-none focus:border-[#D4AF37]/40" /></div>
        </div>
        <button className="px-5 py-2 rounded-xl font-bold text-sm text-[#1a1a2e] bg-gradient-to-r from-[#D4AF37] to-[#C9A84C] hover:opacity-90 transition-opacity">Save Changes</button>
      </div>

      {/* KYC */}
      <div className="rounded-xl border border-[#D4AF37]/10 p-5 space-y-4 bg-gradient-to-br from-[#1a1a2e]/80 to-[#16213e]/80">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold flex items-center gap-2 text-[#D4AF37]"><Shield className="h-4 w-4" />KYC Verification</h3>
          <div className="flex items-center gap-2">{kycStatusIcon()}<Badge variant={user.kycStatus === "verified" ? "default" : user.kycStatus === "rejected" ? "destructive" : "secondary"} className="text-xs capitalize">{user.kycStatus}</Badge></div>
        </div>
        <div className="space-y-3">
          {kycSteps.map((step, i) => (
            <div key={i} className="flex items-center gap-3 p-3 rounded-lg border border-[#D4AF37]/10">
              <div className={`flex h-8 w-8 items-center justify-center rounded-full ${step.status === "complete" ? "bg-green-400/10 text-green-400" : "bg-yellow-400/10 text-yellow-400"}`}>{step.status === "complete" ? <CheckCircle2 className="h-4 w-4" /> : <Clock className="h-4 w-4" />}</div>
              <div className="flex-1"><p className="text-sm font-medium text-[#D4AF37]/80">{step.label}</p><p className="text-xs text-[#D4AF37]/40 capitalize">{step.status}</p></div>
            </div>
          ))}
        </div>
      </div>

      {/* Security */}
      <div className="rounded-xl border border-[#D4AF37]/10 p-5 space-y-4 bg-gradient-to-br from-[#1a1a2e]/80 to-[#16213e]/80">
        <h3 className="font-semibold flex items-center gap-2 text-[#D4AF37]"><Shield className="h-4 w-4" />Security Settings</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 rounded-lg border border-[#D4AF37]/10">
            <div><p className="text-sm font-medium text-[#D4AF37]/80">Two-Factor Authentication</p><p className="text-xs text-[#D4AF37]/40">Add extra security</p></div>
            <Badge variant={user.twoFactorEnabled ? "default" : "outline"} className="text-xs">{user.twoFactorEnabled ? "Enabled" : "Disabled"}</Badge>
          </div>
        </div>
      </div>
    </div>
  );
}
