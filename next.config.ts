import type { NextConfig } from "next";

/**
 * Addresses from the old WordPress shop at vistaaram.in, so existing links and search results keep working.
 * permanent: false where the old page has no real equivalent yet and the target may change.
 */
const oldSiteRedirects = [
  { source: "/about-vistaaram", destination: "/story", permanent: true },
  { source: "/about", destination: "/story", permanent: true },
  { source: "/contact-vistaaram", destination: "/contact", permanent: true },
  { source: "/my-account/:path*", destination: "/account", permanent: true },
  { source: "/privacy-policy", destination: "/privacy", permanent: true },
  { source: "/return-refund-policy", destination: "/returns", permanent: true },
  { source: "/shipping-delivery-policy", destination: "/shipping", permanent: true },
  { source: "/terms-conditions", destination: "/terms", permanent: true },
  { source: "/product-category/:path*", destination: "/shop", permanent: true },
  { source: "/product-tag/:path*", destination: "/shop", permanent: true },
  { source: "/product/hawan-cup-holder-metal", destination: "/shop", permanent: false },
  { source: "/product/vistaaram-pavitra-gangajal", destination: "/shop", permanent: false },
  { source: "/scan-landing-page", destination: "/", permanent: false },
];

const nextConfig: NextConfig = {
  // Lets phones/tablets on the same Wi-Fi load the dev server (e.g. http://192.168.0.108:3000).
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*"],
  redirects: () => oldSiteRedirects,
  images: {
    // Local development only: photos come from the Medusa running on this computer.
    dangerouslyAllowLocalIP: /^https?:\/\/(localhost|127\.)/.test(process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL ?? "http://localhost:9000"),
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
      },
      {
        protocol: "http",
        hostname: "127.0.0.1",
      },
      // Product images stored on the Medusa server itself (local file storage, served at /static).
      ...backendImageHost(),
      {
        // Product images uploaded through Medusa to Oracle Object Storage.
        protocol: "https",
        hostname: "**.oraclecloud.com",
      },
    ],
  },
};

export default nextConfig;

/** Allows next/image to load files from the Medusa backend's own host (e.g. https://api.vistaaram.in/static/...). */
function backendImageHost(): { protocol: "https"; hostname: string }[] {
  try {
    const url = new URL(process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL ?? "");
    return url.protocol === "https:" ? [{ protocol: "https", hostname: url.hostname }] : [];
  } catch {
    return [];
  }
}
