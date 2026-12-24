"use client";

import { createContext, useContext, useState, useEffect, useCallback, useRef, ReactNode } from "react";
import { productContent, storePolicy } from "@/data/content";
import { simpleProducts, type SimpleProduct } from "@/data/editorial";
import { trackItems, type AnalyticsItem } from "@/lib/analytics";
import { medusa, INDIA_REGION_ID, VISTAARAM_VARIANTS, PACK_OPTIONS, type ProductPackOption } from "@/lib/medusa";

/** Sambrani packs always ship free (Dec 20); other orders ship free above the threshold. */
// Packs that always ship free (Pack of 1 pays shipping unless the order reaches the free-shipping threshold).
const SAMBRANI_VARIANTS: string[] = [VISTAARAM_VARIANTS.BOX_2, VISTAARAM_VARIANTS.BOX_4];

export interface CartItem {
  id: string;
  lineItemId?: string;
  variantId?: string;
  name: string;
  price: number;
  originalPrice: number;
  quantity: number;
  image: string;
  subtitle: string;
}

/**
 * Name, subtitle and photo for the products this site sells. Rows always use these rather than Medusa's
 * wording, which differs between its replies and made the text flicker when the quantity changed.
 */
function knownProduct(variantId?: string | null): Omit<CartItem, "id" | "quantity"> | undefined {
  if (!variantId) return undefined;
  const pack = PACK_OPTIONS.find((p) => p.variantId === variantId);
  if (pack) return packCartFields(pack);
  const other = simpleProducts.find((p) => p.variantId === variantId);
  return other && simpleCartFields(other);
}

/** Photo for an ordered item: the storefront's own, else the one stored in Medusa. */
export function itemPhoto(item: { variant_id?: string | null; thumbnail?: string | null }) {
  return (
    knownProduct(item.variant_id)?.image ??
    (item.thumbnail?.replace(/^http:\/\/localhost(:\d+)?/, "") || productContent.images[0].src)
  );
}

export function packCartFields(pack: ProductPackOption): Omit<CartItem, "id" | "quantity"> {
  return {
    variantId: pack.variantId,
    name: `${productContent.name} — ${pack.name}`,
    price: pack.price,
    originalPrice: pack.mrp,
    image: productContent.images[0].src,
    subtitle: `${pack.cups} Cups · ${pack.shortTitle}`,
  };
}

export function simpleCartFields(product: SimpleProduct): Omit<CartItem, "id" | "quantity"> {
  return {
    variantId: product.variantId,
    name: product.name,
    price: product.price,
    originalPrice: product.mrp ?? product.price,
    image: product.image,
    subtitle: product.packLabel ?? product.category,
  };
}

export function toAnalyticsItem(item: CartItem, quantity = item.quantity): AnalyticsItem {
  return { item_id: item.variantId ?? item.id, item_name: item.name, price: item.price, quantity };
}

interface CartContextType {
  cartId: string | null;
  items: CartItem[];
  /** Adds the item and opens the slide-in cart, unless `openCart` is false (e.g. "Buy now", which leaves the page). */
  addItem: (item: CartItem, options?: { openCart?: boolean }) => Promise<void>;
  updateQuantity: (id: string, qty: number) => Promise<void>;
  removeItem: (id: string) => Promise<void>;
  addBundle: () => Promise<void>;
  subtotal: number;
  total: number;
  shipping: number;
  tax: number;
  discount: number;
  coupon: string;
  applyCoupon: (code: string) => Promise<{ success: boolean; message: string }>;
  removeCoupon: () => Promise<void>;
  resetCart: () => void;
  count: number;
  isLoading: boolean;
  /** Why the last change was undone (e.g. out of stock); empty when all is well. */
  cartError: string;
  /** The slide-in cart (CartDrawer). */
  cartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
}

type MedusaCart = Awaited<ReturnType<typeof medusa.store.cart.retrieve>>["cart"];
type MedusaLineItem = NonNullable<MedusaCart["items"]>[number];

const LOCAL_STORAGE_CART_ID = "vistaaram_medusa_cart_id";
const LOCAL_STORAGE_CART_ITEMS = "vistaaram_cart_items_cache";

