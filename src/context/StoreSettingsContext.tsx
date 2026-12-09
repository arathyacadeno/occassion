"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { DEFAULT_CONTACT_SETTINGS } from "@/lib/contactSettings";

export interface StoreSettings {
  store_name: string;
  store_tagline: string;
  store_logo: string;
  header_logo: string;
  footer_logo: string;
  store_favicon: string;
  brand_description: string;
  primary_color: string;
  secondary_color: string;
  store_phone: string;
  store_whatsapp: string;
  store_email: string;
  store_address: string;
  opening_hours: string;
  contact_page_heading: string;
  contact_page_description: string;
  contact_map_url: string;
  contact_address: string;
  contact_phone: string;
  contact_whatsapp: string;
  contact_email: string;
  contact_working_hours: string;
  currency_symbol: string;
  [key: string]: string | undefined;
}

const defaultSettings: StoreSettings = {
  store_name: "Occasions",
  store_tagline: "Luxury Florist & Celebration Atelier",
  store_logo: "/images/occasions-logo.png",
  header_logo: "/images/occasions-logo.png",
  footer_logo: "/images/occasions-logo.png",
  store_favicon: "",
  brand_description: "Looking for a flower shop in Calicut? Explore beautiful flower bouquets, fresh flower baskets, cakes and gifts with Occasions. Order online for special occasions.",
  primary_color: "#be185d",
  secondary_color: "#831843",
  store_phone: "",
  store_whatsapp: "",
  store_email: "occassions.flowers@gmail.com",
  store_address: "Mavoor Road, Kozhikode (Calicut), Kerala 673004",
  opening_hours: "Monday — Saturday: 09:00 AM — 6:30 PM\nSunday: 08:00 AM — 10:00 AM",
  ...DEFAULT_CONTACT_SETTINGS,
  currency_symbol: "₹",
  show_ifa_membership: "true",
};

interface StoreSettingsContextType {
  settings: StoreSettings;
  loading: boolean;
  refreshSettings: () => Promise<void>;
  updateLocalSettings: (newSettings: Partial<StoreSettings>) => void;
}

const StoreSettingsContext = createContext<StoreSettingsContextType>({
  settings: defaultSettings,
  loading: false,
  refreshSettings: async () => {},
  updateLocalSettings: () => {},
});

export function StoreSettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<StoreSettings>(defaultSettings);
  const [loading, setLoading] = useState(true);

  const fetchSettings = useCallback(async () => {
    try {
      const res = await fetch(`/api/settings?_t=${Date.now()}`, { cache: "no-store" });
      const data = await res.json();
      if (data.success && data.settings) {
        setSettings((prev) => ({
          ...prev,
          ...data.settings,
        }));
      }
    } catch (err) {
      console.warn("Failed to fetch store settings, using defaults", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
    if (typeof window === "undefined") return;
    const onUpdated = () => fetchSettings();
    const onStorage = (e: StorageEvent) => {
      if (e.key === "occasions_settings_updated") fetchSettings();
    };
    window.addEventListener("occasions:settings-updated", onUpdated);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("occasions:settings-updated", onUpdated);
      window.removeEventListener("storage", onStorage);
    };
  }, [fetchSettings]);

  // Dynamically apply primary/secondary colors and favicon
  useEffect(() => {
    if (typeof document !== "undefined") {
      // Dynamic colors
      if (settings.primary_color) {
        document.documentElement.style.setProperty("--brand-primary", settings.primary_color);
        document.documentElement.style.setProperty("--color-rose-dark", settings.primary_color);
        document.documentElement.style.setProperty("--color-rose", settings.primary_color);
        document.documentElement.style.setProperty("--color-gold", settings.primary_color);
      }
      if (settings.secondary_color) {
        document.documentElement.style.setProperty("--brand-secondary", settings.secondary_color);
      }

      // Dynamic favicon (browser tabs, bookmarks, and mobile shortcuts)
      if (settings.store_favicon && settings.store_favicon !== "/favicon.ico") {
        try {
          const existingIcons = document.querySelectorAll(
            "link[rel='icon'], link[rel='shortcut icon'], link[rel='apple-touch-icon']"
          );
          if (existingIcons.length > 0) {
            existingIcons.forEach((el) => {
              (el as HTMLLinkElement).href = settings.store_favicon;
            });
          }
          const ensureLink = (id: string, rel: string) => {
            const existingByRel = document.querySelector(`link[rel='${rel}']`) as HTMLLinkElement | null;
            if (existingByRel) {
              existingByRel.href = settings.store_favicon;
              return;
            }
            let link = document.getElementById(id) as HTMLLinkElement | null;
            if (!link) {
              link = document.createElement("link");
              link.id = id;
              link.rel = rel;
              document.head.appendChild(link);
            }
            link.href = settings.store_favicon;
          };
          ensureLink("dynamic-favicon", "icon");
          ensureLink("dynamic-shortcut-icon", "shortcut icon");
          ensureLink("dynamic-apple-touch-icon", "apple-touch-icon");
        } catch (e) {
          console.warn("Could not update dynamic favicon:", e);
        }
      }
    }
  }, [settings.primary_color, settings.secondary_color, settings.store_favicon]);

  const updateLocalSettings = useCallback((newSettings: Partial<StoreSettings>) => {
    setSettings((prev) => ({
      ...prev,
      ...newSettings,
    }));
  }, []);

  return (
    <StoreSettingsContext.Provider
      value={{
        settings,
        loading,
        refreshSettings: fetchSettings,
        updateLocalSettings,
      }}
    >
      {children}
    </StoreSettingsContext.Provider>
  );
}

export function useStoreSettings() {
  return useContext(StoreSettingsContext);
}
