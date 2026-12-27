import { model } from "@medusajs/framework/utils"

/** The single row of courier settings, edited under Orders > Deliveries. */
const CourierConfig = model.define("courier_config", {
  id: model.id({ prefix: "ccfg" }).primaryKey(),
  auto: model.boolean().default(false),
  wait_minutes: model.number().default(30),
  /** Must match the pickup location name in Delhivery One exactly. */
  pickup_location: model.text().default(""),
})

export default CourierConfig
