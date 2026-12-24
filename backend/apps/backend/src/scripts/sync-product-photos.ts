import path from "path"
import { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MedusaError, Modules } from "@medusajs/framework/utils"
import {
  deleteProductVariantsWorkflow,
  updateProductsWorkflow,
  updateProductVariantsWorkflow,
} from "@medusajs/medusa/core-flows"

/**
 * The website's gallery per product handle, main photo first.
 * Keep in step with productContent.images (src/data/content.ts) and simpleProducts (src/data/editorial.ts).
 */
const PHOTOS: Record<string, string[]> = {
  "sambrani-cup": [
    "sambrani-box-ritual.jpg",
    "sambrani-usp.jpg",
    "sambrani-how-v2.jpg",
    "sambrani-inside.jpg",
    "sambrani-compare.jpg",
    "sambrani-altar.jpg",
  ],
  "dhuni-incense-holder": ["dhuni-table.jpg", "dhuni-angle.jpg", "dhuni-flat.jpg"],
  "natural-cotton-wick": ["wick-diya.jpg", "cotton-wick-lifestyle.jpg"],
}

/** Variant titles shown in the admin and on orders. */
const VARIANT_TITLES: Record<string, string> = {
  "VIST-SAMB-1": "Pack of 1 (12 Cups)",
  "VIST-SAMB-2": "Pack of 2 (24 Cups)",
}

/** No longer sold on the website. */
const RETIRED_SKU = "VIST-SAMB-4"

/**
 * Makes the products in the admin look like the website: same photos, pack names and packs.
 * Prices and stock are not touched. Old photo files stay on the server; past orders still use them.
 *
 *   IMAGE_SOURCE_URL=https://vistaaram.in npx medusa exec ./src/scripts/sync-product-photos.ts
 */
export default async function syncProductPhotos({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const fileService = container.resolve(Modules.FILE)

  const source = process.env.IMAGE_SOURCE_URL?.replace(/\/$/, "")
  if (!source) {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, "Set IMAGE_SOURCE_URL to the deployed storefront URL.")
  }

  const { data: products } = await query.graph({
    entity: "product",
    fields: ["id", "handle", "images.url", "variants.id", "variants.sku", "variants.title"],
    filters: { handle: Object.keys(PHOTOS) },
  })
  if (products.length !== Object.keys(PHOTOS).length) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, "Not every product exists. Run update-catalogue first.")
  }

  // Download everything before changing anything.
  const files = new Map<string, string>()
  for (const name of Object.values(PHOTOS).flat()) {
    const res = await fetch(`${source}/images/product/${name}`)
    if (!res.ok || !res.headers.get("content-type")?.startsWith("image/")) {
      throw new MedusaError(MedusaError.Types.NOT_FOUND, `Could not download ${name} (${res.status})`)
    }
    files.set(name, Buffer.from(await res.arrayBuffer()).toString("base64"))
  }

  for (const product of products) {
    const wanted = PHOTOS[product.handle]
    // Stored names look like "1798002943036-dhuni-table.jpg".
    const current = (product.images ?? []).map((i) => path.posix.basename(i?.url ?? "").replace(/^\d+-/, ""))
    if (current.join() === wanted.join()) {
      logger.info(`${product.handle}: photos already match.`)
      continue
    }
    const uploaded = await fileService.createFiles(
      wanted.map((name) => ({
        filename: `products/${name}`,
        mimeType: "image/jpeg",
        content: files.get(name)!,
        access: "public" as const,
      }))
    )
    await updateProductsWorkflow(container).run({
      input: {
        products: [{ id: product.id, thumbnail: uploaded[0].url, images: uploaded.map((f) => ({ url: f.url })) }],
      },
    })
    logger.info(`${product.handle}: ${uploaded.length} photos set.`)
  }

  const variants = products.flatMap((p) => p.variants ?? [])
  const renamed = variants.filter((v) => v?.sku && VARIANT_TITLES[v.sku] && v.title !== VARIANT_TITLES[v.sku])
  if (renamed.length) {
    await updateProductVariantsWorkflow(container).run({
      input: { product_variants: renamed.map((v) => ({ id: v!.id, title: VARIANT_TITLES[v!.sku!] })) },
    })
    logger.info(`${renamed.length} variants renamed.`)
  }

  const retired = variants.find((v) => v?.sku === RETIRED_SKU)
  if (retired) {
    // Medusa refuses while an open order still reserves the pack's stock.
    const { errors } = await deleteProductVariantsWorkflow(container).run({
      input: { ids: [retired.id] },
      throwOnError: false,
    })
    if (errors.length) {
      logger.warn(`Pack of 4 kept: ${errors[0].error?.message}`)
    } else {
      logger.info("Pack of 4 removed.")
    }
  }
}
