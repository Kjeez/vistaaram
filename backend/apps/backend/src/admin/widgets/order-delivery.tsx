import { defineWidgetConfig } from "@medusajs/admin-sdk"
import type { AdminOrder, DetailWidgetProps } from "@medusajs/framework/types"
import { Container, Heading } from "@medusajs/ui"
import { useQuery } from "@tanstack/react-query"
import { type DeliveriesResponse, DeliveryActions, DeliveryDetail, DeliveryStatus } from "../components/delivery"
import { request } from "../components/website-page"

/** Delhivery booking of one order, on the order's page. */
const OrderDeliveryWidget = ({ data: order }: DetailWidgetProps<AdminOrder>) => {
  const { data } = useQuery({
    queryKey: ["deliveries", order.id],
    queryFn: () => request<DeliveriesResponse>(`/admin/deliveries?order_id=${order.id}`),
  })
  if (!data) return null
  const delivery = data.deliveries[0]

  return (
    <Container className="flex flex-col gap-y-3 px-6 py-4">
      <div className="flex items-center justify-between gap-x-2">
        <Heading level="h2">Delhivery</Heading>
        <DeliveryStatus delivery={delivery} />
      </div>
      <DeliveryDetail delivery={delivery} />
      <div><DeliveryActions orderId={order.id} delivery={delivery} connected={data.connected} /></div>
    </Container>
  )
}

export const config = defineWidgetConfig({ zone: "order.details.side.before" })

export default OrderDeliveryWidget
