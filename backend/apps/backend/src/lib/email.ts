const BRAND = "#751E29"
const GOLD = "#C9A24B"
const WHATSAPP_NUMBER = "917819058084"

/** Small product photos made for email (storefront public/images/email), by Medusa product handle. */
const EMAIL_PHOTOS: Record<string, string> = {
  "sambrani-cup": "sambrani.jpg",
  "dhuni-incense-holder": "dhuni.jpg",
  "natural-cotton-wick": "wick.jpg",
}

export const storefrontUrl = () => (process.env.STOREFRONT_URL || "http://localhost:3000").replace(/\/$/, "")

/** Inbox that receives new-order alerts and customer replies (Google Workspace). */
export const storeEmail = () => process.env.STORE_EMAIL || process.env.GMAIL_SENDER || ""

/**
 * Inboxes that get the "new order" alert. Gmail files mail a mailbox sends to itself under Sent,
 * never the Inbox, so point this at a different mailbox than GMAIL_SENDER (comma-separated list).
 */
export const orderAlertEmails = () =>
  (process.env.ORDER_ALERT_EMAILS || storeEmail())
    .split(",")
    .map((e) => e.trim())
    .filter(Boolean)

/** Public backend URL, used for links into the Medusa admin. */
export const adminUrl = () => `${(process.env.MEDUSA_BACKEND_URL || "http://localhost:9000").replace(/\/$/, "")}/app`

const HTML_ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  "\"": "&quot;",
  "'": "&#39;",
}

const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => HTML_ESCAPES[c])

export const formatINR = (amount: number | string | null | undefined) =>
  `₹${Number(amount || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`

const emailImage = (file: string) => `${storefrontUrl()}/images/email/${file}`

/** WhatsApp chat with the store, opened with a message that already names the order. */
const whatsappUrl = (message: string) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`

/** Shared email frame: logo header, white card, footer with contact details. `preview` is the inbox snippet. */
function frame(inner: string, preview = "") {
  const contact = storeEmail()
  const shop = storefrontUrl()
  const link = (label: string, url: string) => `<a href="${escapeHtml(url)}" style="color:${BRAND};text-decoration:none">${escapeHtml(label)}</a>`
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"></head><body style="margin:0;background:#FAF6EE;font-family:Arial,sans-serif">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${escapeHtml(preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FAF6EE"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" style="max-width:560px;background:#ffffff;border:1px solid #E6DED2;border-top:4px solid ${BRAND};border-radius:12px" cellpadding="0" cellspacing="0">
<tr><td align="center" bgcolor="#ffffff" style="padding:24px 24px 20px;border-bottom:1px solid ${GOLD}"><a href="${escapeHtml(shop)}" style="text-decoration:none"><img src="${escapeHtml(emailImage("logo.png"))}" width="188" height="45" alt="Vistaaram" style="display:block;border:0;font-family:Georgia,serif;font-size:24px;color:${BRAND}"></a></td></tr>
<tr><td style="padding:28px 24px">
${inner}
</td></tr></table>
<p style="margin:20px 0 6px;font-size:13px;color:#5A4F46">${link("Shop", `${shop}/shop`)} &nbsp;·&nbsp; ${link("Track order", `${shop}/track`)} &nbsp;·&nbsp; ${link("Contact us", `${shop}/contact`)}</p>
<p style="margin:0;font-size:12px;line-height:1.6;color:#756D66">Vistaaram, a devotional brand from Devbhoomi Uttarakhand${contact ? `<br>${escapeHtml(contact)}` : ""}</p>
</td></tr></table></body></html>`
}

const button = (label: string, url: string) =>
  `<p style="margin:20px 0 24px"><a href="${escapeHtml(url)}" style="display:inline-block;background:${BRAND};color:#FAF6EE;text-decoration:none;padding:12px 28px;border-radius:999px;font-size:13px;font-weight:bold;letter-spacing:1px">${escapeHtml(label)}</a></p>`

const paragraph = (text: string) =>
  `<p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#4A423C">${escapeHtml(text)}</p>`

