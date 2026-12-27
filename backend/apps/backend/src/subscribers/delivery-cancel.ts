import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { cancelBooking } from "../lib/delivery"

/** Cancelling a fulfillment in the admin also cancels its parcel at Delhivery. */
export default async function deliveryCancelHandler({
  event: { data },
  container,
}: SubscriberArgs<{ order_id: string; fulfillment_id: string }>) {
  await cancelBooking(container, data.order_id, data.fulfillment_id)
}

export const config: SubscriberConfig = {
  event: "order.fulfillment_canceled",
}
