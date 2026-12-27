import { Badge, Button, Text, toast } from "@medusajs/ui"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { request } from "./website-page"

export type Delivery = {
  order_id: string
  display_id?: number
  customer: string
  status: string
  book_after: string | null
  waybill: string | null
  courier_status: string | null
  problem: string | null
}

export type DeliveriesResponse = {
  connected: boolean
  settings: { auto: boolean; wait_minutes: number; pickup_location: string }
  missing_sizes: { product_id: string; title: string }[]
  deliveries: Delivery[]
}

const STATUS: Record<string, [string, "green" | "blue" | "orange" | "red" | "grey"]> = {
  waiting: ["Will be booked", "blue"],
  booking: ["Booking", "blue"],
  booked: ["Ready to pack", "orange"],
  shipped: ["On its way", "blue"],
  delivered: ["Delivered", "green"],
  returning: ["Coming back", "red"],
  returned: ["Returned", "red"],
  attention: ["Needs attention", "red"],
  manual: ["Not automatic", "grey"],
  cancelled: ["Cancelled", "grey"],
}

const HAS_PARCEL = ["booked", "shipped", "delivered", "returning", "returned"]

export function DeliveryStatus({ delivery }: { delivery?: Delivery }) {
  const [label, color] = STATUS[delivery?.status ?? ""] ?? ["Not booked", "grey"]
  return <Badge size="2xsmall" color={color}>{label}</Badge>
}

/** The line that explains the status: tracking ID, booking time or what went wrong. */
export function DeliveryDetail({ delivery }: { delivery?: Delivery }) {
  return (
    <div className="flex flex-col gap-y-1">
      {delivery?.waybill && (
        <Text size="small">
          <a
            className="text-ui-fg-interactive"
            href={`https://www.delhivery.com/track-v2/package/${encodeURIComponent(delivery.waybill)}`}
            target="_blank"
            rel="noreferrer"
          >
            {delivery.waybill}
          </a>
          {delivery.courier_status && <span className="text-ui-fg-subtle"> · {delivery.courier_status}</span>}
        </Text>
      )}
      {delivery?.status === "waiting" && delivery.book_after && (
        <Text size="small" className="text-ui-fg-subtle">
          After {new Date(delivery.book_after).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
        </Text>
      )}
      {delivery?.problem && <Text size="small" className="text-ui-fg-error">{delivery.problem}</Text>}
    </div>
  )
}

export function DeliveryActions({ orderId, delivery, connected }: { orderId: string; delivery?: Delivery; connected: boolean }) {
  const queryClient = useQueryClient()
  const book = useMutation({
    mutationFn: () => request<{ waybill: string }>(`/admin/deliveries/${orderId}/book`, { method: "POST" }),
    onSuccess: ({ waybill }) => toast.success(`Booked. Tracking ID ${waybill}`),
    onError: (e: Error) => toast.error(e.message),
    onSettled: () => queryClient.invalidateQueries(),
  })
  const label = useMutation({
    // The tab is opened by the click itself, or the browser would block it as a pop-up.
    mutationFn: async (tab: Window | null) => {
      try {
        const { url } = await request<{ url: string }>(`/admin/deliveries/${orderId}/label`)
        if (tab) tab.location.href = url
      } catch (e) {
        tab?.close()
        throw e
      }
    },
    onError: (e: Error) => toast.error(e.message),
  })

  if (delivery?.waybill && HAS_PARCEL.includes(delivery.status)) {
    return (
      <Button size="small" variant="secondary" isLoading={label.isPending} onClick={() => label.mutate(window.open("", "_blank"))}>
        Print label
      </Button>
    )
  }
  return (
    <Button size="small" variant="secondary" disabled={!connected} isLoading={book.isPending} onClick={() => book.mutate()}>
      {delivery?.status === "attention" ? "Try again" : "Book now"}
    </Button>
  )
}
