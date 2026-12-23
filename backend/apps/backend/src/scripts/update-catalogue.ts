import path from "path"
import { ExecArgs } from "@medusajs/framework/types"
import {
  ContainerRegistrationKeys,
  MedusaError,
  Modules,
  ProductStatus,
  PromotionRuleOperator,
} from "@medusajs/framework/utils"
import {
  createPromotionRulesWorkflow,
  createInventoryLevelsWorkflow,
  createProductOptionsWorkflow,
  createProductsWorkflow,
  updateProductVariantsWorkflow,
  updateShippingOptionsWorkflow,
} from "@medusajs/medusa/core-flows"

/** Prices in rupees. Keep in step with src/lib/medusa.ts and src/data/editorial.ts in the storefront. */
const SAMBRANI_PRICES: Record<string, number> = { "VIST-SAMB-1": 300, "VIST-SAMB-2": 600 }

const STANDARD_SHIPPING_FEE = 49
const FREE_SHIPPING_THRESHOLD = 599
const WELCOME8_MINIMUM = 999
/** Opening stock for new products only; later runs never touch stock. */
const OPENING_STOCK = 100

const NEW_PRODUCTS = [
  {
    handle: "dhuni-incense-holder",
    title: "Dhuni - Incense Holder",
    sku: "VIST-DHUNI-1",
    // Option titles must be unique across the store.
    optionTitle: "Pack",
    variantTitle: "1 Piece",
    price: 300,
    description:
      "A traditional dhuni for burning sambrani, dhoop and loban during your daily puja and hawan. Its lattice lid lets the fragrant smoke rise slowly and evenly through your home, while the heat and ash stay safely inside.",
    images: ["/images/product/dhuni-table.jpg", "/images/product/dhuni-angle.jpg"],
  },
  {
    handle: "natural-cotton-wick",
    title: "Natural Cotton Wick (No Black Smoke)",
    sku: "VIST-WICK-300",
    optionTitle: "Pieces per Pack",
    variantTitle: "300 Pieces",
    price: 180,
    description:
      "Natural cotton wicks for your diya, aarti and akhand jyot, with a firm round base that lets each wick stand upright on its own. 300 pieces in 1 pack.",
    images: ["/images/product/wick-diya.jpg", "/images/product/cotton-wick-lifestyle.jpg"],
  },
]

/**
 * Brings the store in line with the storefront's December 2026 prices. Safe to re-run.
 *
 * - Sambrani Pack of 1 and Pack of 2 prices
 * - Standard Delivery fee and free-shipping threshold
 * - WELCOME8 minimum order (so a discounted Pack of 2 can't lose its free shipping)
 * - Creates the Dhuni and Cotton Wick products when missing
 *
 *   IMAGE_SOURCE_URL=https://store.vistaaram.in npx medusa exec ./src/scripts/update-catalogue.ts
 */
