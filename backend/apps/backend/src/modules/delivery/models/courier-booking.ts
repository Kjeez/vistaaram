import { model } from "@medusajs/framework/utils"

/** One row per order: where its Delhivery booking stands. */
const CourierBooking = model
  .define("courier_booking", {
    id: model.id({ prefix: "cbook" }).primaryKey(),
    order_id: model.text(),
    status: model
      .enum([
        "waiting", // will be booked at book_after
        "booking", // being booked now
        "booked", // has a tracking ID, waiting for pickup
        "shipped", // picked up
        "delivered",
        "returning", // on its way back to us
        "returned",
        "attention", // needs a person; see `problem`
        "manual", // not booked automatically
        "cancelled",
      ])
      .default("waiting"),
    book_after: model.dateTime().nullable(),
    /** Failed tries since the last success or manual retry. */
    tries: model.number().default(0),
    /** Number in the reference sent to Delhivery, so a new booking never reuses an old one. */
    ref_no: model.number().default(1),
    /** The last try had no clear answer, so Delhivery must be asked before booking again. */
    unsure: model.boolean().default(false),
    waybill: model.text().nullable(),
    fulfillment_id: model.text().nullable(),
    courier_status: model.text().nullable(),
    checked_at: model.dateTime().nullable(),
    problem: model.text().nullable(),
  })
  .indexes([
    { on: ["order_id"], unique: true, where: "deleted_at IS NULL" },
    { on: ["status"] },
  ])

export default CourierBooking
