"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { toAnalyticsItem, useCart, type CartItem } from "@/context/CartContext";
import { storePolicy } from "@/data/content";
import { trackItems } from "@/lib/analytics";
import { suggestionsFor, type Suggestion } from "./suggestions";

const MAX_QUANTITY = 20;
const COUPON = { code: "WELCOME8", label: "8% off", from: 999 };

/** ₹1,200, or ₹1,048.80 when a coupon leaves paise. */
const inr = (n: number) =>
  `₹${n.toLocaleString("en-IN", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;

/** Slide-in cart. Opens after "Add to cart" and from the header icon; /cart stays as the full page. */
export default function CartDrawer() {
  const { items, count, cartOpen, closeCart } = useCart();
  const pathname = usePathname();
  const ref = useRef<HTMLDialogElement>(null);
  const onCartPages = pathname === "/cart" || pathname.startsWith("/checkout");
  const open = cartOpen && !onCartPages;

  // Following any link closes it.
  useEffect(() => {
    closeCart();
  }, [pathname, closeCart]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || dialog.open === open) return;
    if (open) dialog.showModal();
    else dialog.close();
  }, [open]);

  // Keep the page behind from scrolling.
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const viewTracked = useRef(false);
  useEffect(() => {
    if (!open) viewTracked.current = false;
    if (!open || viewTracked.current || items.length === 0) return;
    viewTracked.current = true;
    trackItems("view_cart", items.map((i) => toAnalyticsItem(i)));
  }, [open, items]);

  return (
    <dialog
      ref={ref}
      aria-label="Your cart"
      onClose={closeCart}
      onClick={(e) => {
        if (e.target === e.currentTarget) closeCart();
      }}
      className="cart-drawer m-0 ml-auto h-dvh max-h-none w-[min(440px,94vw)] max-w-none p-0 bg-[#FFFDF8] text-[#2A1B18] rounded-l-[24px] overflow-hidden shadow-[-12px_0_50px_rgba(42,27,24,0.25)]"
    >
      <div className="flex h-full flex-col">
        <div className="shrink-0 flex items-center justify-between bg-[#7A1F2B] text-[#FAF1E4] pl-6 pr-3 h-[60px]">
          <h2 className="text-[15px] font-semibold tracking-[0.08em] uppercase text-[#FAF1E4]">
            Your cart <span className="font-normal">({count})</span>
          </h2>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close cart"
            className="w-11 h-11 flex items-center justify-center rounded-full hover:bg-white/10"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              <path d="M5 5l14 14M19 5L5 19" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-4 sm:px-5 py-5 flex flex-col gap-4 [&>*]:shrink-0">
          {items.length === 0 ? (
            <div className="text-center py-10">
              <p className="font-display text-[#7A1F2B] text-[22px] mb-2">Your cart is empty</p>
              <p className="text-[14px] text-[#66544D] mb-6">Bring home the sacred fragrance of Devbhoomi.</p>
              <Link
                href="/shop"
                onClick={closeCart}
                className="inline-flex h-12 px-8 items-center rounded-full bg-[#7A1F2B] text-[#FAF1E4] text-[14px] font-semibold hover:bg-[#561520]"
              >
                See all products
              </Link>
            </div>
          ) : (
            <>
              <Offers />
              <ul className="flex flex-col gap-3">
                {items.map((item) => (
                  <DrawerItem key={item.variantId ?? item.id} item={item} />
                ))}
              </ul>
              <Coupon />
            </>
          )}
          <Suggestions />
        </div>

        {items.length > 0 && <Footer />}
      </div>
    </dialog>
  );
}

/** Progress towards the offers the shop really has: free shipping, then the coupon. */
function Offers() {
  const { subtotal, shipping } = useCart();
  const freeFrom = storePolicy.freeShippingThreshold;
  const freeShipping = subtotal > 0 && shipping === 0;
  const steps = [
    { at: freeFrom, label: "Free shipping", done: freeShipping, icon: <path d="M2 6h11v10H2zM13 9h4l3 3v4h-7zM6 18.5a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM16.5 18.5a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" /> },
    { at: COUPON.from, label: COUPON.label, done: subtotal >= COUPON.from, icon: <path d="M6 18L18 6M8 9.5a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM16 17.5a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" /> },
  ];
  // The steps sit at half and full width, so fill each half on its own scale.
  const toFree = freeShipping ? 1 : Math.min(1, subtotal / freeFrom);
  const toCoupon = Math.min(1, Math.max(0, (subtotal - freeFrom) / (COUPON.from - freeFrom)));
  const percent = toFree * 50 + (toFree === 1 ? toCoupon * 50 : 0);

  return (
    <div>
      <p className="text-center text-[15px] font-semibold">
        {!freeShipping ? (
          <>Add {inr(freeFrom - subtotal)} more for free shipping</>
        ) : subtotal < COUPON.from ? (
          <>Free shipping unlocked. Add {inr(COUPON.from - subtotal)} more for {COUPON.label}</>
        ) : (
          <>Free shipping and {COUPON.label} unlocked</>
        )}
      </p>
      <div className="relative mt-4 pr-10 sm:pr-12">
        <div className="absolute left-0 right-10 sm:right-12 top-[41px] h-[6px] rounded-full bg-[#EADFCB]">
          <div className="h-full rounded-full bg-[#C9A24B] transition-[width] duration-300" style={{ width: `${percent}%` }} />
        </div>
        <ol className="relative h-[86px]">
          {steps.map((s, i) => (
            <li key={s.at} className="absolute top-0 -translate-x-1/2 w-[90px] text-center" style={{ left: i === 0 ? "50%" : "100%" }}>
              <span className="block text-[12px] font-semibold">{inr(s.at)}</span>
              <span
                className={`mx-auto mt-[7px] flex w-9 h-9 items-center justify-center rounded-full border ${
                  s.done ? "bg-[#2F7A4B] border-[#2F7A4B] text-white" : "bg-[#FFFDF8] border-[#C9A24B] text-[#78591A]"
                }`}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  {s.done ? <path d="M5 12l5 5L20 7" /> : s.icon}
                </svg>
              </span>
              <span className="block mt-1.5 text-[12px] text-[#4A3A34]">{s.label}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

function DrawerItem({ item }: { item: CartItem }) {
  const { updateQuantity, removeItem } = useCart();
  const step = "w-9 h-full flex items-center justify-center text-[18px] text-[#4A3A34] hover:text-black disabled:opacity-30";
  return (
    <li className="flex gap-3.5 rounded-2xl bg-[#F6EEDD] p-3">
      <div className="relative w-[84px] h-[84px] shrink-0 rounded-xl overflow-hidden bg-white">
        <Image src={item.image} alt="" fill sizes="84px" className="object-cover" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex gap-3">
          <div className="flex-1 min-w-0">
            <h3 className="text-[15px] font-medium leading-snug">{item.name}</h3>
            <p className="text-[13px] text-[#66544D] mt-0.5">{item.subtitle}</p>
          </div>
          <p className="text-right shrink-0">
            <span className="block text-[16px] font-semibold">{inr(item.price * item.quantity)}</span>
            {item.originalPrice > item.price && (
              <s className="text-[13px] text-[#66544D]">{inr(item.originalPrice * item.quantity)}</s>
            )}
          </p>
        </div>
        <div className="flex items-center gap-2.5 mt-2.5">
          <button
            type="button"
            onClick={() => removeItem(item.id)}
            aria-label={`Remove ${item.name}`}
            className="w-9 h-9 flex items-center justify-center rounded-lg border border-[#D9C49A] bg-[#FFFDF8] text-[#7A1F2B] hover:bg-white"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" />
            </svg>
          </button>
          <div className="h-9 flex items-center rounded-lg border border-[#D9C49A] bg-[#FFFDF8]">
            <button type="button" className={step} onClick={() => updateQuantity(item.id, item.quantity - 1)} disabled={item.quantity <= 1} aria-label="Decrease quantity">
              −
            </button>
            <span className="w-7 text-center text-[15px] font-semibold" aria-live="polite">{item.quantity}</span>
            <button type="button" className={step} onClick={() => updateQuantity(item.id, item.quantity + 1)} disabled={item.quantity >= MAX_QUANTITY} aria-label="Increase quantity">
              +
            </button>
          </div>
        </div>
      </div>
    </li>
  );
}

function Coupon() {
  const { coupon, discount, subtotal, applyCoupon, removeCoupon } = useCart();
  const [code, setCode] = useState("");
  // A refusal only holds for the cart it was given for, so it goes once the cart changes.
  const [refused, setRefused] = useState<{ text: string; subtotal: number } | null>(null);
  const error = refused?.subtotal === subtotal ? refused.text : "";
  const [busy, setBusy] = useState(false);

  if (coupon) {
    return (
      <div className="flex items-center justify-between rounded-2xl border border-[#2F7A4B]/40 bg-[#EDF5EF] pl-4 pr-2 h-[54px] text-[14px] text-[#23613B]">
        <span>
          <strong>{coupon}</strong> applied{discount > 0 && `, you save ${inr(discount)}`}
        </span>
        <button type="button" onClick={removeCoupon} className="h-10 px-3 text-[#7A1F2B] font-medium hover:underline">
          Remove
        </button>
      </div>
    );
  }

  const apply = async (value: string) => {
    if (busy || !value.trim()) return;
    setBusy(true);
    const res = await applyCoupon(value);
    setRefused(res.success ? null : { text: res.message, subtotal });
    if (res.success) setCode("");
    setBusy(false);
  };

  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          apply(code);
        }}
        className="flex items-center rounded-2xl border border-[#D9C49A] h-[54px] pl-4 pr-2 focus-within:border-[#7A1F2B]"
      >
        <input
          value={code}
          onChange={(e) => {
            setCode(e.target.value);
            setRefused(null);
          }}
          aria-label="Coupon code"
          placeholder="Enter coupon code"
          autoCapitalize="characters"
          autoComplete="off"
          className="flex-1 min-w-0 bg-transparent text-[16px] outline-none placeholder:text-[#8A7A70]"
        />
        <button type="submit" disabled={busy || !code.trim()} className="h-10 px-4 text-[14px] font-semibold text-[#7A1F2B] disabled:opacity-40">
          {busy ? "Applying…" : "Apply"}
        </button>
      </form>
      {error ? (
        <p role="alert" className="mt-1.5 px-1 text-[13px] text-[#9B2C2C]">{error}</p>
      ) : (
        <button type="button" onClick={() => apply(COUPON.code)} disabled={busy} className="mt-1.5 px-1 text-left text-[13px] text-[#66544D] hover:text-[#7A1F2B]">
          Use <strong className="text-[#7A1F2B] underline underline-offset-2">{COUPON.code}</strong> for {COUPON.label} from {inr(COUPON.from)}
        </button>
      )}
    </div>
  );
}

function Suggestions() {
  const { items, addItem } = useCart();
  const [adding, setAdding] = useState<string | null>(null);
  const suggestions = suggestionsFor(items);
  if (suggestions.length === 0) return null;

  const add = async (s: Suggestion) => {
    if (adding) return;
    setAdding(s.item.id);
    await addItem(s.item);
    setAdding(null);
  };

  return (
    <section aria-labelledby="drawer-also-like" className="rounded-2xl border border-[#E6D9C2] pt-4 pb-4 overflow-hidden">
      <h3 id="drawer-also-like" className="mx-4 inline-block border-b-2 border-[#7A1F2B] pb-1.5 text-[15px] font-semibold text-[#7A1F2B]">
        You might also like
      </h3>
      <ul className="mt-4 px-4 flex gap-3 overflow-x-auto snap-x scroll-px-4 [scrollbar-width:thin]">
        {suggestions.map((s) => (
          <li key={s.item.id} className={`snap-start shrink-0 flex flex-col gap-3 ${suggestions.length > 1 ? "w-[78%]" : "w-full"}`}>
            <div className="flex gap-3">
              <Link href={s.href} aria-label={s.title} className="relative w-[76px] h-[76px] shrink-0 rounded-xl overflow-hidden bg-[#F6EEDD]">
                <Image src={s.item.image} alt="" fill sizes="76px" className="object-cover" />
              </Link>
              <div className="min-w-0">
                <Link href={s.href} className="text-[14px] leading-snug line-clamp-2 hover:underline">{s.title}</Link>
                <p className="mt-1 text-[15px] font-semibold">
                  {inr(s.item.price)}{" "}
                  {s.item.originalPrice > s.item.price && (
                    <s className="text-[13px] font-normal text-[#66544D]">{inr(s.item.originalPrice)}</s>
                  )}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => add(s)}
              disabled={adding !== null}
              aria-label={`Add ${s.title} to cart`}
              className="h-11 rounded-xl border-[1.5px] border-[#7A1F2B] text-[#7A1F2B] text-[14px] font-semibold hover:bg-[#F6EEDD] disabled:opacity-60"
            >
              {adding === s.item.id ? "Adding…" : "+ Add"}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Footer() {
  const { items, subtotal, shipping, discount, total, closeCart } = useCart();
  const [details, setDetails] = useState(false);
  const mrp = items.reduce((sum, i) => sum + Math.max(i.originalPrice, i.price) * i.quantity, 0);
  const saved = Math.round((mrp - subtotal + discount) * 100) / 100;
  const row = "flex justify-between";

  return (
    <div className="shrink-0 border-t border-[#E6D9C2] bg-[#FFFDF8] px-4 sm:px-5 pt-3.5 pb-[max(16px,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(42,27,24,0.06)]">
      {details && (
        <div id="cart-price-details" className="flex flex-col gap-1.5 pb-3 mb-3 border-b border-[#EFE5D3] text-[14px] text-[#4A3A34]">
          <p className={row}><span>MRP total</span><span>{inr(mrp)}</span></p>
          {mrp > subtotal && <p className={`${row} text-[#23613B]`}><span>Discount on MRP</span><span>−{inr(mrp - subtotal)}</span></p>}
          {discount > 0 && <p className={`${row} text-[#23613B]`}><span>Coupon</span><span>−{inr(discount)}</span></p>}
          <p className={row}><span>Shipping</span><span>{shipping === 0 ? "Free" : inr(shipping)}</span></p>
          <p className="text-[12px] text-[#66544D]">Taxes are included in the price.</p>
        </div>
      )}
      <button
        type="button"
        onClick={() => setDetails((d) => !d)}
        aria-expanded={details}
        aria-controls="cart-price-details"
        className="w-full flex items-start justify-between text-left"
      >
        <span>
          <span className="block text-[16px] font-medium">Estimated total</span>
          <span className="block text-[13px] text-[#66544D]">{shipping === 0 ? "Free shipping" : `Includes ${inr(shipping)} shipping`}</span>
        </span>
        <span className="text-right">
          <span className="flex items-baseline justify-end gap-2">
            {saved > 0 && <s className="text-[14px] text-[#66544D]">{inr(mrp + shipping)}</s>}
            <span className="text-[22px] font-semibold leading-none">{inr(total)}</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`transition-transform ${details ? "rotate-180" : ""}`}>
              <path d="M5 15l7-7 7 7" />
            </svg>
          </span>
          {saved > 0 && <span className="block mt-1 text-[13px] font-medium text-[#23613B]">You save {inr(saved)}</span>}
        </span>
      </button>
      <Link
        href="/checkout"
        onClick={closeCart}
        className="mt-3 h-[56px] px-6 rounded-2xl bg-[#7A1F2B] text-[#FAF1E4] flex items-center justify-between hover:bg-[#561520] transition-colors"
      >
        <span className="text-[17px] font-semibold">Checkout</span>
        <span className="text-[13px]">UPI, cards and more</span>
      </Link>
    </div>
  );
}
