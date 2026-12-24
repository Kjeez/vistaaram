"use client";

import Navbar from "@/components/sections/Navbar";
import Footer from "@/components/sections/Footer";
import PahadiDivider from "@/components/ui/PahadiDivider";
import PageTransition from "@/components/ui/PageTransition";
import CartLineItem from "@/components/cart/CartLineItem";
import OrderSummary from "@/components/cart/OrderSummary";
import CartEmptyState from "@/components/cart/CartEmptyState";
import CartBeforeYouGo from "@/components/cart/CartBeforeYouGo";
import { toAnalyticsItem, useCart } from "@/context/CartContext";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { trackItems } from "@/lib/analytics";
import { storePolicy } from "@/data/content";

export default function CartPage() {
  const { items, subtotal, count, shipping, cartError } = useCart();
  // The cart lives in localStorage, so render only on the client to avoid a hydration mismatch.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  // Once per visit to the page, when the cart has loaded.
  const viewTracked = useRef(false);
  useEffect(() => {
    if (viewTracked.current || items.length === 0) return;
    viewTracked.current = true;
    trackItems("view_cart", items.map((i) => toAnalyticsItem(i)));
  }, [items]);

  const FREE_SHIPPING_THRESHOLD = storePolicy.freeShippingThreshold;
  // Sambrani packs always ship free, so trust the cart's own shipping charge.
  const hasFreeShipping = subtotal > 0 && shipping === 0;
  const amountAway = hasFreeShipping ? 0 : Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progressPercent = hasFreeShipping ? 100 : Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  if (!mounted) return null; // prevent hydration mismatch

  return (
    <>
      <Navbar />
      <PageTransition>
        <main className="bg-[#FAF6EE] min-h-screen py-10 md:py-16">
        <div className="site-container">
          
          {/* HEADER */}
          <div className="flex flex-col items-center text-center mb-3">
            <h1 className="font-display font-medium text-[#7A1F2B] text-[2.25rem] leading-tight mb-1">
              Your Cart
            </h1>
            <p className="text-[#8E8783] text-[14px]">
              {count} {count === 1 ? 'item' : 'items'}
            </p>
          </div>
          
          <div className="w-full max-w-[420px] mx-auto mb-6">
            <PahadiDivider className="py-1 bg-transparent" />
          </div>

          {cartError && (
            <p role="alert" className="max-w-[860px] mx-auto mb-6 rounded-xl bg-[#FBEDEA] px-4 py-3 text-center text-[14px] text-[#9B2C2C]">{cartError}</p>
          )}
          {items.length === 0 ? (
            <CartEmptyState />
          ) : (
            <div className="flex flex-col w-full">
              
              {/* FREE-SHIPPING BAR */}
              <div className="w-full max-w-[860px] mx-auto mb-10 md:mb-14 rounded-2xl border border-[#E2CFA6] bg-[#FFFDF8] px-5 py-5 md:px-8 md:py-6">
                <div className="flex items-center justify-center gap-2 mb-4 text-[16px] md:text-[19px] font-display text-center">
                  <span aria-hidden>🚚</span>
                  {hasFreeShipping ? (
                    <span className="text-[#2F7A4B] font-semibold">You&apos;ve unlocked FREE shipping!</span>
                  ) : (
                    <span className="text-[#751E29]">
                      Add <span className="font-bold">₹{amountAway}</span> more for <span className="font-bold">FREE shipping</span>
                    </span>
                  )}
                </div>
                <div className="relative w-full h-[12px] bg-[#E6DED2] rounded-full overflow-hidden">
                  <div
                    className="absolute top-0 left-0 h-full bg-[#C9A24B] rounded-full transition-all duration-300 ease-out"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <div className="flex justify-between mt-2 text-[12px] md:text-[13px] text-[#8E8783] font-medium">
                  <span>₹0</span>
                  <span>Free shipping at ₹{FREE_SHIPPING_THRESHOLD}</span>
                </div>
              </div>

              {/* MAIN GRID */}
              <div className="flex flex-col lg:flex-row gap-10 lg:gap-16 items-start">
                
                {/* Left Column: Items */}
                <div className="w-full lg:w-[60%] flex flex-col gap-2">
                  <div className="hidden sm:grid grid-cols-[1fr_120px_80px] gap-x-6 text-[#66544D] text-[11px] font-semibold tracking-widest uppercase border-b border-[#E6DED2] pb-3 mb-2">
                    <span>Product</span>
                    <span className="text-center">Quantity</span>
                    <span className="text-right">Total</span>
                  </div>
                  
                  <div className="flex flex-col">
                    {items.map(item => (
                      <CartLineItem key={item.id} item={item} />
                    ))}
                  </div>
                </div>

                {/* Right Column: Order Summary */}
                <div className="w-full lg:w-[40%] shrink-0 relative">
                  <OrderSummary />
                </div>
              </div>
            </div>
          )}

          {/* BELOW FOLD: Before You Go */}
          <CartBeforeYouGo />

        </div>
        </main>
      </PageTransition>
      <Footer />
    </>
  );
}
