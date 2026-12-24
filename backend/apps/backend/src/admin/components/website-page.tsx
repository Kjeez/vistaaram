import { ArrowDownMini, ArrowUpMini, Plus, Trash } from "@medusajs/icons"
import { Button, Container, FocusModal, Heading, IconButton, Input, Label, StatusBadge, Text, Textarea, toast, usePrompt } from "@medusajs/ui"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { type ReactNode, useId, useRef, useState } from "react"
import type { StoredPage, WebsitePageType } from "../../lib/website-page"

type Page = WebsitePageType
type Product = {
  id: string
  handle: string
  title: string
  status: string
  images: { url: string }[]
  variants: { id: string; sku: string; title: string; price: number | null }[]
  page: StoredPage | null
}

export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, { credentials: "include", ...init })
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(body?.message || "Something went wrong. Please try again.")
  return body
}

/** The saved page, or an empty one, matched to the product's current photos and variants. */
function pageFor(product: Product): Page {
  const { slug: _, ...saved } = product.page ?? ({} as Partial<StoredPage>)
  return {
    category: "",
    badge: "",
    cardTitle: "",
    cardText: "",
    searchText: "",
    highlights: [],
    details: [],
    about: { menuLabel: "About", eyebrow: "", title: "", intro: "", items: [] },
    howToUse: { title: "How to use it", image: "", imageAlt: "", steps: [] },
    rituals: { title: "", intro: "", cards: [] },
    process: { eyebrow: "", title: "", image: "", imageAlt: "", steps: [] },
    faqs: [],
    reviewHint: "",
    google: null,
    ...saved,
    photos: product.images.map(({ url }) => ({ url, alt: saved.photos?.find((p) => p.url === url)?.alt ?? "" })),
    packs: product.variants.map(
      (v) =>
        saved.packs?.find((p) => p.variantId === v.id) ?? {
          variantId: v.id,
          label: v.title,
          contents: "",
          tagline: "",
          badge: "",
          mrp: null,
        }
    ),
  }
}

/* ---------- Form pieces ---------- */

type FieldProps = { label: string; value: string; onChange: (value: string) => void; hint?: string; long?: boolean; max?: number }

function Field({ label, value, onChange, hint, long, max }: FieldProps) {
  const id = useId()
  const Control = long ? Textarea : Input
  return (
    <div className="flex flex-col gap-y-1">
      <Label htmlFor={id} size="small" weight="plus">{label}</Label>
      <Control id={id} value={value} maxLength={max} onChange={(e) => onChange(e.target.value)} {...(long ? { rows: 3 } : {})} />
      {hint && <Text size="xsmall" className="text-ui-fg-subtle">{hint}</Text>}
    </div>
  )
}

function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-y-4 border-b border-ui-border-base py-8 last:border-b-0">
      <div>
        <Heading level="h2">{title}</Heading>
        {hint && <Text size="small" className="text-ui-fg-subtle">{hint}</Text>}
      </div>
      {children}
    </section>
  )
}

/** Entries that can be added, removed and moved up or down. */
function List<T>({ items, onChange, create, name, children }: {
  items: T[]
  onChange: (items: T[]) => void
  create: () => T
  /** One entry, in lower case: "step", "question". */
  name: string
  children: (item: T, set: (change: Partial<T> | T) => void) => ReactNode
}) {
  const move = (from: number, to: number) => {
    const next = [...items]
    next.splice(to, 0, ...next.splice(from, 1))
    onChange(next)
  }
  return (
    <div className="flex flex-col gap-y-3">
      {items.map((item, i) => (
        <div key={i} className="flex gap-x-3 rounded-lg border border-ui-border-base bg-ui-bg-subtle p-3">
          <div className="flex flex-1 flex-col gap-y-3">
            {children(item, (change) =>
              onChange(items.map((it, j) => (j !== i ? it : typeof change === "object" ? { ...it, ...change } : change)))
            )}
          </div>
          <div className="flex shrink-0 self-start">
            <IconButton type="button" size="small" variant="transparent" disabled={i === 0} aria-label={`Move ${name} ${i + 1} up`} onClick={() => move(i, i - 1)}>
              <ArrowUpMini />
            </IconButton>
            <IconButton type="button" size="small" variant="transparent" disabled={i === items.length - 1} aria-label={`Move ${name} ${i + 1} down`} onClick={() => move(i, i + 1)}>
              <ArrowDownMini />
            </IconButton>
            <IconButton type="button" size="small" variant="transparent" aria-label={`Remove ${name} ${i + 1}`} onClick={() => onChange(items.filter((_, j) => j !== i))}>
              <Trash />
            </IconButton>
          </div>
        </div>
      ))}
      <Button type="button" size="small" variant="secondary" className="self-start" onClick={() => onChange([...items, create()])}>
        <Plus /> Add {name}
      </Button>
    </div>
  )
}

