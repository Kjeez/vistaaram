import { MedusaService } from "@medusajs/framework/utils"
import CourierBooking from "./models/courier-booking"
import CourierConfig from "./models/courier-config"

class DeliveryModuleService extends MedusaService({
  CourierBooking,
  CourierConfig,
}) {}

export default DeliveryModuleService
