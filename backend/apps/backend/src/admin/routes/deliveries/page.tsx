import { defineRouteConfig } from "@medusajs/admin-sdk"
import { Badge, Button, Container, Heading, Input, Label, Switch, Table, Text, toast } from "@medusajs/ui"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { type DeliveriesResponse, DeliveryActions, DeliveryDetail, DeliveryStatus } from "../../components/delivery"
import { request } from "../../components/website-page"

const Settings = ({ data }: { data: DeliveriesResponse }) => {
  const queryClient = useQueryClient()
  const saved = data.settings
  const [form, setForm] = useState({ ...saved, wait_minutes: String(saved.wait_minutes) })
  useEffect(
    () => setForm({ ...saved, wait_minutes: String(saved.wait_minutes) }),
    [saved.auto, saved.wait_minutes, saved.pickup_location]
  )

  const { mutate, isPending } = useMutation({
    mutationFn: () =>
      request("/admin/deliveries/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, wait_minutes: form.wait_minutes.trim() === "" ? null : Number(form.wait_minutes) }),
      }),
    onSuccess: () => {
      toast.success("Delivery settings saved")
      queryClient.invalidateQueries({ queryKey: ["deliveries"] })
    },
    onError: (e: Error) => toast.error(e.message),
  })

  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <div>
          <Heading level="h1">Deliveries</Heading>
          <Text size="small" className="text-ui-fg-subtle">Paid orders are booked with Delhivery, and the tracking ID is saved on the order.</Text>
        </div>
        <Badge size="2xsmall" color={data.connected ? "green" : "orange"}>
          {data.connected ? "Delhivery token added" : "Delhivery not connected"}
        </Badge>
      </div>
      <form
        className="flex flex-col gap-y-4 px-6 py-4"
        onSubmit={(e) => {
          e.preventDefault()
          mutate()
        }}
      >
        <div className="flex items-center gap-x-3">
          <Switch id="auto" checked={form.auto} onCheckedChange={(auto) => setForm({ ...form, auto })} />
          <div>
            <Label htmlFor="auto" weight="plus">Book paid orders automatically</Label>
            <Text size="small" className="text-ui-fg-subtle">Only for orders placed while this is on. Each booking is charged by Delhivery.</Text>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-y-1">
            <Label htmlFor="wait" size="small" weight="plus">Wait before booking (minutes)</Label>
            <Input id="wait" inputMode="numeric" value={form.wait_minutes} onChange={(e) => setForm({ ...form, wait_minutes: e.target.value })} />
          </div>
          <div className="flex flex-col gap-y-1">
            <Label htmlFor="pickup" size="small" weight="plus">Pickup location name</Label>
            <Input id="pickup" value={form.pickup_location} onChange={(e) => setForm({ ...form, pickup_location: e.target.value })} />
            <Text size="xsmall" className="text-ui-fg-subtle">Exactly as written in Delhivery One, including capital letters and spaces.</Text>
          </div>
        </div>
        <div><Button type="submit" size="small" isLoading={isPending}>Save</Button></div>
      </form>
      {data.missing_sizes.length > 0 && (
        <div className="px-6 py-4">
          <Text size="small" weight="plus">Weight and box size needed</Text>
          <Text size="small" className="text-ui-fg-subtle">
            These can't be booked until you add the packed weight (grams) and length, width and height (cm) to the product or variant.
          </Text>
          <ul className="mt-2 flex flex-col gap-y-1">
            {data.missing_sizes.map((m) => (
              <li key={m.title}><Link className="txt-small text-ui-fg-interactive" to={`/products/${m.product_id}`}>{m.title}</Link></li>
            ))}
          </ul>
        </div>
      )}
    </Container>
  )
}

/** Orders > Deliveries. */
const DeliveriesPage = () => {
  const { data, error } = useQuery({
    queryKey: ["deliveries"],
    queryFn: () => request<DeliveriesResponse>("/admin/deliveries"),
    refetchInterval: 60_000,
  })
  if (error) return <Container><Text>{(error as Error).message}</Text></Container>
  if (!data) return null

  return (
    <div className="flex flex-col gap-y-3">
      <Settings data={data} />
      <Container className="p-0">
        <Heading level="h2" className="px-6 py-4">Latest deliveries</Heading>
        {data.deliveries.length === 0 ? (
          <Text size="small" className="px-6 pb-6 text-ui-fg-subtle">Nothing booked yet.</Text>
        ) : (
          <Table>
            <Table.Header>
              <Table.Row>
                <Table.HeaderCell>Order</Table.HeaderCell>
                <Table.HeaderCell>Customer</Table.HeaderCell>
                <Table.HeaderCell>Status</Table.HeaderCell>
                <Table.HeaderCell>Tracking</Table.HeaderCell>
                <Table.HeaderCell />
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {data.deliveries.map((d) => (
                <Table.Row key={d.order_id}>
                  <Table.Cell><Link className="text-ui-fg-interactive" to={`/orders/${d.order_id}`}>#{d.display_id}</Link></Table.Cell>
                  <Table.Cell>{d.customer}</Table.Cell>
                  <Table.Cell><DeliveryStatus delivery={d} /></Table.Cell>
                  <Table.Cell className="max-w-md whitespace-normal py-2"><DeliveryDetail delivery={d} /></Table.Cell>
                  <Table.Cell className="text-right"><DeliveryActions orderId={d.order_id} delivery={d} connected={data.connected} /></Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
        )}
      </Container>
    </div>
  )
}

export const config = defineRouteConfig({ label: "Deliveries", nested: "/orders" })

export default DeliveriesPage
