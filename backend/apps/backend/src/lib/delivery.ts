import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MedusaError, Modules } from "@medusajs/framework/utils"
import {
  createOrderFulfillmentWorkflow,
  createOrderShipmentWorkflow,
  markOrderFulfillmentAsDeliveredWorkflow,
} from "@medusajs/medusa/core-flows"
import { DELIVERY_MODULE } from "../modules/delivery"
import type DeliveryModuleService from "../modules/delivery/service"
import {
  cancelShipment,
  createShipment,
  DelhiveryError,
  findByRef,
  isConnected,
  type Parcel,
  pincodeProblem,
  track,
  type Tracking,
  trackingUrl,
} from "./delhivery"
import {
  adminUrl,
  type EmailOrder,
  ORDER_EMAIL_FIELDS,
  orderAlertEmails,
  renderActionEmail,
  renderOrderEmail,
  storeEmail,
} from "./email"

const COD_PROVIDER_ID = "pp_system_default"
const MINUTE = 60_000
const RETRY_AFTER = 10 * MINUTE
const MAX_TRIES = 3
const TRACK_EVERY = 30 * MINUTE
/** A paid order is normally paid when placed; after this long, a person should look. */
const PAYMENT_PATIENCE = 24 * 60 * MINUTE

export const deliveryService = (container: MedusaContainer): DeliveryModuleService => container.resolve(DELIVERY_MODULE)

export type Booking = Awaited<ReturnType<DeliveryModuleService["retrieveCourierBooking"]>>

export async function getConfig(container: MedusaContainer) {
  const service = deliveryService(container)
  const [config] = await service.listCourierConfigs({}, { take: 1 })
  return config ?? (await service.createCourierConfigs({}))
}

export async function getBooking(container: MedusaContainer, orderId: string): Promise<Booking | undefined> {
  const [booking] = await deliveryService(container).listCourierBookings({ order_id: orderId }, { take: 1 })
  return booking
}

const update = (container: MedusaContainer, id: string, data: Record<string, unknown>) =>
  deliveryService(container).updateCourierBookings({ id, ...data })

/** Only one booking step at a time per order, whether it comes from the timer or a click. */
const withOrderLock = <T>(container: MedusaContainer, orderId: string, job: () => Promise<T>) =>
  container.resolve(Modules.LOCKING).execute(`courier-booking-${orderId}`, job, { timeout: 5 })

/** Something a person has to put right before the parcel can be booked. */
class NeedsPerson extends Error {}

const ORDER_FIELDS = [
  ...ORDER_EMAIL_FIELDS,
  "status",
  "created_at",
  "items.id",
  "items.requires_shipping",
  "items.variant_sku",
  "items.detail.fulfilled_quantity",
  "items.variant.weight",
  "items.variant.length",
  "items.variant.width",
  "items.variant.height",
  "items.variant.hs_code",
  "items.variant.product.weight",
  "items.variant.product.length",
  "items.variant.product.width",
  "items.variant.product.height",
  "items.variant.product.hs_code",
  "payment_collections.amount",
  "payment_collections.status",
  "payment_collections.captured_amount",
  "payment_collections.refunded_amount",
  "fulfillments.id",
  "fulfillments.canceled_at",
  "fulfillments.shipped_at",
  "fulfillments.delivered_at",
  "fulfillments.labels.tracking_number",
]

async function loadOrder(container: MedusaContainer, orderId: string): Promise<any> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({ entity: "order", fields: ORDER_FIELDS, filters: { id: orderId } })
  if (!data[0]) throw new MedusaError(MedusaError.Types.NOT_FOUND, "Order not found")
  return data[0]
}

/** "unpaid" can still become "paid"; "cod" and "refunded" never book. */
function payment(order: any): "paid" | "unpaid" | "cod" | "refunded" {
  const collections = (order.payment_collections ?? []).filter((c: any) => c && c.status !== "canceled")
  if (collections.some((c: any) => Number(c.refunded_amount) > 0)) return "refunded"
  if (collections.some((c: any) => c.payment_sessions?.some((s: any) => s?.provider_id === COD_PROVIDER_ID))) return "cod"
  const captured = collections.reduce((sum: number, c: any) => sum + Number(c.captured_amount ?? 0), 0)
  return captured > 0 && captured >= Number(order.total) ? "paid" : "unpaid"
}

