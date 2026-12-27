import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import { labelUrl } from "../../../../../lib/delhivery"
import { getBooking } from "../../../../../lib/delivery"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const booking = await getBooking(req.scope, req.params.order_id)
  if (!booking?.waybill) throw new MedusaError(MedusaError.Types.NOT_FOUND, "This order has no Delhivery booking.")
  try {
    res.json({ url: await labelUrl(booking.waybill) })
  } catch (e) {
    throw new MedusaError(MedusaError.Types.NOT_ALLOWED, (e as Error).message)
  }
}
