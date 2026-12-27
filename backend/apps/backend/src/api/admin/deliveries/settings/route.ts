import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import { isConnected, pincodeProblem } from "../../../../lib/delhivery"
import { deliveryService, getConfig } from "../../../../lib/delivery"

const refuse = (message: string) => new MedusaError(MedusaError.Types.INVALID_DATA, message)

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const body = (req.body ?? {}) as Record<string, unknown>
  const auto = body.auto === true
  const pickupLocation = typeof body.pickup_location === "string" ? body.pickup_location.trim() : ""
  const waitMinutes = body.wait_minutes as number
  if (!Number.isInteger(waitMinutes) || waitMinutes < 0 || waitMinutes > 1440) {
    throw refuse("The wait must be between 0 and 1440 minutes.")
  }
  if (pickupLocation.length > 200) throw refuse("The pickup location name is too long.")

  const service = deliveryService(req.scope)
  const config = await getConfig(req.scope)
  if (auto) {
    if (!isConnected()) throw refuse("Delhivery is not connected yet, so automatic booking can't be turned on.")
    if (!pickupLocation) throw refuse("Add the pickup location name first.")
    if (!config.auto) {
      try {
        await pincodeProblem("110001") // any answer shows the token works
      } catch (e) {
        throw refuse((e as Error).message)
      }
    }
  }
  await service.updateCourierConfigs({ id: config.id, auto, wait_minutes: waitMinutes, pickup_location: pickupLocation })

  if (config.auto && !auto) {
    // Orders still waiting must not all be booked by surprise when it is turned on again later.
    const waiting = await service.listCourierBookings({ status: ["waiting"] }, { take: 1000 })
    for (const b of waiting) {
      const halfDone = b.waybill || b.unsure
      await service.updateCourierBookings({
        id: b.id,
        status: halfDone ? "attention" : "manual",
        problem: halfDone ? "Booking was not finished. Press Try again." : null,
        book_after: null,
      })
    }
  }
  res.json({ settings: { auto, wait_minutes: waitMinutes, pickup_location: pickupLocation } })
}