const SIZES = ["weight", "length", "width", "height"] as const

/** A variant's size, with anything it doesn't set taken from its product. */
export const variantSize = (variant: any) =>
  Object.fromEntries(SIZES.map((k) => [k, Number(variant?.[k] ?? variant?.product?.[k] ?? 0)])) as Record<(typeof SIZES)[number], number>

function toParcel(order: any, refNo: number): Parcel {
  const a = order.shipping_address
  const phone = String(a?.phone ?? "").replace(/\D/g, "").slice(-10)
  const pincode = String(a?.postal_code ?? "").trim()
  const address = [a?.address_1, a?.address_2].filter(Boolean).join(", ").trim()
  const name = `${a?.first_name ?? ""} ${a?.last_name ?? ""}`.trim()
  if (!name) throw new NeedsPerson("The delivery address has no name.")
  if (address.length < 5) throw new NeedsPerson("The delivery address is incomplete.")
  if (!/^[1-9]\d{5}$/.test(pincode)) throw new NeedsPerson("The delivery address has no valid 6-digit pincode.")
  if (!/^[6-9]\d{9}$/.test(phone)) throw new NeedsPerson("The delivery address has no valid 10-digit mobile number.")

  const items = order.items.filter((i: any) => i.requires_shipping)
  const parcel = { weight: 0, length: 0, width: 0, height: 0 }
  for (const item of items) {
    const size = variantSize(item.variant)
    if (SIZES.some((k) => !(size[k] > 0))) {
      throw new NeedsPerson(
        `Add the packed weight (grams) and box size (cm) of "${item.product_title}" (${item.variant_title}) in Products.`
      )
    }
    const quantity = Number(item.quantity)
    // Boxes stacked on top of each other.
    parcel.weight += size.weight * quantity
    parcel.length = Math.max(parcel.length, size.length)
    parcel.width = Math.max(parcel.width, size.width)
    parcel.height += size.height * quantity
  }
  return {
    ...parcel,
    ref: `VST-${order.display_id}${refNo > 1 ? `-${refNo}` : ""}`,
    name,
    phone,
    address,
    pincode,
    city: a.city ?? "",
    state: a.province ?? "",
    products: items.map((i: any) => `${i.product_title} (${i.variant_title}) x ${i.quantity}`).join(", "),
    quantity: items.reduce((n: number, i: any) => n + Number(i.quantity), 0),
    total: Number(order.total),
    hsn: items.map((i: any) => i.variant?.hs_code || i.variant?.product?.hs_code).find(Boolean),
    orderDate: new Date(order.created_at).toISOString().slice(0, 10),
  }
}

/** Emails the store inbox when a delivery needs a person. */
async function alertStore(container: MedusaContainer, booking: Booking, heading: string, problem: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({ entity: "order", fields: ["display_id"], filters: { id: booking.order_id } })
  const title = `Order #${data[0]?.display_id}: ${heading}`
  for (const to of orderAlertEmails()) {
    await container.resolve(Modules.NOTIFICATION).createNotifications({
      to,
      channel: "email",
      template: "delivery-alert",
      data: { order_id: booking.order_id },
      content: renderActionEmail({
        subject: title,
        heading: title,
        paragraphs: [problem],
        buttonLabel: "OPEN ORDER",
        buttonUrl: `${adminUrl()}/orders/${booking.order_id}`,
      }),
    })
  }
}

const parcelLabel = (waybill: string) => ({ tracking_number: waybill, tracking_url: trackingUrl(waybill), label_url: "" })

/** Puts the tracking ID back when someone marks a parcel shipped in the admin without retyping it. */
export async function keepTrackingId(container: MedusaContainer, fulfillmentId: string) {
  const [booking] = await deliveryService(container).listCourierBookings({ fulfillment_id: fulfillmentId }, { take: 1 })
  if (!booking?.waybill) return
  const fulfillments = container.resolve(Modules.FULFILLMENT)
  const { labels } = await fulfillments.retrieveFulfillment(fulfillmentId, { relations: ["labels"] })
  if (!labels.length) await fulfillments.updateFulfillment(fulfillmentId, { labels: [parcelLabel(booking.waybill)] })
}

