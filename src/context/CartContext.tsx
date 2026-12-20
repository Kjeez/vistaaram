"use client";

import { createContext, useContext, useState, useEffect, useCallback, useRef, ReactNode } from "react";
import { productContent, storePolicy } from "@/data/content";
import { simpleProducts } from "@/data/editorial";
import { medusa, INDIA_REGION_ID, VISTAARAM_VARIANTS, PACK_OPTIONS } from "@/lib/medusa";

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

interface CartContextType {
  cartId: string | null;
  items: CartItem[];
  addItem: (item: CartItem) => Promise<void>;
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
  /** The item most recently added (drives the bottom "added to cart" bar); null once dismissed. */
  lastAdded: (CartItem & { addedAt: number }) | null;
  dismissLastAdded: () => void;
}

type MedusaCart = Awaited<ReturnType<typeof medusa.store.cart.retrieve>>["cart"];
type MedusaLineItem = NonNullable<MedusaCart["items"]>[number];

const LOCAL_STORAGE_CART_ID = "vistaaram_medusa_cart_id";
const LOCAL_STORAGE_CART_ITEMS = "vistaaram_cart_items_cache";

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
  lastAdded: null,
  dismissLastAdded: () => {},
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
  const [lastAdded, setLastAdded] = useState<(CartItem & { addedAt: number }) | null>(null);
  const dismissLastAdded = useCallback(() => setLastAdded(null), []);
  const qtyTimers = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  const qtySeq = useRef(0);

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
        const isBox4 =
          lineItem.variant_id === VISTAARAM_VARIANTS.BOX_4 ||
          lineItem.title?.includes("4 Boxes") ||
          lineItem.title?.includes("Pack of 4");
        const isBox2 =
          lineItem.variant_id === VISTAARAM_VARIANTS.BOX_2 ||
          lineItem.title?.includes("2 Boxes") ||
          lineItem.title?.includes("Pack of 2");

        // Other products (Dhuni, Cotton Wick) keep their own price and subtitle.
        const other = simpleProducts.find((p) => p.variantId && p.variantId === lineItem.variant_id);
        const originalPrice = other ? other.mrp ?? other.price : isBox4 ? 1600 : isBox2 ? PACK_OPTIONS[1].mrp : PACK_OPTIONS[0].mrp;
        const defaultSubtitle = other
          ? other.category
          : isBox4
          ? "Pack of 4 · 48 Cups"
          : isBox2
          ? "Pack of 2 · 24 Cups"
          : "1 Box · 12 Cups";

        return {
          id: lineItem.id,
          lineItemId: lineItem.id,
          variantId: lineItem.variant_id,
          name: lineItem.title || productContent.name,
          price: Number(lineItem.unit_price) || productContent.price,
          originalPrice,
          quantity: lineItem.quantity || 1,
          image: lineItem.thumbnail
            ? lineItem.thumbnail.replace(/^http:\/\/localhost(:\d+)?/, "")
            : other?.image ?? productContent.images[0].src,
          subtitle: lineItem.subtitle || defaultSubtitle,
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

  // Helper: Retrieve existing or create new Medusa Cart
  const getOrCreateCartId = useCallback(async (): Promise<string | null> => {
    let currentId = cartId;

    if (!currentId && typeof window !== "undefined") {
      currentId = localStorage.getItem(LOCAL_STORAGE_CART_ID);
    }

    if (currentId) {
      try {
        const { cart } = await medusa.store.cart.retrieve(currentId, {
          fields: "*items,*items.variant,*promotions",
        });
        if (cart && !cart.completed_at) {
          syncWithMedusaCart(cart);
          return cart.id;
        }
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
        syncWithMedusaCart(cart);
        return cart.id;
      }
    } catch (err) {
      console.error("Failed to create Medusa cart:", err);
    }

    return null;
  }, [cartId, syncWithMedusaCart]);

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

  // Add Item
  const addItem = async (item: CartItem) => {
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

    setLastAdded({ ...item, addedAt: Date.now() });

    // 2. Medusa backend persistence
    setIsLoading(true);
    try {
      const activeCartId = await getOrCreateCartId();
      if (!activeCartId) throw new Error("No cart ID available");

      let variantId = item.variantId;
      // Only Sambrani items may fall back to a box variant; any other product without its own
      // Medusa variant stays in the local cart rather than being charged as a Sambrani box.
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

      syncWithMedusaCart(cart);
    } catch (err) {
      console.warn("Medusa line item create fallback to local cache:", err);
    } finally {
      setIsLoading(false);
    }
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
    // Only the newest response is applied, so a slow earlier reply can't roll the number back.
    const target = items.find((i) => i.id === id || i.lineItemId === id);
    const lineItemId = target?.lineItemId || target?.id;
    if (!lineItemId || !lineItemId.startsWith("cali_")) return;

    const timers = qtyTimers.current;
    const pending = timers.get(lineItemId);
    if (pending) clearTimeout(pending);
    timers.set(
      lineItemId,
      setTimeout(async () => {
        timers.delete(lineItemId);
        const seq = ++qtySeq.current;
        setIsLoading(true);
        try {
          const activeCartId = await getOrCreateCartId();
          if (!activeCartId) return;
          const { cart } = await medusa.store.cart.updateLineItem(activeCartId, lineItemId, {
            quantity: qty,
          });
          if (seq === qtySeq.current && timers.size === 0) syncWithMedusaCart(cart);
        } catch (err) {
          console.warn("Medusa update line item fallback to local:", err);
        } finally {
          if (seq === qtySeq.current) setIsLoading(false);
        }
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

    // 2. Medusa sync
    setIsLoading(true);
    try {
      const activeCartId = await getOrCreateCartId();
      if (!activeCartId) return;

      const target = items.find((i) => i.id === id || i.lineItemId === id);
      const lineItemId = target?.lineItemId || target?.id;

      if (lineItemId && lineItemId.startsWith("cali_")) {
        await medusa.store.cart.deleteLineItem(activeCartId, lineItemId);
        const { cart } = await medusa.store.cart.retrieve(activeCartId, {
          fields: "*items,*items.variant,*promotions",
        });
        syncWithMedusaCart(cart);
      }
    } catch (err) {
      console.warn("Medusa delete line item fallback:", err);
    } finally {
      setIsLoading(false);
    }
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
      name: `${productContent.name} — Pack of 2 (24 Cups)`,
      variantId: VISTAARAM_VARIANTS.BOX_2,
      price: PACK_OPTIONS[1].price,
      originalPrice: PACK_OPTIONS[1].mrp,
      quantity: 1,
      image: productContent.images[0].src,
      subtitle: "Pack of 2 · 24 Cups",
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
        const disc = Number(cart.discount_total) || 0;
        return {
          success: true,
          message: `Coupon ${cleanCode} applied! Saved ₹${disc}.`,
        };
      }
      return { success: false, message: "Invalid coupon code." };
    } catch (err: unknown) {
      // Local fallback for WELCOME8 (8% above ₹999) if backend offline
      if (cleanCode === "WELCOME8") {
        if (subtotal >= 999) {
          const disc = Math.round(subtotal * 0.08);
          setCoupon("WELCOME8");
          setDiscount(disc);
          recalcTotals(items, disc);
          return { success: true, message: "Coupon applied! 8% off." };
        } else {
          return {
            success: false,
            message: "Add items worth ₹999 to use this coupon.",
          };
        }
      }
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
        lastAdded,
        dismissLastAdded,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
