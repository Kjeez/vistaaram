import { packCartFields, simpleCartFields, type CartItem } from "@/context/CartContext";
import { productContent } from "@/data/content";
import { simpleProducts } from "@/data/editorial";
import { PACK_OPTIONS } from "@/lib/medusa";
import { PRODUCT_PATH } from "@/lib/site";

export interface Suggestion {
  /** What goes into the cart. */
  item: CartItem;
  title: string;
  href: string;
  description: string;
  /** Any of these in the cart means the product is already there. */
  variantIds: string[];
}

const pack = PACK_OPTIONS[0];

/** Everything that can be bought today. A product without its Medusa variant can't be charged, so it is left out. */
const SUGGESTIONS: Suggestion[] = [
  {
    item: { ...packCartFields(pack), id: `sambrani-cup-${pack.id}`, quantity: 1 },
    title: productContent.name,
    href: PRODUCT_PATH,
    description: `${pack.cups} charcoal-free cups made with temple flowers.`,
    variantIds: PACK_OPTIONS.map((p) => p.variantId),
  },
  ...simpleProducts.flatMap((p) =>
    p.variantId
      ? [
          {
            item: { ...simpleCartFields(p), id: p.slug, quantity: 1 },
            title: p.name,
            href: `/product/${p.slug}`,
            description: p.description,
            variantIds: [p.variantId],
          },
        ]
      : [],
  ),
];

/** Products that aren't in the cart yet. */
export function suggestionsFor(items: CartItem[]) {
  return SUGGESTIONS.filter((s) => !items.some((i) => i.variantId && s.variantIds.includes(i.variantId)));
}

/** One of the product at this address, ready to add; undefined if it can't be bought yet. */
export function cartItemFor(href: string) {
  return SUGGESTIONS.find((s) => s.href === href)?.item;
}