function PhotoField({ value, onChange, storefront }: { value: string; onChange: (url: string) => void; storefront: string }) {
  const input = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)

  const upload = async (file?: File) => {
    if (!file) return
    if (file.size > 5 * 1024 * 1024) return void toast.error("Please choose a photo smaller than 5 MB.")
    setUploading(true)
    try {
      const body = new FormData()
      body.append("files", file)
      const { files } = await request<{ files: { url: string }[] }>("/admin/uploads", { method: "POST", body })
      onChange(files[0].url)
    } catch (err) {
      toast.error((err as Error).message)
    } finally {
      setUploading(false)
      if (input.current) input.current.value = ""
    }
  }

  return (
    <div className="flex items-center gap-x-4">
      {value ? (
        <img src={value.startsWith("/") ? storefront + value : value} alt="" className="h-20 w-20 rounded-md object-cover" />
      ) : (
        <div className="flex h-20 w-20 items-center justify-center rounded-md border border-dashed border-ui-border-strong">
          <Text size="xsmall" className="text-ui-fg-subtle">No photo</Text>
        </div>
      )}
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" aria-label="Choose photo" onChange={(e) => upload(e.target.files?.[0])} />
      <Button type="button" size="small" variant="secondary" isLoading={uploading} onClick={() => input.current?.click()}>
        {value ? "Change photo" : "Upload photo"}
      </Button>
      {value && (
        <Button type="button" size="small" variant="transparent" onClick={() => onChange("")}>Remove</Button>
      )}
    </div>
  )
}

/* ---------- The form ---------- */

