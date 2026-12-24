import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import { updateProductsWorkflow } from "@medusajs/medusa/core-flows"
import { storefrontUrl } from "../../../../../lib/email"
import { loadProducts, PAGE_KEY, parsePage, type StoredPage } from "../../../../../lib/website-page"

async function loadProduct(req: AuthenticatedMedusaRequest<any>) {
  const [product] = await loadProducts(req.scope, { id: req.params.id })
  if (!product) throw new MedusaError(MedusaError.Types.NOT_FOUND, "Product not found")
  return product
}

/** The product's website content, with the photos and prices it will be shown with. */
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const { metadata: _, ...product } = await loadProduct(req)
  res.json({ product, storefront_url: storefrontUrl() })
}

export async function POST(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const product = await loadProduct(req)
  const page: StoredPage = { ...parsePage(req.body), slug: product.page?.slug ?? product.handle }
  await updateProductsWorkflow(req.scope).run({
    input: { products: [{ id: product.id, metadata: { ...product.metadata, [PAGE_KEY]: page } }] },
  })
  res.json({ page })
}