const heading = (text: string) =>
  `<h1 style="margin:0 0 16px;font-family:Georgia,serif;font-size:22px;font-weight:normal;color:${BRAND}">${escapeHtml(text)}</h1>`

/** Minimal branded email with one call-to-action button. */
export function renderActionEmail(opts: {
  subject: string
  heading: string
  paragraphs: string[]
  buttonLabel: string
  buttonUrl: string
  footnote?: string
}) {
  const footnote = opts.footnote
    ? `<p style="margin:0;font-size:12px;color:#8E8783">${escapeHtml(opts.footnote)}</p>`
    : ""
  const html = frame(
    `${heading(opts.heading)}${opts.paragraphs.map(paragraph).join("")}${button(opts.buttonLabel, opts.buttonUrl)}${footnote}`,
    opts.paragraphs[0]
  )
  const text = [opts.heading, "", ...opts.paragraphs, "", `${opts.buttonLabel}: ${opts.buttonUrl}`, opts.footnote ?? ""].join("\n")
  return { subject: opts.subject, html, text }
}

export type EmailOrder = {
  id: string
  display_id: number
  email?: string | null
  item_subtotal?: number | null
  shipping_total?: number | null
  discount_total?: number | null
  total?: number | null
  items?: ({ title?: string | null; product_title?: string | null; variant_title?: string | null; quantity: number; subtotal?: number | null; product_handle?: string | null; thumbnail?: string | null } | null)[] | null
  shipping_address?: {
    first_name?: string | null
    last_name?: string | null
    address_1?: string | null
    address_2?: string | null
    city?: string | null
    province?: string | null
    postal_code?: string | null
    phone?: string | null
  } | null
}

export const ORDER_EMAIL_FIELDS = [
  "id",
  "display_id",
  "email",
  "item_subtotal",
  "shipping_total",
  "discount_total",
  "total",
  "items.title",
  "items.product_title",
  "items.variant_title",
  "items.quantity",
  "items.subtotal",
  "items.product_handle",
  "items.thumbnail",
  "shipping_address.*",
  "payment_collections.payment_sessions.provider_id",
]

function addressLines(order: EmailOrder) {
  const a = order.shipping_address
  if (!a) return []
  return [
    `${a.first_name ?? ""} ${a.last_name ?? ""}`.trim(),
    [a.address_1, a.address_2].filter(Boolean).join(", "),
    `${a.city ?? ""}, ${a.province ?? ""} – ${a.postal_code ?? ""}`,
    a.phone ?? "",
  ].filter(Boolean)
}

type EmailItem = NonNullable<NonNullable<EmailOrder["items"]>[number]>

const itemName = (i: EmailItem) => i.product_title || i.title || ""

/** Variant titles carry an old "— Save 10%" note that customers shouldn't see on their order. */
const itemVariant = (i: EmailItem) => (i.variant_title ?? "").replace(/\s*[—–-]\s*Save \d+%$/i, "")

function itemPhoto(i: EmailItem) {
  const file = EMAIL_PHOTOS[i.product_handle ?? ""]
  if (file) return emailImage(file)
  return i.thumbnail?.startsWith("https://") ? i.thumbnail : null
}

