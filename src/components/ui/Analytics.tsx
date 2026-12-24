"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { GA_ID, cleanUrl, gaEnabled, isPrivatePage, track } from "@/lib/analytics";

type GtagWindow = Window & { dataLayer: unknown[]; gtag?: (...args: unknown[]) => void };

let previousPage = "";

/** Creates the gtag queue and loads Google's script; events sent before it has loaded wait in the queue. */
function startGtag() {
  const w = window as unknown as GtagWindow;
  w.dataLayer = w.dataLayer || [];
  // Google's script only understands the real `arguments` object, not an array.
  w.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    w.dataLayer.push(arguments);
  };
  w.gtag("js", new Date());
  w.gtag("set", { page_location: cleanUrl(window.location.href), page_referrer: cleanReferrer() });
  w.gtag("config", GA_ID);
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(script);
}

function cleanReferrer() {
  try {
    return document.referrer ? cleanUrl(document.referrer) : "";
  } catch {
    return "";
  }
}

/**
 * Google's script always counts the page it starts on, with that page's raw address (it ignores
 * send_page_view: false). So it isn't started on private pages, and only later pages are counted here,
 * with a cleaned address. In the GA admin, "Page changes based on browser history events" must stay off
 * or those would count twice.
 *
 * Loads Google Analytics and reports page views and WhatsApp clicks. */
export default function Analytics() {
  const pathname = usePathname();

  useEffect(() => {
    if (!gaEnabled()) return;
    const page = cleanUrl(window.location.href);
    const { gtag } = window as unknown as GtagWindow;
    if (!gtag) {
      if (isPrivatePage(window.location.href)) return;
      startGtag();
      previousPage = page;
      return;
    }
    gtag("set", { page_location: page, page_referrer: previousPage || cleanReferrer() });
    previousPage = page;
    // Let Next update <title> first.
    const timer = setTimeout(() => track("page_view", { page_title: document.title }), 50);
    return () => clearTimeout(timer);
  }, [pathname]);

  useEffect(() => {
    if (!gaEnabled()) return;
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.("a[href*='wa.me/']");
      if (link) track("whatsapp_click", { link_text: link.textContent?.trim().slice(0, 80) });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