const CART_FIELDS = "*items,*items.variant,*promotions";

const CartContext = createContext<CartContextType>({
  cartId: null,
  items: [],
  addItem: async () => {},
  updateQuantity: async () => {},
  removeItem: async () => {},
  addBundle: async () => {},
  subtotal: 0,
  total: 0,
  shipping: 49,
  tax: 0,
  discount: 0,
  coupon: "",
  applyCoupon: async () => ({ success: false, message: "" }),
  removeCoupon: async () => {},
  resetCart: () => {},
  count: 0,
  cartError: "",
  cartOpen: false,
  openCart: () => {},
  closeCart: () => {},
  isLoading: false,
});

export function CartProvider({ children }: { children: ReactNode }) {
  const [cartId, setCartId] = useState<string | null>(null);
  const [items, setItems] = useState<CartItem[]>([]);
  const [coupon, setCoupon] = useState("");
  const [subtotal, setSubtotal] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [tax, setTax] = useState(0);
  const [shipping, setShipping] = useState(49);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [cartError, setCartError] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const openCart = useCallback(() => setCartOpen(true), []);
  const closeCart = useCallback(() => setCartOpen(false), []);
  const qtyTimers = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  // Cart changes are saved one at a time, in the order they were made.
  const saveQueue = useRef<Promise<unknown>>(Promise.resolve());
  const savesWaiting = useRef(0);

  // Save to local cache helper
  const saveLocalCache = useCallback((newItems: CartItem[], newCoupon = coupon, disc = discount) => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(LOCAL_STORAGE_CART_ITEMS, JSON.stringify(newItems));
    } catch {}
  }, [coupon, discount]);

  // Recalculate totals from items
  const recalcTotals = useCallback((currItems: CartItem[], disc = discount) => {
    const sTotal = currItems.reduce((acc, i) => acc + i.price * i.quantity, 0);
    const hasPack = currItems.some((i) => i.variantId && SAMBRANI_VARIANTS.includes(i.variantId));
    const ship = hasPack || sTotal >= storePolicy.freeShippingThreshold || sTotal === 0 ? 0 : storePolicy.shippingFee;
    const finalTotal = sTotal > 0 ? Math.max(0, sTotal + ship - disc) : 0;
    setSubtotal(sTotal);
    setShipping(ship);
    setTotal(finalTotal);
  }, [discount]);

  // Helper to map Medusa cart to local state
  const syncWithMedusaCart = useCallback((medusaCart: MedusaCart) => {
    if (!medusaCart) return;

    setCartId(medusaCart.id);
    if (typeof window !== "undefined") {
      localStorage.setItem(LOCAL_STORAGE_CART_ID, medusaCart.id);
    }

    if (Array.isArray(medusaCart.items)) {
      // Medusa can return items in update order; keep them in the order they were added so rows don't jump.
      const ordered = [...medusaCart.items].sort(
        (a, b) => new Date(a.created_at ?? 0).getTime() - new Date(b.created_at ?? 0).getTime()
      );
      const mappedItems: CartItem[] = ordered.map((lineItem: MedusaLineItem) => {
        const known = knownProduct(lineItem.variant_id);

        return {
          id: lineItem.id,
          lineItemId: lineItem.id,
          variantId: lineItem.variant_id,
          name: known?.name ?? lineItem.title ?? productContent.name,
          price: Number(lineItem.unit_price) || known?.price || productContent.price,
          originalPrice: known?.originalPrice ?? (Number(lineItem.unit_price) || 0),
          quantity: lineItem.quantity || 1,
          image:
            itemPhoto(lineItem),
          subtitle: known?.subtitle ?? lineItem.subtitle ?? "",
        };
      });
      setItems(mappedItems);
      saveLocalCache(mappedItems);
    } else {
      setItems([]);
      saveLocalCache([]);
    }

    const sTotal = Number(medusaCart.item_subtotal ?? medusaCart.subtotal) || 0;
    setSubtotal(sTotal);

    const hasPack = (medusaCart.items ?? []).some((li: { variant_id?: string | null }) => !!li.variant_id && SAMBRANI_VARIANTS.includes(li.variant_id));
    const shipCost = hasPack || sTotal >= storePolicy.freeShippingThreshold || sTotal === 0 ? 0 : storePolicy.shippingFee;
    setShipping(shipCost);

    const disc = Number(medusaCart.discount_total) || 0;
    setDiscount(disc);

    const tTotal = Number(medusaCart.tax_total) || 0;
    setTax(tTotal);

    const appliedCode = medusaCart.promotions?.[0]?.code || "";
    setCoupon(appliedCode);

    const calcTotal = sTotal > 0 ? Math.max(0, sTotal + shipCost - disc) : 0;
    setTotal(calcTotal);
  }, [saveLocalCache]);

  // The current cart's ID, creating a cart if there is none. It must not write the fetched cart to the
  // screen: callers have already shown the shopper's change, and the server's copy is still the old one.
  const getOrCreateCartId = useCallback(async (): Promise<string | null> => {
    let currentId = cartId;

    if (!currentId && typeof window !== "undefined") {
      currentId = localStorage.getItem(LOCAL_STORAGE_CART_ID);
    }

    if (currentId) {
      try {
        const { cart } = await medusa.store.cart.retrieve(currentId, { fields: "id,completed_at" });
        if (cart && !cart.completed_at) return cart.id;
      } catch (err) {
        console.warn("Could not retrieve existing Medusa cart, creating new one:", err);
      }
    }

    // Create fresh cart for India region
    try {
      const { cart } = await medusa.store.cart.create({
        region_id: INDIA_REGION_ID,
      });
      if (cart) {
        setCartId(cart.id);
        if (typeof window !== "undefined") {
          localStorage.setItem(LOCAL_STORAGE_CART_ID, cart.id);
        }
        return cart.id;
      }
    } catch (err) {
      console.error("Failed to create Medusa cart:", err);
    }

    return null;
  }, [cartId]);

  // Initial cart hydration on mount
  useEffect(() => {
    let isMounted = true;

    // 2. Sync with Medusa server in background. A cart is only created on the first
    // add-to-cart (see getOrCreateCartId), so browsing visitors and bots don't leave
    // empty carts behind.
    const init = async () => {
      // 1. Hydrate from the local cache first to avoid a blank cart flash.
      try {
        const cached = localStorage.getItem(LOCAL_STORAGE_CART_ITEMS);
        const parsed: CartItem[] = cached ? JSON.parse(cached) : [];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setItems(parsed);
          recalcTotals(parsed);
        }
      } catch {}

      const savedCartId = localStorage.getItem(LOCAL_STORAGE_CART_ID);
      if (!savedCartId) return;
      try {
        setIsLoading(true);
        const { cart } = await medusa.store.cart.retrieve(savedCartId, {
          fields: "*items,*items.variant,*promotions",
        });
        if (!isMounted) return;
        if (cart && !cart.completed_at) {
          syncWithMedusaCart(cart);
        } else {
          localStorage.removeItem(LOCAL_STORAGE_CART_ID);
        }
      } catch {
        // Expired or unknown cart: forget it; the next add-to-cart starts a fresh one.
        localStorage.removeItem(LOCAL_STORAGE_CART_ID);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    init();
    return () => {
      isMounted = false;
    };
  }, [syncWithMedusaCart, recalcTotals]);

  // Replace what is on screen with the cart saved in Medusa.
  const reloadCart = async () => {
    const id = localStorage.getItem(LOCAL_STORAGE_CART_ID);
    if (!id) return;
    try {
      const { cart } = await medusa.store.cart.retrieve(id, { fields: CART_FIELDS });
      if (cart && !cart.completed_at && savesWaiting.current === 1 && qtyTimers.current.size === 0) {
        syncWithMedusaCart(cart);
      }
    } catch {}
  };

  /**
   * Save a change to Medusa after any earlier ones. The reply is shown only when nothing else is waiting,
   * so a half-finished cart can't replace taps already on screen. If the save fails, the saved cart is
   * shown again: checkout charges that one.
   */
  const saveToMedusa = (save: (cartId: string) => Promise<MedusaCart>) => {
    savesWaiting.current++;
    setIsLoading(true);
    setCartError("");
    const run = saveQueue.current.then(async () => {
      try {
        const activeCartId = await getOrCreateCartId();
        if (!activeCartId) throw new Error("No cart ID available");
        const cart = await save(activeCartId);
        if (savesWaiting.current === 1 && qtyTimers.current.size === 0) syncWithMedusaCart(cart);
      } catch (err) {
        console.warn("Cart change was not saved:", err);
        await reloadCart();
        setCartError(
          err instanceof Error && /inventory/i.test(err.message)
            ? "Sorry, we don't have that many in stock right now."
            : "Sorry, that change couldn't be saved. Please try again."
        );
      } finally {
        savesWaiting.current--;
        if (savesWaiting.current === 0) setIsLoading(false);
      }
    });
    saveQueue.current = run;
    return run;
  };

  // Add Item
  const addItem = async (item: CartItem, options?: { openCart?: boolean }) => {
    // 1. Optimistic instant state update
    const optimisticItem: CartItem = {
      ...item,
      price: item.price,
      subtitle: item.subtitle,
    };

    setItems((prev) => {
      const existingIndex = prev.findIndex(
        (i) => (item.variantId && i.variantId === item.variantId) || i.id === item.id
      );
      let updated: CartItem[];
      if (existingIndex > -1) {
        updated = [...prev];
        const newQty = updated[existingIndex].quantity + item.quantity;
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: newQty,
        };
      } else {
        updated = [...prev, optimisticItem];
      }
      saveLocalCache(updated);
      recalcTotals(updated);
      return updated;
    });

    if (options?.openCart !== false) setCartOpen(true);
    trackItems("add_to_cart", [toAnalyticsItem(item)]);

    // 2. Medusa backend persistence
    await saveToMedusa(async (activeCartId) => {
      let variantId = item.variantId;
      // Only Sambrani items may fall back to a box variant; any other product without its own
      // Medusa variant must not be charged as a Sambrani box.
      if (!variantId && !item.id.startsWith("sambrani")) throw new Error(`No Medusa variant for ${item.id}`);
      if (!variantId) {
        if (item.quantity >= 4) {
          variantId = VISTAARAM_VARIANTS.BOX_4;
        } else if (item.quantity >= 2) {
          variantId = VISTAARAM_VARIANTS.BOX_2;
        } else {
          variantId = VISTAARAM_VARIANTS.BOX_1;
        }
      }

      const { cart } = await medusa.store.cart.createLineItem(activeCartId, {
        variant_id: variantId,
        quantity: item.quantity,
      });
      return cart;
    });
  };

  // Update Quantity
  const updateQuantity = async (id: string, qty: number) => {
    if (qty <= 0) {
      await removeItem(id);
      return;
    }

    // 1. Optimistic update
    setItems((prev) => {
      const updated = prev.map((i) => {
        if (i.id === id || i.lineItemId === id) {
          return {
            ...i,
            quantity: qty,
          };
        }
        return i;
      });
      saveLocalCache(updated);
      recalcTotals(updated);
      return updated;
    });

    // 2. Medusa sync, debounced per line so rapid +/- taps send only the final quantity.
    const target = items.find((i) => i.id === id || i.lineItemId === id);
    if (target && qty !== target.quantity) {
      const change = qty - target.quantity;
      trackItems(change > 0 ? "add_to_cart" : "remove_from_cart", [toAnalyticsItem(target, Math.abs(change))]);
    }
    const lineItemId = target?.lineItemId || target?.id;
    if (!lineItemId || !lineItemId.startsWith("cali_")) return;

    const timers = qtyTimers.current;
    const pending = timers.get(lineItemId);
    if (pending) clearTimeout(pending);
    timers.set(
      lineItemId,
      setTimeout(() => {
        timers.delete(lineItemId);
        void saveToMedusa(async (activeCartId) => {
          const { cart } = await medusa.store.cart.updateLineItem(activeCartId, lineItemId, { quantity: qty });
          return cart;
        });
      }, 350)
    );
  };

  // Remove Item
  const removeItem = async (id: string) => {
    // 1. Optimistic update
    setItems((prev) => {
      const updated = prev.filter((i) => i.id !== id && i.lineItemId !== id);
      saveLocalCache(updated);
      recalcTotals(updated);
      return updated;
    });

    const target = items.find((i) => i.id === id || i.lineItemId === id);
    const lineItemId = target?.lineItemId || target?.id;
    if (target) trackItems("remove_from_cart", [toAnalyticsItem(target)]);
    // Drop a quantity change still waiting to be sent.
    if (lineItemId) {
      clearTimeout(qtyTimers.current.get(lineItemId));
      qtyTimers.current.delete(lineItemId);
    }

    // 2. Medusa sync
    if (!lineItemId?.startsWith("cali_")) return;
    await saveToMedusa(async (activeCartId) => {
      await medusa.store.cart.deleteLineItem(activeCartId, lineItemId);
      const { cart } = await medusa.store.cart.retrieve(activeCartId, { fields: CART_FIELDS });
      return cart;
    });
  };

  // Add Bundle
  const addBundle = async () => {
    const singleBoxItem = items.find(
      (i) => i.variantId === VISTAARAM_VARIANTS.BOX_1 || i.id === "sambrani-cup"
    );
    if (singleBoxItem) {
      await removeItem(singleBoxItem.id);
    }
    await addItem({
      id: "sambrani-cup-pack-2",
      ...packCartFields(PACK_OPTIONS[1]),
      quantity: 1,
    });
  };

  // Apply Coupon
  const applyCoupon = async (code: string): Promise<{ success: boolean; message: string }> => {
    const cleanCode = code.trim().toUpperCase();
    if (!cleanCode) {
      return { success: false, message: "Please enter a coupon code." };
    }

    setIsLoading(true);
    try {
      const activeCartId = await getOrCreateCartId();
      if (!activeCartId) {
        return { success: false, message: "Cart not available." };
      }

      const { cart } = await medusa.store.cart.addPromotions(activeCartId, {
        promo_codes: [cleanCode],
      });

      if (cart) {
        syncWithMedusaCart(cart);
        // Medusa accepts a real code the cart doesn't qualify for without an error; it just doesn't attach it.
        if (!cart.promotions?.some((p) => p.code === cleanCode)) {
          return {
            success: false,
            message: "This coupon doesn't apply to your cart. It may need a higher order value.",
          };
        }
        const disc = Number(cart.discount_total) || 0;
        return {
          success: true,
          message: `Coupon ${cleanCode} applied! Saved ₹${disc}.`,
        };
      }
      return { success: false, message: "Invalid coupon code." };
    } catch (err: unknown) {
      const errorMsg =
        (err instanceof Error && err.message) ||
        "Could not apply coupon. Check minimum order requirements.";
      return { success: false, message: errorMsg };
    } finally {
      setIsLoading(false);
    }
  };

  // Remove Coupon
  const removeCoupon = async () => {
    if (!coupon) return;
    setIsLoading(true);
    try {
      const activeCartId = await getOrCreateCartId();
      if (activeCartId) {
        const { cart } = await medusa.store.cart.removePromotions(activeCartId, {
          promo_codes: [coupon],
        });
        if (cart) {
          syncWithMedusaCart(cart);
        }
      }
    } catch (err) {
      console.warn("Could not remove promotion on server, resetting locally:", err);
      setCoupon("");
      setDiscount(0);
      recalcTotals(items, 0);
    } finally {
      setIsLoading(false);
    }
  };

  // Forget the completed cart; a fresh one is created on the next add.
  const resetCart = useCallback(() => {
    try {
      localStorage.removeItem(LOCAL_STORAGE_CART_ID);
      localStorage.removeItem(LOCAL_STORAGE_CART_ITEMS);
    } catch {}
    setCartId(null);
    setItems([]);
    setCoupon("");
    setDiscount(0);
    setTax(0);
    recalcTotals([], 0);
  }, [recalcTotals]);

  const count = items.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartId,
        items,
        addItem,
        updateQuantity,
        removeItem,
        addBundle,
        subtotal,
        total,
        shipping,
        tax,
        discount,
        coupon,
        applyCoupon,
        removeCoupon,
        resetCart,
        count,
        isLoading,
        cartError,
        cartOpen,
        openCart,
        closeCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
