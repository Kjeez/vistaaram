/**
 * Delhivery B2C API (https://one.delhivery.com/developer-portal/documents).
 * DELHIVERY_API_TOKEN comes from Delhivery One > Settings > API Setup.
 */
const baseUrl = () => (process.env.DELHIVERY_BASE_URL || "https://track.delhivery.com").replace(/\/$/, "")

export const isConnected = () => Boolean(process.env.DELHIVERY_API_TOKEN)

export const trackingUrl = (waybill: string) => `https://www.delhivery.com/track-v2/package/${encodeURIComponent(waybill)}`

/**
 * `unsure`: the request may have gone through (timeout, server error).
 * `retry`: trying again later can work without anyone changing anything.
 */
export class DelhiveryError extends Error {
  constructor(message: string, readonly opts: { unsure?: boolean; retry?: boolean } = {}) {
    super(message)
  }
}

async function call(path: string, init: RequestInit = {}): Promise<any> {
  let res: Response
  let text: string
  try {
    res = await fetch(`${baseUrl()}${path}`, {
      ...init,
      headers: { Accept: "application/json", Authorization: `Token ${process.env.DELHIVERY_API_TOKEN}`, ...init.headers },
      signal: AbortSignal.timeout(30_000),
    })
    text = await res.text()
  } catch {
    throw new DelhiveryError("Delhivery did not answer.", { unsure: true, retry: true })
  }
  if (res.status === 401 || /login or api key required|authentication credentials/i.test(text.slice(0, 500))) {
    throw new DelhiveryError("Delhivery refused the API token. Check it in Delhivery One > Settings > API Setup.")
  }
  if (res.status === 403 || res.status === 429) {
    throw new DelhiveryError("Delhivery is refusing requests for now.", { retry: true })
  }
  let body: any
  try {
    body = JSON.parse(text)
  } catch {
    body = undefined
  }
  if (res.status >= 500 || body === undefined) {
    throw new DelhiveryError(`Delhivery had a problem (${res.status}).`, { unsure: true, retry: true })
  }
  if (!res.ok) {
    throw new DelhiveryError(remark(body) || `Delhivery refused the request (${res.status}).`)
  }
  return body
}

/** The human-readable reason in a Delhivery answer, wherever it was put. */
function remark(body: any): string {
  const pack = body?.packages?.[0]
  const found = [pack?.remarks, body?.rmk, body?.error, body?.remark, body?.message, body?.detail, body?.Error]
    .flat()
    .filter((r) => typeof r === "string" && r.trim())
  return found.join(" ").slice(0, 400)
}

/** null when Delhivery delivers prepaid parcels there, otherwise the reason it doesn't. */
export async function pincodeProblem(pincode: string): Promise<string | null> {
  const body = await call(`/c/api/pin-codes/json/?filter_codes=${encodeURIComponent(pincode)}`)
  if (!Array.isArray(body?.delivery_codes)) {
    throw new DelhiveryError("Delhivery's pincode answer could not be read.", { retry: true })
  }
  const code = body.delivery_codes[0]?.postal_code
  if (!code) return `Delhivery does not deliver to pincode ${pincode}.`
  if (code.remarks) return `Delhivery has paused delivery to pincode ${pincode} (${code.remarks}).`
  return code.pre_paid === "Y" ? null : `Delhivery does not take prepaid parcels for pincode ${pincode}.`
}

export type Parcel = {
  ref: string
  name: string
  phone: string
  address: string
  city: string
  state: string
  pincode: string
  products: string
  quantity: number
  total: number
  weight: number
  length: number
  width: number
  height: number
  hsn?: string
  orderDate: string
}

