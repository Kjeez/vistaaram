import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import { bookOrder, getBooking } from "../../../../../lib/delivery"

/** Books one order now, without waiting for the timer. */
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  await bookOrder(req.scope, req.params.order_id, true)
  const booking = await getBooking(req.scope, req.params.order_id)
  if (booking?.status !== "booked") {
    const reason = booking?.status === "cancelled" ? "This order is cancelled." : booking?.problem
    throw new MedusaError(MedusaError.Types.NOT_ALLOWED, reason || "The order was not booked.")
  }
  res.json({ waybill: booking.waybill })
}
