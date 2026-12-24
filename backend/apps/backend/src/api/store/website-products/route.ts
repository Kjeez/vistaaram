import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { loadProducts } from "../../../lib/website-page"

/** Every published product that has a website page: what the website's product pages, cards and cart show. */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const products = await loadProducts(req.scope, { status: "published" })

  res.json({
    products: products.flatMap((product) => {
      if (!product.page) return []
      const { slug, packs, photos: _, ...page } = product.page
      const variants = product.variants.flatMap(({ id, sku, title, price }) => {
        // Without a ₹ price it can't be bought.
        if (!price) return []
        const { variantId: _id, ...pack } = packs.find((p) => p.variantId === id) ?? {
          variantId: id,
          label: title,
          contents: "",
          tagline: "",
          badge: "",
          mrp: null,
        }
        return [{ id, sku, price, ...pack }]
      })
      if (!variants.length || !product.images.length) return []
      return [{ handle: product.handle, slug, title: product.title, images: product.images, variants, page }]
    }),
  })
}