/** Delhivery rejects these characters in a shipment. */
const clean = (s: string) => s.replace(/[&#%;\\"]/g, " ").replace(/\s+/g, " ").trim()

/** Books a prepaid parcel and returns its waybill (tracking ID). */
export async function createShipment(parcel: Parcel, pickupLocation: string): Promise<string> {
  const data = {
    shipments: [
      {
        name: clean(parcel.name),
        add: clean(parcel.address),
        pin: parcel.pincode,
        city: clean(parcel.city),
        state: clean(parcel.state),
        country: "India",
        phone: parcel.phone,
        order: parcel.ref,
        payment_mode: "Prepaid",
        products_desc: clean(parcel.products).slice(0, 250),
        hsn_code: parcel.hsn ?? "",
        cod_amount: "0",
        order_date: parcel.orderDate,
        total_amount: String(parcel.total),
        seller_name: "Vistaaram",
        quantity: String(parcel.quantity),
        waybill: "",
        weight: String(parcel.weight),
        shipment_length: String(parcel.length),
        shipment_width: String(parcel.width),
        shipment_height: String(parcel.height),
        shipping_mode: "Surface",
      },
    ],
    pickup_location: { name: pickupLocation },
  }
  const body = await call("/api/cmu/create.json", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ format: "json", data: JSON.stringify(data) }),
  })
  const pack = body?.packages?.[0]
  const failed = body?.success === false || /fail/i.test(pack?.status ?? "")
  if (!failed && pack?.waybill) return String(pack.waybill)
  if (failed) throw new DelhiveryError(remark(body) || "Delhivery refused the booking without giving a reason.")
  throw new DelhiveryError("Delhivery's booking answer could not be read.", { unsure: true, retry: true })
}

export type Tracking = { waybill: string; status: string; type: string; location: string }

function readTracking(body: any): Tracking[] {
  return (Array.isArray(body?.ShipmentData) ? body.ShipmentData : [])
    .map((d: any) => d?.Shipment)
    .filter((s: any) => s?.AWB && s?.Status)
    .map((s: any) => ({
      waybill: String(s.AWB),
      status: String(s.Status.Status ?? ""),
      type: String(s.Status.StatusType ?? ""),
      location: String(s.Status.StatusLocation ?? ""),
    }))
}

/** Up to 50 waybills per call (Delhivery's limit). */
export async function track(waybills: string[]): Promise<Tracking[]> {
  return readTracking(await call(`/api/v1/packages/json/?waybill=${waybills.map(encodeURIComponent).join(",")}&ref_ids=`))
}

/** The waybill already made for our reference, or null if Delhivery has none. */
export async function findByRef(ref: string): Promise<string | null> {
  const none = /no such|does not exist|not found/i
  let body: any
  try {
    body = await call(`/api/v1/packages/json/?waybill=&ref_ids=${encodeURIComponent(ref)}`)
  } catch (e) {
    if (e instanceof DelhiveryError && none.test(e.message)) return null
    throw e
  }
  const [found] = readTracking(body)
  if (found) return found.waybill
  // Only a clear "no such order" may lead to a new booking.
  if (none.test(remark(body))) return null
  if (Array.isArray(body?.ShipmentData) && body.ShipmentData.length === 0) return null
  throw new DelhiveryError("Could not check whether Delhivery already has this parcel.", { unsure: true, retry: true })
}

export async function cancelShipment(waybill: string): Promise<void> {
  const body = await call("/api/p/edit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ waybill, cancellation: "true" }),
  })
  if (body?.status === false || body?.success === false || /fail/i.test(String(body?.status ?? "")) || body?.error) {
    throw new DelhiveryError(remark(body) || "Delhivery did not cancel the parcel.")
  }
}

/** A link to the printable 4x6 label. It expires, so it is asked for each time. */
export async function labelUrl(waybill: string): Promise<string> {
  const body = await call(`/api/p/packing_slip?wbns=${encodeURIComponent(waybill)}&pdf=true&pdf_size=4R`)
  const pack = body?.packages?.[0] ?? {}
  const link = [pack.pdf_download_link, ...Object.values(pack)].find((v) => typeof v === "string" && /^https:\/\//.test(v))
  if (!link) throw new DelhiveryError("The label is not ready yet. Try again in a minute, or print it from Delhivery One.")
  return link as string
}
