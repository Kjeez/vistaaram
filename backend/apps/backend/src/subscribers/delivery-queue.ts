import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { queueOrder } from "../lib/delivery"

/** Lines a new order up for automatic Delhivery booking. */
export default async function deliveryQueueHandler({ event: { data }, container }: SubscriberArgs<{ id: string }>) {
  await queueOrder(container, data.id)
}

export const config: SubscriberConfig = {
  event: "order.placed",
}