/** Items, totals and delivery address as an HTML block plus a plain-text version. */
function orderSummary(order: EmailOrder, paymentLabel: string) {
  const items = (order.items ?? []).filter((i): i is NonNullable<typeof i> => !!i)
  const row = (label: string, value: string, strong = false) =>
    `<tr><td style="padding:4px 0;font-size:14px;color:#5A4F46${strong ? ";font-weight:bold;color:" + BRAND : ""}">${escapeHtml(label)}</td><td align="right" style="padding:4px 0;font-size:14px;color:#4A423C${strong ? ";font-weight:bold;color:" + BRAND : ""}">${escapeHtml(value)}</td></tr>`
  const itemRows = items
    .map((i) => {
      const photo = itemPhoto(i)
      const variant = itemVariant(i)
      return `<tr><td width="64" style="padding:8px 12px 8px 0">${
        photo
          ? `<img src="${escapeHtml(photo)}" width="64" height="64" alt="" style="display:block;border:0;border-radius:8px;background:#EFE5D3">`
          : ""
      }</td><td style="padding:8px 0;font-size:14px;line-height:1.5;color:#4A423C"><strong>${escapeHtml(itemName(i))}</strong><br><span style="font-size:13px;color:#756D66">${variant ? `${escapeHtml(variant)} · ` : ""}Qty ${i.quantity}</span></td><td align="right" style="padding:8px 0 8px 8px;font-size:14px;color:#4A423C;white-space:nowrap">${escapeHtml(formatINR(i.subtotal))}</td></tr>`
    })
    .join("")
  const shipping = Number(order.shipping_total) === 0 ? "FREE" : formatINR(order.shipping_total)
  const discount = Number(order.discount_total) > 0 ? row("Discount", `-${formatINR(order.discount_total)}`) : ""
  const address = addressLines(order)

  const html = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #E6DED2;margin:8px 0 0;padding:8px 0">
${itemRows}
</table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #E6DED2;border-bottom:1px solid #E6DED2;margin:0 0 20px;padding:8px 0">
${row("Subtotal", formatINR(order.item_subtotal))}
${row("Shipping", shipping)}
${discount}
${row(`Total (${paymentLabel})`, formatINR(order.total), true)}
</table>
${address.length ? `<p style="margin:0 0 4px;font-size:13px;font-weight:bold;color:#4A423C">Delivering to</p><p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#5A4F46">${address.map(escapeHtml).join("<br>")}</p>` : ""}`

  const text = [
    ...items.map((i) => `${itemName(i)}${itemVariant(i) ? ` — ${itemVariant(i)}` : ""} x ${i.quantity}: ${formatINR(i.subtotal)}`),
    `Subtotal: ${formatINR(order.item_subtotal)}`,
    `Shipping: ${shipping}`,
    ...(Number(order.discount_total) > 0 ? [`Discount: -${formatINR(order.discount_total)}`] : []),
    `Total (${paymentLabel}): ${formatINR(order.total)}`,
    ...(address.length ? ["", "Delivering to:", ...address] : []),
  ].join("\n")

  return { html, text }
}

/** Order email with the order summary. `customerHelp` adds the WhatsApp and reply help shown to customers. */
export function renderOrderEmail(opts: {
  subject: string
  heading: string
  paragraphs: string[]
  order: EmailOrder
  paymentLabel: string
  buttonLabel?: string
  buttonUrl?: string
  extraHtml?: string
  extraText?: string
  customerHelp?: boolean
}) {
  const summary = orderSummary(opts.order, opts.paymentLabel)
  const cta = opts.buttonLabel && opts.buttonUrl ? button(opts.buttonLabel, opts.buttonUrl) : ""
  const helpUrl = whatsappUrl(`Hi Vistaaram, I need help with order #${opts.order.display_id}`)
  const help = opts.customerHelp
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FAF6EE;border-radius:8px"><tr><td style="padding:16px;font-size:14px;line-height:1.6;color:#4A423C"><strong>Need help with this order?</strong><br><a href="${escapeHtml(helpUrl)}" style="color:${BRAND};font-weight:bold">Chat with us on WhatsApp</a> or just reply to this email.</td></tr></table>`
    : ""
  const html = frame(
    `${heading(opts.heading)}${opts.paragraphs.map(paragraph).join("")}${opts.extraHtml ?? ""}${cta}${summary.html}${help}`,
    opts.paragraphs[0]
  )
  const text = [
    opts.heading,
    "",
    ...opts.paragraphs,
    ...(opts.extraText ? ["", opts.extraText] : []),
    "",
    summary.text,
    ...(opts.buttonUrl ? ["", `${opts.buttonLabel}: ${opts.buttonUrl}`] : []),
    ...(opts.customerHelp ? ["", `Need help? WhatsApp us: ${helpUrl} or just reply to this email.`] : []),
  ].join("\n")
  return { subject: opts.subject, html, text }
}
