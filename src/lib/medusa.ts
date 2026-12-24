import Medusa from "@medusajs/js-sdk"

const CONFIGURED_BACKEND_URL =
  process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || "http://localhost:9000"

const LOOPBACK = /^(localhost|127\.0\.0\.1)$/

/**
 * In local development the backend URL is localhost, which a phone on the same Wi-Fi can't
 * reach. When the page itself was opened via a LAN address (e.g. 192.168.0.108:3000), point
 * the API at that host instead. Production backend URLs are never rewritten.
 */
function resolveBackendUrl() {
  if (typeof window === "undefined") return CONFIGURED_BACKEND_URL
  const configured = new URL(CONFIGURED_BACKEND_URL)
  const pageHost = window.location.hostname
  if (!LOOPBACK.test(configured.hostname) || LOOPBACK.test(pageHost)) return CONFIGURED_BACKEND_URL
  configured.hostname = pageHost
  return configured.origin
}

export const MEDUSA_BACKEND_URL = resolveBackendUrl()

export const MEDUSA_PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY ||
  "pk_0dbc551000c77770a5ea227dc2ca85e371e9d5e699efc6c9502b808db49f1fb6"

// IDs differ per database. Production values come from the backend script
// `npx medusa exec ./src/scripts/print-storefront-env.ts`; the defaults are the local dev database.
export const INDIA_REGION_ID =
  process.env.NEXT_PUBLIC_MEDUSA_REGION_ID || "reg_01M4T777DJJSBC5PNVXPDK98WN"

/** Variant IDs for the products saved in the code (src/data/products.json), by SKU. Live ones come from Medusa. */
export const VARIANT_IDS: Record<string, string | undefined> = {
  "VIST-SAMB-1": process.env.NEXT_PUBLIC_VARIANT_BOX_1,
  "VIST-SAMB-2": process.env.NEXT_PUBLIC_VARIANT_BOX_2,
  "VIST-DHUNI-1": process.env.NEXT_PUBLIC_VARIANT_DHUNI,
  "VIST-WICK-300": process.env.NEXT_PUBLIC_VARIANT_COTTON_WICK,
};

export const medusa = new Medusa({
  baseUrl: MEDUSA_BACKEND_URL,
  debug: process.env.NODE_ENV === "development",
  publishableKey: MEDUSA_PUBLISHABLE_KEY,
  // Customer sessions are a JWT kept in localStorage and sent as a bearer token.
  auth: { type: "jwt", jwtTokenStorageMethod: "local" },
})

/** Medusa handle of the sambrani cup product (see backend seed-vistaaram.ts). */
export const PRODUCT_HANDLE = "sambrani-cup"

const productIds = new Map<string, Promise<string | null>>()

/** Resolves a product's Medusa id from its handle (IDs differ per database). */
export function getProductId(handle: string = PRODUCT_HANDLE): Promise<string | null> {
  let id = productIds.get(handle)
  if (!id) {
    id = medusa.store.product
      .list({ handle, fields: "id" })
      .then(({ products }) => products[0]?.id ?? null)
      .catch(() => {
        productIds.delete(handle)
        return null
      })
    productIds.set(handle, id)
  }
  return id
}

export default medusa

