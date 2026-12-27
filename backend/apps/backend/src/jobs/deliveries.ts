import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { isConnected } from "../lib/delhivery"
import { bookDueOrders, trackParcels } from "../lib/delivery"

let running = false

/** Every 5 minutes: book orders whose wait is over, then follow parcels on the move. */
export default async function deliveriesJob(container: MedusaContainer) {
  if (!isConnected() || running) return
  running = true
  try {
    await bookDueOrders(container)
    await trackParcels(container)
  } catch (e) {
    container.resolve(ContainerRegistrationKeys.LOGGER).error(`Delivery check failed: ${(e as Error).message}`)
  } finally {
    running = false
  }
}

export const config = {
  name: "deliveries",
  schedule: "*/5 * * * *",
}