/** An email that can't be sent must never undo or repeat a booking. */
async function quietly(container: MedusaContainer, what: string, job: () => Promise<unknown>) {
  try {
    await job()
  } catch (e) {
    container.resolve(ContainerRegistrationKeys.LOGGER).error(`Delivery: ${what} failed: ${(e as Error).message}`)
  }
}

async function needsAttention(container: MedusaContainer, booking: Booking, problem: string, data: Record<string, unknown> = {}) {
  await update(container, booking.id, { status: "attention", problem, book_after: null, ...data })
  await quietly(container, "alert email", () => alertStore(container, booking, "delivery not booked", problem))
}

async function emailCustomer(container: MedusaContainer, order: any, waybill: string) {
  if (!order.email) return
  const replyTo = storeEmail()
  await container.resolve(Modules.NOTIFICATION).createNotifications({
    to: order.email,
    channel: "email",
    template: "order-booked",
    idempotency_key: `order-booked-${waybill}`,
    provider_data: replyTo ? { reply_to: replyTo } : undefined,
    data: { order_id: order.id },
    content: renderOrderEmail({
      subject: `Order #${order.display_id}: your tracking number — Vistaaram`,
      heading: "We're packing your order",
      paragraphs: [
        `Order #${order.display_id} is being packed and will be handed to Delhivery soon. Tracking starts once they collect it, and we'll email you then.`,
      ],
      extraHtml: `<p style="margin:0 0 16px;font-size:14px;color:#4A423C">Tracking number: <strong>${waybill.replace(/[^\w-]/g, "")}</strong></p>`,
      extraText: `Tracking number: ${waybill}`,
      order: order as EmailOrder,
      paymentLabel: "Paid online",
      buttonLabel: "TRACK YOUR PARCEL",
      buttonUrl: trackingUrl(waybill),
      customerHelp: true,
    }),
  })
}

/** Called for each new order. Does nothing while automatic booking is off. */
export function queueOrder(container: MedusaContainer, orderId: string) {
  return withOrderLock(container, orderId, async () => {
    const config = await getConfig(container)
    if (!config.auto || (await getBooking(container, orderId))) return
    const order = await loadOrder(container, orderId)
    if (payment(order) === "cod") return
    await deliveryService(container).createCourierBookings({
      order_id: orderId,
      status: "waiting",
      book_after: new Date(new Date(order.created_at).getTime() + config.wait_minutes * MINUTE),
    })
  })
}

/** Books the order with Delhivery and saves the tracking ID on it. `byHand` skips the wait and the on/off switch. */
export function bookOrder(container: MedusaContainer, orderId: string, byHand = false) {
  return withOrderLock(container, orderId, async () => {
    const service = deliveryService(container)
    const config = await getConfig(container)
    let booking = await getBooking(container, orderId)
    if (byHand) {
      if (booking && ["booked", "shipped", "delivered", "returning", "returned"].includes(booking.status)) {
        throw new MedusaError(MedusaError.Types.NOT_ALLOWED, "This order already has a Delhivery booking.")
      }
      booking = booking
        ? await update(container, booking.id, { tries: 0, problem: null })
        : await service.createCourierBookings({ order_id: orderId, status: "manual" })
    } else if (!booking || !["waiting", "booking"].includes(booking.status) || !config.auto) {
      return
    }
    try {
      await book(container, booking!, config.pickup_location)
    } catch (e) {
      const error = e as Error
      const retry = error instanceof DelhiveryError && error.opts.retry
      const current = (await getBooking(container, orderId))!
      const tries = current.tries + 1
      // An internal error (not a clear refusal) can also be worth another try, e.g. a database restart.
      const again = retry || !(error instanceof DelhiveryError || error instanceof NeedsPerson)
      if (again && !byHand && tries < MAX_TRIES) {
        await update(container, current.id, {
          status: "waiting",
          tries,
          problem: error.message,
          book_after: new Date(Date.now() + RETRY_AFTER),
        })
      } else if (byHand) {
        await update(container, current.id, { status: "attention", tries, problem: error.message, book_after: null })
      } else {
        await needsAttention(container, current, error.message, { tries })
      }
    }
  })
}

