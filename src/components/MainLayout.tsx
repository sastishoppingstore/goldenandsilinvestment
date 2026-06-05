import { Link, useLocation, useNavigate } from "react-router";
import { useBranding } from "@/contexts/BrandingContext";
import { useAuth } from "@/hooks/useAuth";
import { useState } from "react";
import {
  BarChart3,
  Briefcase,
  Home,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Shield,
  TrendingUp,
  User,
  Wallet,
  X,
  Crown,
} from "lucide-react";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const { branding } = useBranding();
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isAdmin = user?.role === "admin";

  const navLinks = [
    { path: "/", label: "Home", icon: Home },
    { path: "/markets", label: "Markets", icon: BarChart3 },
    ...(isAuthenticated
      ? [
          { path: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
          { path: "/trade/EURUSD", label: "Trade", icon: TrendingUp },
          { path: "/wallet", label: "Wallet", icon: Wallet },
          { path: "/orders", label: "Orders", icon: Briefcase },
          { path: "/profile", label: "Profile", icon: User },
        ]
      : []),
    ...(isAdmin ? [{ path: "/admin", label: "Admin", icon: Shield }] : []),
  ];

  // Bottom nav: show 5 most important links
  const bottomLinks = [
    { path: "/", label: "Home", icon: Home },
    { path: "/markets", label: "Markets", icon: BarChart3 },
    ...(isAuthenticated
      ? [
          { path: "/trade/EURUSD", label: "Trade", icon: TrendingUp },
          { path: "/wallet", label: "Wallet", icon: Wallet },
          { path: "/profile", label: "Profile", icon: User },
        ]
      : [{ path: "/login", label: "Login", icon: LogIn }]),
  ].slice(0, 5);

  return (
    <div className="min-h-screen pb-16 md:pb-0" style={{ background: "#fdf6ec" }}>
      {/* Top Navigation */}
      <nav
        className="sticky top-0 z-50 border-b backdrop-blur-md"
        style={{
          background: "linear-gradient(135deg, #e88200 0%, #D4AF37 100%)",
          borderColor: "#c97000",
        }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg font-bold text-white text-lg bg-white/20">
                {branding.siteName.charAt(0)}
              </div>
              <span className="text-xl font-bold tracking-tight text-white">
                {branding.siteName}
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const isActive = location.pathname === link.path;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                      isActive
                        ? "bg-white/25 text-white"
                        : "text-white/80 hover:bg-white/15 hover:text-white"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {link.label}
                  </Link>
                );
              })}
            </div>

            {/* Auth Buttons */}
            <div className="hidden md:flex items-center gap-3">
              {isAuthenticated ? (
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/15 border border-white/20">
                    <Crown className="h-3.5 w-3.5 text-white" />
                    <span className="text-xs text-white capitalize">
                      {user?.membershipTier || "Member"}
                    </span>
                  </div>
                  <span className="text-sm text-white/80">{user?.name || user?.email}</span>
                  <button
                    onClick={logout}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-white/80 hover:text-white hover:bg-white/15 transition-colors"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <Link
                  to="/login"
                  className="flex items-center gap-1.5 px-5 py-2 rounded-lg text-sm font-bold text-[#e88200] bg-white hover:bg-white/90 transition-all"
                  style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.15)" }}
                >
                  <LogIn className="h-4 w-4" />
                  Login
                </Link>
              )}
            </div>

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg text-white/80 hover:text-white hover:bg-white/15 transition-colors"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile dropdown menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/20">
            <div className="px-4 py-3 space-y-1 bg-[#e88200]/95">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const isActive = location.pathname === link.path;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-white/25 text-white"
                        : "text-white/80 hover:bg-white/15 hover:text-white"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {link.label}
                  </Link>
                );
              })}
              {isAuthenticated ? (
                <button
                  onClick={() => { setMobileMenuOpen(false); logout(); }}
                  className="flex w-full items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-white/80 hover:text-white hover:bg-white/15 transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-bold text-[#e88200] bg-white"
                >
                  <LogIn className="h-4 w-4" />
                  Login
                </Link>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Main content */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        {children}
      </main>

      {/* Footer - desktop only */}
      <footer className="hidden md:block border-t mt-auto" style={{ borderColor: "#e8c88040" }}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div
                className="flex h-6 w-6 items-center justify-center rounded text-xs font-bold text-white"
                style={{ background: "linear-gradient(135deg, #e88200, #D4AF37)" }}
              >
                {branding.siteName.charAt(0)}
              </div>
              <span className="text-sm font-medium text-[#e88200]">{branding.siteName}</span>
            </div>
            <div className="flex items-center gap-4 text-xs text-[#a06020]">
              <span>{branding.contactEmail}</span>
              <span>{branding.supportPhone}</span>
            </div>
            <p className="text-xs text-[#c09050]">
              &copy; {new Date().getFullYear()} {branding.siteName}. All rights reserved.
            </p>
          </div>
        </div>
      </footer>

      {/* Bottom Navigation - mobile only */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-50 md:hidden border-t"
        style={{
          background: "linear-gradient(135deg, #e88200 0%, #D4AF37 100%)",
          borderColor: "#c97000",
        }}
      >
        <div className="flex items-center justify-around px-2 py-2">
          {bottomLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                className="flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg transition-all"
              >
                <div
                  className={`p-1.5 rounded-lg transition-all ${
                    isActive ? "bg-white/30" : ""
                  }`}
                >
                  <Icon
                    className={`h-5 w-5 ${isActive ? "text-white" : "text-white/70"}`}
                  />
                </div>
                <span
                  className={`text-[10px] font-medium ${
                    isActive ? "text-white" : "text-white/70"
                  }`}
                >
                  {link.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
