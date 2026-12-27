import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { isConnected } from "../../../lib/delhivery"
import { deliveryService, getConfig, variantSize } from "../../../lib/delivery"
import { PAGE_KEY } from "../../../lib/website-page"

/** Settings, products that still need a size, and the latest deliveries (or one order's, with ?order_id=). */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const orderId = typeof req.query.order_id === "string" ? req.query.order_id : undefined
  const [config, bookings] = await Promise.all([
    getConfig(req.scope),
    deliveryService(req.scope).listCourierBookings(orderId ? { order_id: orderId } : {}, { take: 100, order: { created_at: "DESC" } }),
  ])

  const { data: orders } = bookings.length
    ? await query.graph({
        entity: "order",
        fields: ["id", "display_id", "shipping_address.first_name", "shipping_address.last_name", "shipping_address.city"],
        filters: { id: bookings.map((b) => b.order_id) },
      })
    : { data: [] }
  const orderById = new Map(orders.map((o) => [o.id, o]))

  let missingSizes: { product_id: string; title: string }[] = []
  if (!orderId) {
    const { data: products } = await query.graph({
      entity: "product",
      fields: [
        "id", "title", "metadata", "weight", "length", "width", "height",
        "variants.title", "variants.weight", "variants.length", "variants.width", "variants.height",
      ],
      filters: { status: "published" },
    })
    missingSizes = products
      .filter((p) => p.metadata?.[PAGE_KEY])
      .flatMap((p) =>
        (p.variants ?? [])
          .filter((v) => Object.values(variantSize({ ...v, product: p })).some((n) => !(n > 0)))
          .map((v) => ({ product_id: p.id, title: `${p.title}, ${v.title}` }))
      )
  }

  res.json({
    connected: isConnected(),
    settings: { auto: config.auto, wait_minutes: config.wait_minutes, pickup_location: config.pickup_location },
    missing_sizes: missingSizes,
    deliveries: bookings.map((b) => {
      const order = orderById.get(b.order_id)
      const a = order?.shipping_address
      return {
        order_id: b.order_id,
        display_id: order?.display_id,
        customer: [`${a?.first_name ?? ""} ${a?.last_name ?? ""}`.trim(), a?.city].filter(Boolean).join(", "),
        status: b.status,
        book_after: b.book_after,
        waybill: b.waybill,
        courier_status: b.courier_status,
        problem: b.problem,
      }
    }),
  })
}
