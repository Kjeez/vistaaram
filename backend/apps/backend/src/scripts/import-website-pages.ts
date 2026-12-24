import { readFile } from "fs/promises"
import { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import { updateProductsWorkflow } from "@medusajs/medusa/core-flows"
import { loadProducts, PAGE_KEY, WebsitePage, type StoredPage } from "../lib/website-page"

/**
 * Copies the website's own product text (src/data/products.json in the storefront) into Medusa, once.
 * A product whose page was already saved in the admin is left alone.
 *
 *   PAGES_FILE=../../../src/data/products.json npx medusa exec ./src/scripts/import-website-pages.ts
 */
export default async function importWebsitePages({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  if (!process.env.PAGES_FILE) {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, "Set PAGES_FILE to the storefront's products.json.")
  }
  const source = JSON.parse(await readFile(process.env.PAGES_FILE, "utf8"))
  const products = await loadProducts(container, { handle: source.map((s: { handle: string }) => s.handle) })

  // Check everything before saving anything.
  const updates: { id: string; handle: string; metadata: Record<string, unknown> }[] = []
  for (const item of source) {
    const product = products.find((p) => p.handle === item.handle)
    if (!product) throw new MedusaError(MedusaError.Types.NOT_FOUND, `No product ${item.handle} in Medusa.`)
    if (product.page) {
      logger.info(`${item.handle}: already has a website page, left alone.`)
      continue
    }
    const packs = item.variants.map(({ sku, price, ...pack }: { sku: string; price: number }) => {
      const variant = product.variants.find((v) => v.sku === sku)
      if (!variant) throw new MedusaError(MedusaError.Types.NOT_FOUND, `No variant ${sku} in Medusa.`)
      if (variant.price !== price) logger.warn(`${sku}: website shows ₹${price}, Medusa charges ₹${variant.price}.`)
      return { variantId: variant.id, ...pack }
    })
    // Medusa's photos were copied from the website in the same order, under timestamped names.
    const photos = product.images.map(({ url }) => ({
      url,
      alt: item.images.find((i: { url: string }) => url.endsWith(`-${i.url.split("/").pop()}`))?.alt ?? "",
    }))
    const page: StoredPage = { ...WebsitePage.parse({ ...item.page, packs, photos }), slug: item.slug }
    updates.push({ id: product.id, handle: item.handle, metadata: { ...product.metadata, [PAGE_KEY]: page } })
  }

  if (updates.length) {
    await updateProductsWorkflow(container).run({
      input: { products: updates.map(({ id, metadata }) => ({ id, metadata })) },
    })
  }
  updates.forEach((u) => logger.info(`${u.handle}: website page saved.`))
}
