/**
 * Google Analytics 4, owned by admin@vistaaram.in. The measurement ID is public (every visitor's browser
 * sees it), so it lives here. Only visits to the real shop address count: local development, staging and
 * *.vercel.app copies send nothing.
 */
import { IS_STAGING, SITE_URL } from "./site";

export const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "G-S5S10EMDFL";
const SHOP_HOST = new URL(SITE_URL).hostname.replace(/^www\./, "");

export function gaEnabled() {
  if (typeof window === "undefined" || IS_STAGING || process.env.NODE_ENV !== "production") return false;
  return window.location.hostname.replace(/^www\./, "") === SHOP_HOST;
}

type GtagWindow = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };

export interface AnalyticsItem {
  item_id: string;
  item_name: string;
  price: number;
  quantity: number;
}

export function track(event: string, params: Record<string, unknown> = {}) {
  if (!gaEnabled()) return;
  (window as GtagWindow).gtag?.("event", event, params);
}

/** Ecommerce event in rupees. `value` defaults to the sum of the items. */
export function trackItems(event: string, items: AnalyticsItem[], params: Record<string, unknown> = {}) {
  const value = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  track(event, { currency: "INR", value, items, ...params });
}

/** Query parameters worth keeping: campaign tags and ad click IDs. Everything else (reset tokens, emails) is dropped. */
const KEPT_PARAMS = /^(utm_[a-z_]+|gclid|gbraid|wbraid|fbclid)$/;

/** Addresses that carry an order ID, a login code or a password-reset link. */
export function isPrivatePage(href: string) {
  const url = new URL(href);
  return (
    url.pathname.startsWith("/auth/") ||
    new URL(cleanUrl(href)).pathname !== url.pathname ||
    ["token", "email", "code", "state"].some((k) => url.searchParams.has(k))
  );
}

/** A page address with order IDs and private query parameters taken out. */
export function cleanUrl(href: string) {
  const url = new URL(href);
  const path = url.pathname
    .replace(/^\/order\/confirmed\/.+/, "/order/confirmed")
    .replace(/^\/account\/orders\/transfer\/.+/, "/account/orders/transfer")
    .replace(/^\/account\/orders\/(?!transfer).+/, "/account/orders/detail");
  const query = new URLSearchParams([...url.searchParams].filter(([k]) => KEPT_PARAMS.test(k))).toString();
  return url.origin + path + (query ? `?${query}` : "");
}
