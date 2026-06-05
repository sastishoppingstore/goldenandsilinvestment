import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { trpc } from "@/providers/trpc";

export interface BrandingSettings {
  siteName: string;
  logoUrl: string;
  faviconUrl: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  contactEmail: string;
  supportPhone: string;
  defaultCurrency: string;
  minDeposit: string;
  maxLeverage: string;
}

const defaultBranding: BrandingSettings = {
  siteName: "W-FX",
  logoUrl: "/logo.svg",
  faviconUrl: "/favicon.ico",
  primaryColor: "#D4AF37",
  secondaryColor: "#1a1a2e",
  accentColor: "#C9A84C",
  contactEmail: "support@w-fx.com",
  supportPhone: "+1-800-WFX-TRADE",
  defaultCurrency: "USD",
  minDeposit: "10",
  maxLeverage: "500",
};

interface BrandingContextValue {
  branding: BrandingSettings;
  isLoading: boolean;
}

const BrandingContext = createContext<BrandingContextValue>({
  branding: defaultBranding,
  isLoading: true,
});

export function BrandingProvider({ children }: { children: ReactNode }) {
  const [branding, setBranding] = useState<BrandingSettings>(defaultBranding);

  const { data, isLoading } = trpc.settings.public.useQuery(undefined, {
    staleTime: 1000 * 60 * 5,
    retry: 3,
  });

  useEffect(() => {
    if (data) {
      setBranding(data);
      document.documentElement.style.setProperty("--primary-color", data.primaryColor);
      document.documentElement.style.setProperty("--secondary-color", data.secondaryColor);
      document.documentElement.style.setProperty("--accent-color", data.accentColor);
      const link = document.querySelector("link[rel*='icon']") as HTMLLinkElement | null;
      if (link) link.href = data.faviconUrl;
      document.title = data.siteName;
    }
  }, [data]);

  return (
    <BrandingContext.Provider value={{ branding, isLoading }}>
      {children}
    </BrandingContext.Provider>
  );
}

export function useBranding() {
  return useContext(BrandingContext);
}
