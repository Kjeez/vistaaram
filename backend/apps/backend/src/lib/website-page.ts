import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MedusaError, QueryContext } from "@medusajs/framework/utils"
import { z } from "@medusajs/framework/zod"

/**
 * Everything the website's product page shows beyond Medusa's own name, photos and prices.
 * Edited with the "Website page" form on a product in the admin and kept in product.metadata.
 */
export const PAGE_KEY = "website_page"

const text = (label: string, max: number) => z.string().trim().max(max, `${label} is too long (${max} letters at most)`)
const required = (label: string, max: number) => text(label, max).min(1, `${label} can't be empty`)

const backendUrl = () => (process.env.MEDUSA_BACKEND_URL || "http://localhost:9000").replace(/\/$/, "")

/** The website can only load photos from itself ("/images/...") and from this store's uploads. */
function isStorePhoto(url: string) {
  const uploads = [`${backendUrl()}/static/`, process.env.S3_FILE_URL].filter(Boolean) as string[]
  return url.startsWith("/images/") || uploads.some((base) => url.startsWith(base))
}

const photo = z
  .string()
  .trim()
  .max(500)
  .refine((url) => !url || isStorePhoto(url), "Upload the photo here instead of linking to another website")

const step = (label: string) => z.object({ title: required(label, 120), text: text(`${label} text`, 400).default("") })

const list = <T extends z.ZodTypeAny>(item: T, max = 20) => z.array(item).max(max, `At most ${max} entries`).default([])

export const WebsitePage = z.object({
  category: text("Small heading", 60).default(""),
  badge: text("Photo badge", 24).default(""),
  cardTitle: text("Short name", 80).default(""),
  cardText: required("Short description", 200),
  searchText: text("Google description", 400).default(""),
  highlights: list(required("Highlight", 60), 8),
  /** Descriptions of the product's Medusa photos, for screen readers and Google. */
  photos: list(z.object({ url: z.string(), alt: text("Photo description", 200) }), 30),
  packs: list(
    z.object({
      variantId: z.string().min(1),
      label: required("Pack name", 60),
      contents: text("Pack contents", 60).default(""),
      tagline: text("Pack line", 120).default(""),
      badge: text("Pack badge", 24).default(""),
      mrp: z.number().positive("MRP must be more than 0").max(1000000).nullable().default(null),
    })
  ),
  details: list(z.object({ label: required("Detail name", 60), value: required("Detail", 800) })),
  about: z.object({
    menuLabel: text("Menu name", 30).default(""),
    eyebrow: text("Small heading", 60).default(""),
    title: text("Heading", 120).default(""),
    intro: text("Introduction", 800).default(""),
    items: list(z.object({ title: required("Point", 80), text: text("Point text", 300).default(""), n: z.string().max(3).optional() }), 8),
  }),
  howToUse: z.object({
    title: text("Heading", 120).default(""),
    image: photo.default(""),
    imageAlt: text("Photo description", 200).default(""),
    steps: list(step("Step"), 10),
  }),
  rituals: z.object({
    title: text("Heading", 120).default(""),
    intro: text("Introduction", 300).default(""),
    cards: list(step("Card").extend({ image: photo.refine(Boolean, "Every card needs a photo") }), 8),
  }),
  process: z.object({
    eyebrow: text("Small heading", 60).default(""),
    title: text("Heading", 120).default(""),
    image: photo.default(""),
    imageAlt: text("Photo description", 200).default(""),
    steps: list(step("Step"), 12),
  }),
  faqs: list(z.object({ q: required("Question", 200), a: required("Answer", 1000) })),
  reviewHint: text("Review hint", 120).default(""),
  /** Google rating and reviews; shown on every page, so only the main product carries them. */
  google: z
    .object({
      rating: required("Rating", 4),
      count: z.number().int().min(0),
      homes: text("Homes", 12).default(""),
      reviews: list(z.object({ name: required("Reviewer name", 80), text: required("Review", 1200) })),
    })
    .nullable()
    .default(null),
})
export type WebsitePageType = z.infer<typeof WebsitePage>

/** `slug` is set once, when the page is first saved, so links to it never break. */
export type StoredPage = WebsitePageType & { slug: string }

/** Where each part of the page is in the admin form. */
const SECTIONS: Record<string, string> = {
  packs: "Packs",
  photos: "Photo descriptions",
  details: "Details",
  about: "What's inside / About",
  howToUse: "How to use",
  rituals: "Rituals",
  process: "How it's made",
  faqs: "Questions and answers",
  reviewHint: "Reviews",
  google: "Google reviews",
}

/** Checks a page from the form. An error says, in the form's own words, what to fix and where. */
export function parsePage(body: unknown): WebsitePageType {
  const result = WebsitePage.safeParse(body)
  if (result.success) return result.data
  const { path, message } = result.error.issues[0]
  const entry = path.find((key) => typeof key === "number")
  const place = SECTIONS[String(path[0])] ?? "Top of the page"
  throw new MedusaError(
    MedusaError.Types.INVALID_DATA,
    `${place}${entry === undefined ? "" : `, number ${Number(entry) + 1}`}: ${message}`
  )
}

/** The query adds this; the generated types don't know it. */
type PricedVariant = { calculated_price?: { calculated_amount?: number | string | null } | null }

/** Products with their Medusa photos and ₹ prices, main variant first. */
export async function loadProducts(container: MedusaContainer, filters: Record<string, unknown>) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "product",
    fields: [
      "id",
      "handle",
      "title",
      "status",
      "metadata",
      "created_at",
      "images.url",
      "images.rank",
      "variants.id",
      "variants.sku",
      "variants.title",
      "variants.variant_rank",
      "variants.created_at",
      "variants.calculated_price.*",
    ],
    filters,
    context: { variants: { calculated_price: QueryContext({ currency_code: "inr" }) } },
  })

  return data
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
    .map((product) => {
      const page = (product.metadata?.[PAGE_KEY] ?? null) as StoredPage | null
      return {
        id: product.id,
        handle: product.handle,
        title: product.title,
        status: product.status,
        metadata: product.metadata,
        page,
        images: [...(product.images ?? [])]
          .sort((a, b) => (a?.rank ?? 0) - (b?.rank ?? 0))
          .map((image) => ({
            url: image!.url,
            alt: page?.photos.find((p) => p.url === image!.url)?.alt || product.title,
          })),
        variants: [...(product.variants ?? [])]
          .map((variant) => ({
            id: variant!.id,
            sku: variant!.sku ?? "",
            title: variant!.title ?? "",
            rank: variant!.variant_rank ?? 0,
            price: Number((variant as PricedVariant).calculated_price?.calculated_amount) || null,
          }))
          .sort((a, b) => a.rank - b.rank || (a.price ?? 0) - (b.price ?? 0)),
      }
    })
}