async function book(container: MedusaContainer, booking: Booking, pickupLocation: string) {
  const order = await loadOrder(container, booking.order_id)

  if (order.status === "canceled") {
    if (booking.waybill || booking.unsure) {
      throw new NeedsPerson("This order was cancelled while it was being booked. Check Delhivery One and cancel the parcel there if it exists.")
    }
    await update(container, booking.id, { status: "cancelled", problem: null, book_after: null })
    return
  }

  let waybill = booking.waybill
  if (!waybill) {
    const paid = payment(order)
    if (paid === "cod") throw new NeedsPerson("This is a Cash on Delivery order. Only paid orders can be booked here.")
    if (paid === "refunded") throw new NeedsPerson("This order has a refund. Check it before shipping.")
    if (paid === "unpaid") {
      if (booking.status === "waiting" && Date.now() - new Date(order.created_at).getTime() < PAYMENT_PATIENCE) {
        await update(container, booking.id, { problem: "Waiting for the payment.", book_after: new Date(Date.now() + RETRY_AFTER) })
        return
      }
      throw new NeedsPerson("The payment for this order has not been received.")
    }
    if (order.items.some((i: any) => Number(i.detail?.fulfilled_quantity ?? 0) > 0)) {
      await update(container, booking.id, { status: "manual", problem: "Already being shipped by hand.", book_after: null })
      return
    }
    if (!isConnected()) throw new NeedsPerson("Delhivery is not connected yet.")
    if (!pickupLocation) throw new NeedsPerson("Add the pickup location name under Orders > Deliveries.")

    const parcel = toParcel(order, booking.ref_no)
    // "booking" left behind means the server stopped mid-way, so the answer is unknown.
    const mustAsk = booking.unsure || booking.status === "booking"
    if (mustAsk) {
      waybill = await findByRef(parcel.ref)
    }
    if (!waybill) {
      const problem = await pincodeProblem(parcel.pincode)
      if (problem) throw new NeedsPerson(problem)
      await update(container, booking.id, { status: "booking", unsure: true, problem: null })
      try {
        waybill = await createShipment(parcel, pickupLocation)
      } catch (e) {
        if (e instanceof DelhiveryError && !e.opts.unsure) {
          // A clear refusal: the next try gets a fresh reference, since Delhivery may keep half of this one.
          await update(container, booking.id, { unsure: false, ref_no: booking.ref_no + 1 })
        }
        throw e
      }
    }
    // Saved before anything else, so a later failure can never lead to a second parcel.
    await update(container, booking.id, { waybill, unsure: false })
  }

  const existing = order.fulfillments?.find(
    (f: any) => !f.canceled_at && f.labels?.some((l: any) => l?.tracking_number === waybill)
  )
  let fulfillmentId = existing?.id
  if (!fulfillmentId) {
    const { result } = await createOrderFulfillmentWorkflow(container).run({
      input: {
        order_id: order.id,
        items: order.items.filter((i: any) => i.requires_shipping).map((i: any) => ({ id: i.id, quantity: i.quantity })),
        labels: [parcelLabel(waybill)],
      },
    })
    fulfillmentId = result.id
  }
  await update(container, booking.id, {
    status: "booked",
    fulfillment_id: fulfillmentId,
    courier_status: "Booked",
    checked_at: new Date(),
    book_after: null,
    problem: null,
    tries: 0,
  })
  await quietly(container, "tracking number email", () => emailCustomer(container, order, waybill!))
}

/** Cancels the parcel at Delhivery after its fulfillment was cancelled in Medusa. */
export function cancelBooking(container: MedusaContainer, orderId: string, fulfillmentId: string) {
  return withOrderLock(container, orderId, async () => {
    const booking = await getBooking(container, orderId)
    if (!booking?.waybill || booking.fulfillment_id !== fulfillmentId || booking.status !== "booked") return
    const cleared = { waybill: null, fulfillment_id: null, courier_status: null, ref_no: booking.ref_no + 1, book_after: null }
    try {
      await cancelShipment(booking.waybill)
      await update(container, booking.id, { ...cleared, status: "cancelled", problem: null })
    } catch (e) {
      const problem = `Parcel ${booking.waybill} is still booked at Delhivery (${(e as Error).message}). Cancel it in Delhivery One.`
      await update(container, booking.id, { ...cleared, status: "attention", problem })
      await quietly(container, "alert email", () => alertStore(container, booking, "cancel the parcel in Delhivery One", problem))
    }
  })
}