function PageForm({ product, storefront, onSaved, onDirty }: { product: Product; storefront: string; onSaved: () => void; onDirty: () => void }) {
  const [page, setPage] = useState<Page>(() => pageFor(product))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  const set = (change: Partial<Page>) => {
    onDirty()
    setPage((p) => ({ ...p, ...change }))
  }
  const part = <K extends "about" | "howToUse" | "rituals" | "process">(key: K) => (change: Partial<Page[K]>) =>
    set({ [key]: { ...page[key], ...change } } as Partial<Page>)
  const about = part("about")
  const howToUse = part("howToUse")
  const rituals = part("rituals")
  const process = part("process")
  const google = (change: Partial<NonNullable<Page["google"]>>) => page.google && set({ google: { ...page.google, ...change } })

  const save = async () => {
    setSaving(true)
    setError("")
    try {
      await request(`/admin/products/${product.id}/website-page`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(page),
      })
      toast.success("Saved. The website shows it in about a minute.")
      onSaved()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <FocusModal.Header>
        <div className="flex items-center gap-x-4">
          {error && <Text size="small" role="alert" className="text-ui-fg-error">{error}</Text>}
          <Button size="small" isLoading={saving} onClick={save}>Save</Button>
        </div>
      </FocusModal.Header>
      <FocusModal.Body className="overflow-y-auto">
        <div className="mx-auto w-full max-w-[760px] px-6 py-8">
          <FocusModal.Title asChild><Heading>{product.title}</Heading></FocusModal.Title>
          <FocusModal.Description asChild>
            <Text className="text-ui-fg-subtle">
              Change the name, photos and prices on the product itself (Edit, Media and Variants → Edit prices). Everything else on
              its website page is here. A section with no entries is hidden.
            </Text>
          </FocusModal.Description>

          <Section title="Top of the page">
            <Field label="Small heading above the name" value={page.category} max={60} onChange={(category) => set({ category })} />
            <Field label="Badge on the photo" value={page.badge} max={24} hint="For example: New, Bestseller" onChange={(badge) => set({ badge })} />
            <Field label="Short description" long value={page.cardText} max={200} hint="Shown on product cards, and under the price when there is one pack" onChange={(cardText) => set({ cardText })} />
            <Field label="Shorter name for cards (optional)" value={page.cardTitle} max={80} onChange={(cardTitle) => set({ cardTitle })} />
            <Field label="Description for Google (optional)" long value={page.searchText} max={400} hint="Uses the short description when empty" onChange={(searchText) => set({ searchText })} />
            <div>
              <Label size="small" weight="plus">Highlights</Label>
              <Text size="xsmall" className="text-ui-fg-subtle">The first three are shown beside the photo</Text>
            </div>
            <List name="highlight" items={page.highlights} create={() => ""} onChange={(highlights) => set({ highlights })}>
              {(h, change) => <Input aria-label="Highlight" value={h} maxLength={60} onChange={(e) => change(e.target.value)} />}
            </List>
          </Section>

          <Section title="Packs" hint="Checkout charges the price set on the variant. The MRP is only shown crossed out.">
            {page.packs.map((pack, i) => {
              const variant = product.variants[i]
              const change = (c: Partial<Page["packs"][number]>) => set({ packs: page.packs.map((p, j) => (j === i ? { ...p, ...c } : p)) })
              return (
                <div key={pack.variantId} className="flex flex-col gap-y-3 rounded-lg border border-ui-border-base bg-ui-bg-subtle p-3">
                  <Text size="small" weight="plus">
                    {variant.title}: {variant.price ? `price ₹${variant.price}` : "no ₹ price yet, so it is not on the website"}
                  </Text>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Field label="Name" value={pack.label} max={60} onChange={(label) => change({ label })} />
                    <div className="flex flex-col gap-y-1">
                      <Label htmlFor={`mrp-${i}`} size="small" weight="plus">MRP (₹)</Label>
                      <Input id={`mrp-${i}`} type="number" min={1} value={pack.mrp ?? ""} onChange={(e) => change({ mrp: e.target.value ? Number(e.target.value) : null })} />
                      {pack.mrp && variant.price && pack.mrp <= variant.price ? (
                        <Text size="xsmall" className="text-ui-fg-error">Not above the price, so no MRP or saving is shown</Text>
                      ) : null}
                    </div>
                    <Field label="What's in it" value={pack.contents} max={60} hint="Shown in the cart, e.g. 12 Cups · 1 Box" onChange={(contents) => change({ contents })} />
                    <Field label="Badge" value={pack.badge} max={24} onChange={(badge) => change({ badge })} />
                  </div>
                  <Field label="Line under the price" value={pack.tagline} max={120} onChange={(tagline) => change({ tagline })} />
                </div>
              )
            })}
          </Section>

          <Section title="Photo descriptions" hint="Read aloud to blind shoppers and used by Google. Add or reorder photos under Media.">
            {page.photos.map((p, i) => (
              <div key={p.url} className="flex items-center gap-x-4">
                <img src={p.url} alt="" className="h-14 w-14 rounded-md object-cover" />
                <Input className="flex-1" aria-label={`Description of photo ${i + 1}`} value={p.alt} maxLength={200} onChange={(e) => set({ photos: page.photos.map((x, j) => (j === i ? { ...x, alt: e.target.value } : x)) })} />
              </div>
            ))}
          </Section>

          <Section title="Details">
            <List name="detail" items={page.details} create={() => ({ label: "", value: "" })} onChange={(details) => set({ details })}>
              {(d, change) => (
                <>
                  <Field label="Name" value={d.label} max={60} onChange={(label) => change({ label })} />
                  <Field label="Text" long value={d.value} max={800} onChange={(value) => change({ value })} />
                </>
              )}
            </List>
          </Section>

          <Section title="What's inside / About">
            <Field label="Name in the page menu" value={page.about.menuLabel} max={30} onChange={(menuLabel) => about({ menuLabel })} />
            <Field label="Small heading" value={page.about.eyebrow} max={60} onChange={(eyebrow) => about({ eyebrow })} />
            <Field label="Heading" long value={page.about.title} max={120} hint="Press Enter to start a second line" onChange={(title) => about({ title })} />
            <Field label="Introduction" long value={page.about.intro} max={800} onChange={(intro) => about({ intro })} />
            <List name="point" items={page.about.items} create={() => ({ title: "", text: "" })} onChange={(items) => about({ items })}>
              {(it, change) => (
                <>
                  <Field label="Point" value={it.title} max={80} onChange={(title) => change({ title })} />
                  <Field label="Text (optional)" long value={it.text} max={300} onChange={(text) => change({ text })} />
                </>
              )}
            </List>
          </Section>

          <Section title="How to use">
            <Field label="Heading" value={page.howToUse.title} max={120} onChange={(title) => howToUse({ title })} />
            <PhotoField storefront={storefront} value={page.howToUse.image} onChange={(image) => howToUse({ image })} />
            <Field label="Photo description" value={page.howToUse.imageAlt} max={200} onChange={(imageAlt) => howToUse({ imageAlt })} />
            <List name="step" items={page.howToUse.steps} create={() => ({ title: "", text: "" })} onChange={(steps) => howToUse({ steps })}>
              {(s, change) => (
                <>
                  <Field label="Step" value={s.title} max={120} onChange={(title) => change({ title })} />
                  <Field label="Text (optional)" value={s.text} max={400} onChange={(text) => change({ text })} />
                </>
              )}
            </List>
          </Section>

          <Section title="Rituals">
            <Field label="Heading" value={page.rituals.title} max={120} onChange={(title) => rituals({ title })} />
            <Field label="Introduction" long value={page.rituals.intro} max={300} onChange={(intro) => rituals({ intro })} />
            <List name="card" items={page.rituals.cards} create={() => ({ title: "", text: "", image: "" })} onChange={(cards) => rituals({ cards })}>
              {(c, change) => (
                <>
                  <PhotoField storefront={storefront} value={c.image} onChange={(image) => change({ image })} />
                  <Field label="Name" value={c.title} max={120} onChange={(title) => change({ title })} />
                  <Field label="Text" value={c.text} max={400} onChange={(text) => change({ text })} />
                </>
              )}
            </List>
          </Section>

          <Section title="How it's made">
            <Field label="Small heading" value={page.process.eyebrow} max={60} onChange={(eyebrow) => process({ eyebrow })} />
            <Field label="Heading" value={page.process.title} max={120} onChange={(title) => process({ title })} />
            <PhotoField storefront={storefront} value={page.process.image} onChange={(image) => process({ image })} />
            <Field label="Photo description" value={page.process.imageAlt} max={200} onChange={(imageAlt) => process({ imageAlt })} />
            <List name="step" items={page.process.steps} create={() => ({ title: "", text: "" })} onChange={(steps) => process({ steps })}>
              {(s, change) => (
                <>
                  <Field label="Step" value={s.title} max={120} onChange={(title) => change({ title })} />
                  <Field label="Text" value={s.text} max={400} onChange={(text) => change({ text })} />
                </>
              )}
            </List>
          </Section>

          <Section title="Questions and answers">
            <List name="question" items={page.faqs} create={() => ({ q: "", a: "" })} onChange={(faqs) => set({ faqs })}>
              {(f, change) => (
                <>
                  <Field label="Question" value={f.q} max={200} onChange={(q) => change({ q })} />
                  <Field label="Answer" long value={f.a} max={1000} onChange={(a) => change({ a })} />
                </>
              )}
            </List>
          </Section>

          <Section title="Reviews" hint="Approve customer reviews under Reviews in the main menu.">
            <Field label="Hint inside the review box" value={page.reviewHint} max={120} onChange={(reviewHint) => set({ reviewHint })} />
          </Section>

          {page.google && (
            <Section title="Google reviews" hint="Shown on the home page and on every product page. Copy reviews word for word from Google.">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Field label="Rating" value={page.google.rating} max={4} onChange={(rating) => google({ rating })} />
                <Field label="Number of reviews" value={String(page.google.count)} onChange={(v) => google({ count: Number(v.replace(/\D/g, "")) })} />
                <Field label="Homes" value={page.google.homes} max={12} onChange={(homes) => google({ homes })} />
              </div>
              <List name="review" items={page.google.reviews} create={() => ({ name: "", text: "" })} onChange={(reviews) => google({ reviews })}>
                {(r, change) => (
                  <>
                    <Field label="Name" value={r.name} max={80} onChange={(name) => change({ name })} />
                    <Field label="Review" long value={r.text} max={1200} onChange={(text) => change({ text })} />
                  </>
                )}
              </List>
            </Section>
          )}
        </div>
      </FocusModal.Body>
    </>
  )
}