export default async function updateCatalogue({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const fileService = container.resolve(Modules.FILE)

  const source = process.env.IMAGE_SOURCE_URL?.replace(/\/$/, "")
  if (!source) {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, "Set IMAGE_SOURCE_URL to the deployed storefront URL.")
  }

  // Look everything up before changing anything.
  const { data: variants } = await query.graph({
    entity: "product_variant",
    fields: ["id", "sku"],
    filters: { sku: Object.keys(SAMBRANI_PRICES) },
  })
  if (variants.length !== Object.keys(SAMBRANI_PRICES).length) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, "Sambrani variants not found. Run seed-vistaaram first.")
  }

  const { data: options } = await query.graph({
    entity: "shipping_option",
    fields: ["id", "type.code", "shipping_profile_id"],
  })
  const standard = options.find((o) => o.type?.code === "standard_in")
  if (!standard?.shipping_profile_id) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, "Standard Delivery option not found. Run setup-checkout first.")
  }

  const { data: keys } = await query.graph({
    entity: "api_key",
    fields: ["id", "type", "revoked_at", "sales_channels.id"],
    filters: { type: "publishable" },
  })
  const salesChannelId = keys.find((k) => !k.revoked_at)?.sales_channels?.[0]?.id
  const { data: locations } = await query.graph({ entity: "stock_location", fields: ["id"] })
  if (!salesChannelId || !locations[0]) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, "Sales channel or stock location not found.")
  }

  // 1. Sambrani prices
  await updateProductVariantsWorkflow(container).run({
    input: {
      product_variants: variants.map((v) => ({
        id: v.id,
        prices: [{ currency_code: "inr", amount: SAMBRANI_PRICES[v.sku!] }],
      })),
    },
  })
  logger.info("Sambrani prices updated.")

  // 2. Shipping
  await updateShippingOptionsWorkflow(container).run({
    input: [
      {
        id: standard.id,
        prices: [
          { currency_code: "inr", amount: STANDARD_SHIPPING_FEE },
          {
            currency_code: "inr",
            amount: 0,
            rules: [{ attribute: "item_total", operator: "gte", value: FREE_SHIPPING_THRESHOLD }],
          },
        ],
      },
    ],
  })
  logger.info(`Standard Delivery: ${STANDARD_SHIPPING_FEE}, free from ${FREE_SHIPPING_THRESHOLD}.`)

  // 3. WELCOME8 minimum, measured before the discount
  const { data: promotions } = await query.graph({
    entity: "promotion",
    fields: ["id", "code", "rules.attribute"],
    filters: { code: "WELCOME8" },
  })
  const welcome = promotions[0]
  if (welcome && !welcome.rules?.some((r) => r?.attribute === "item_subtotal")) {
    await createPromotionRulesWorkflow(container).run({
      input: {
        rule_type: "rules",
        data: {
          id: welcome.id,
          rules: [
            { attribute: "item_subtotal", operator: PromotionRuleOperator.GTE, values: [String(WELCOME8_MINIMUM)] },
          ],
        },
      },
    })
    logger.info(`WELCOME8 now needs a minimum of ${WELCOME8_MINIMUM}.`)
  }

  // 4. New products
  for (const item of NEW_PRODUCTS) {
    const { data: existing } = await query.graph({
      entity: "product",
      fields: ["id"],
      filters: { handle: item.handle },
    })
    if (existing.length) {
      logger.info(`${item.handle} already exists; left unchanged.`)
      continue
    }

    const urls: string[] = []
    for (const image of item.images) {
      const res = await fetch(`${source}${image}`)
      if (!res.ok) {
        throw new MedusaError(MedusaError.Types.NOT_FOUND, `Could not download ${source}${image} (${res.status})`)
      }
      const [file] = await fileService.createFiles([
        {
          filename: `products/${path.posix.basename(image)}`,
          mimeType: "image/jpeg",
          content: Buffer.from(await res.arrayBuffer()).toString("base64"),
          access: "public",
        },
      ])
      urls.push(file.url)
    }

    const { result: createdOptions } = await createProductOptionsWorkflow(container).run({
      input: { product_options: [{ title: item.optionTitle, values: [item.variantTitle] }] },
    })

    await createProductsWorkflow(container).run({
      input: {
        products: [
          {
            title: item.title,
            handle: item.handle,
            description: item.description,
            status: ProductStatus.PUBLISHED,
            shipping_profile_id: standard.shipping_profile_id,
            thumbnail: urls[0],
            images: urls.map((url) => ({ url })),
            options: [{ id: createdOptions[0].id }],
            variants: [
              {
                title: item.variantTitle,
                sku: item.sku,
                manage_inventory: true,
                options: { [item.optionTitle]: item.variantTitle },
                prices: [{ currency_code: "inr", amount: item.price }],
              },
            ],
            sales_channels: [{ id: salesChannelId }],
          },
        ],
      },
    })

    const { data: inventory } = await query.graph({
      entity: "inventory_item",
      fields: ["id"],
      filters: { sku: item.sku },
    })
    await createInventoryLevelsWorkflow(container).run({
      input: {
        inventory_levels: [
          { inventory_item_id: inventory[0].id, location_id: locations[0].id, stocked_quantity: OPENING_STOCK },
        ],
      },
    })
    logger.info(`Created ${item.handle} with ${OPENING_STOCK} in stock.`)
  }
}