/** Turns one tracking answer into Medusa's shipped / delivered marks (which send the customer emails). */
async function applyTracking(container: MedusaContainer, booking: Booking, now: Tracking) {
  const text = [now.status, now.location].filter(Boolean).join(", ")
  const isReturn = now.type === "RT" || now.status === "RTO"
  if (isReturn) {
    const status = now.type === "DL" ? "returned" : "returning"
    await update(container, booking.id, { status, courier_status: text })
    if (booking.status !== status) {
      const [heading, problem] =
        status === "returned"
          ? ["parcel came back", `Delhivery returned parcel ${booking.waybill}. Check it and refund or resend the order.`]
          : ["parcel is being returned", `Delhivery could not deliver parcel ${booking.waybill} and is sending it back. You may want to call the customer.`]
      await quietly(container, "alert email", () => alertStore(container, booking, heading, problem))
    }
    return
  }

  const delivered = now.type === "DL" && now.status === "Delivered"
  const pickedUp = delivered || (now.type === "UD" && ["In Transit", "Pending", "Dispatched"].includes(now.status))
  if (pickedUp) {
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const { data: [fulfillment] } = await query.graph({
      entity: "fulfillment",
      fields: ["id", "shipped_at", "delivered_at", "canceled_at"],
      filters: { id: booking.fulfillment_id! },
    })
    if (!fulfillment || fulfillment.canceled_at) return
    const input = { order_id: booking.order_id, fulfillment_id: fulfillment.id }
    if (!fulfillment.shipped_at) {
      const { data: [order] } = await query.graph({ entity: "order", fields: ["items.id", "items.quantity"], filters: { id: booking.order_id } })
      await createOrderShipmentWorkflow(container).run({
        input: {
          ...input,
          items: (order.items ?? []).map((i) => ({ id: i!.id, quantity: i!.quantity })),
          // Medusa drops the saved tracking ID unless it is given again.
          labels: [parcelLabel(booking.waybill!)],
          // No "on its way" email for a parcel that has already arrived.
          no_notification: delivered,
        },
      })
    }
    if (delivered && !fulfillment.delivered_at) {
      await markOrderFulfillmentAsDeliveredWorkflow(container).run({
        input: { orderId: booking.order_id, fulfillmentId: fulfillment.id },
      })
    }
  }
  await update(container, booking.id, {
    status: delivered ? "delivered" : pickedUp ? "shipped" : booking.status,
    courier_status: text,
  })
}

/** Asks Delhivery about parcels on the move that haven't been checked for a while. */
export async function trackParcels(container: MedusaContainer) {
  const service = deliveryService(container)
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const due = await service.listCourierBookings(
    { status: ["booked", "shipped", "returning"], checked_at: { $lt: new Date(Date.now() - TRACK_EVERY) } },
    { take: 500, order: { checked_at: "ASC" } }
  )
  for (let i = 0; i < due.length; i += 50) {
    const batch = due.slice(i, i + 50).filter((b) => b.waybill)
    if (!batch.length) continue
    const answers = new Map((await track(batch.map((b) => b.waybill!))).map((t) => [t.waybill, t]))
    for (const { order_id: orderId, waybill } of batch) {
      try {
        await withOrderLock(container, orderId, async () => {
          const booking = await getBooking(container, orderId)
          if (!booking || booking.waybill !== waybill) return
          await update(container, booking.id, { checked_at: new Date() })
          const answer = answers.get(waybill!)
          if (answer) await applyTracking(container, booking, answer)
        })
      } catch (e) {
        logger.error(`Delivery: tracking ${waybill} failed: ${(e as Error).message}`)
      }
    }
  }
}

/** Books every order whose waiting time is over. */
export async function bookDueOrders(container: MedusaContainer) {
  const config = await getConfig(container)
  if (!config.auto) return
  const due = await deliveryService(container).listCourierBookings(
    { status: ["waiting", "booking"], book_after: { $lte: new Date() } },
    { take: 100, order: { book_after: "ASC" } }
  )
  for (const { order_id: orderId } of due) {
    try {
      await bookOrder(container, orderId)
    } catch (e) {
      container.resolve(ContainerRegistrationKeys.LOGGER).error(`Delivery: booking ${orderId} failed: ${(e as Error).message}`)
    }
  }
}