/** Shows whether a product is on the website and opens the form that edits its page. */
export function WebsitePagePanel({ data, heading = "Website page" }: { data: { id: string; updated_at?: string | Date | null }; heading?: string }) {
  const [open, setOpen] = useState(false)
  const dirty = useRef(false)
  const prompt = usePrompt()
  const queryClient = useQueryClient()
  // `data` changes when the name, photos or prices are edited on the same screen.
  const queryKey = ["website-page", data.id, data.updated_at]
  const { data: loaded, error, refetch } = useQuery({
    queryKey,
    queryFn: () => request<{ product: Product; storefront_url: string }>(`/admin/products/${data.id}/website-page`),
  })

  const change = async (next: boolean) => {
    if (next) {
      // Start from what is saved now, including photos or prices changed since this screen loaded.
      await refetch()
      dirty.current = false
      return setOpen(true)
    }
    if (dirty.current) {
      // Let the Esc key press finish first, or it would close this question too.
      await new Promise((done) => setTimeout(done))
      const leave = await prompt({
        title: "Leave without saving?",
        description: "Your changes to the website page will be lost.",
        confirmText: "Leave",
        cancelText: "Keep editing",
      })
      if (!leave) return
    }
    setOpen(false)
  }

  const product = loaded?.product
  const live = Boolean(product?.page && product.status === "published" && product.images.length && product.variants.some((v) => v.price))

  return (
    <Container className="flex flex-wrap items-center justify-between gap-4 px-6 py-4">
      <div>
        <div className="flex items-center gap-x-3">
          <Heading level="h2">{heading}</Heading>
          {product && <StatusBadge color={live ? "green" : "grey"}>{live ? "On the website" : "Not on the website"}</StatusBadge>}
        </div>
        <Text size="small" className="text-ui-fg-subtle">
          {error
            ? (error as Error).message
            : live || !product
              ? "Details, how to use, questions and the other sections of this product's page."
              : "To show it: publish the product, add a photo and a ₹ price, then fill in and save this form."}
        </Text>
      </div>
      <div className="flex gap-x-2">
        {live && (
          <Button size="small" variant="transparent" asChild>
            <a href={`${loaded!.storefront_url}/product/${product!.page!.slug}`} target="_blank" rel="noreferrer">View page</a>
          </Button>
        )}
        <Button size="small" variant="secondary" disabled={!product} onClick={() => change(true)}>Edit website page</Button>
      </div>
      <FocusModal open={open} onOpenChange={change}>
        <FocusModal.Content>
          {product && (
            <PageForm
              product={product}
              storefront={loaded!.storefront_url}
              onDirty={() => { dirty.current = true }}
              onSaved={() => {
                dirty.current = false
                queryClient.invalidateQueries({ queryKey: ["website-page", data.id] })
                setOpen(false)
              }}
            />
          )}
        </FocusModal.Content>
      </FocusModal>
    </Container>
  )
}
