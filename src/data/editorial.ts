/**
 * Content for the editorial Product, Shop and Story pages (Claude Design: "Story and Shop Redesign").
 * Prices and pack details come from PACK_OPTIONS; shipping and returns from storePolicy.
 */
import { storePolicy } from "@/data/content";
import { PACK_OPTIONS } from "@/lib/medusa";
import { PRODUCT_PATH } from "@/lib/site";

const { freeShippingThreshold, deliveryTime } = storePolicy;

// Figures from Pankaaj's Dec 18 PDF. The "orders shipped" count was dropped (numbers didn't match).
const GOOGLE_PLACE_ID = "ChIJF7RXTRnXCDkRsc1mdnYxm9Q";

export const socialProof = {
  rating: "5.0",
  homes: "1100+",
  // Vistaaram's Google Business Profile, from its Place ID. Update the count when new reviews come in.
  googleReviewCount: 19,
  googleReviewsUrl: `https://search.google.com/local/reviews?placeid=${GOOGLE_PLACE_ID}`,
  googleWriteReviewUrl: `https://search.google.com/local/writereview?placeid=${GOOGLE_PLACE_ID}`,
};

/**
 * Real Google reviews of Vistaaram, copied word for word from its Google Business Profile (Dec 20, 2026).
 * All are 5 stars. Swap or add more by hand; the section shows them in this order.
 */
export const googleReviews: { name: string; text: string }[] = [
  {
    name: "Nikshubha Sharma",
    text: "Must say, the best quality available out there. The quality is so good, I will not be buying from my local shop. The fragrance is not too overwhelming, just the right essence needed in the room. Vistaaram feels very nostalgic, like my mother’s handmade sambrani back in the day. At this price, it is a steal deal. Go for it!",
  },
  {
    name: "Aditya Kapoor",
    text: "I've genuinely been impressed with Vistaaram. The brand has delivered exactly what it promised and their Natural Sambrani Hawan Cups are truly excellent. They're made with natural ingredients have a pleasant authentic fragrance and create a peaceful calming atmosphere. Definitely worth trying if you're looking for a natural option.",
  },
  {
    name: "Kalash Rawat",
    text: "Hawan cup from vistaaram is a great product and its fragrance just make me feel like im in a temple and also its eco friendly so its really nice ❤️",
  },
  {
    name: "Anita Dhoundiyal",
    text: "These sambrani cups are amazing! They light up easily, burn evenly, and fill the whole house with a pure, calming, and traditional scent.",
  },
  {
    name: "Himanshu Baluni",
    text: "Vistaaram is a wonderful brand that beautifully brings Indian traditions and culture into modern life. The products are thoughtfully presented, and the concept is truly impressive. Great to see such an initiative rooted in Indian heritage. Wishing the entire team lots of success ahead. Highly recommended! ❤️",
  },
  {
    name: "Chandan Gupta",
    text: "Highly recommended, I ordered hawan cup, packaging is top notch, elegant & product is very refreshing & pure",
  },
];

export const productHighlights = ["Charcoal free", "Chemical free", "Temple flowers & cow dung"];

export const insideContent = {
  eyebrow: "100% natural, zero chemicals",
  title: ["Zero Charcoal.", "Pure Devotion."],
  intro: "Unlike conventional dhoop, our Sambrani Hawan Cup is 100% natural — just pure ingredients, nothing else.",
  items: [
    { n: "01", title: "Temple flowers", text: "Collected after the day's offerings at Uttarakhand's temples." },
    { n: "02", title: "Cow dung", text: "The traditional base for a clean and natural burn." },
    { n: "03", title: "Sacred herbs", text: "Ground in a stone mortar, blended with ancient knowledge." },
    { n: "—", title: "Nothing else", text: "No charcoal. No synthetic fragrance. Nothing artificial." },
  ],
};

/** Word for word from the back of the Sambrani box. Change only when the packaging changes. */
export const sambraniDetails = [
  {
    label: "Ingredients",
    value:
      "Himalayan Badri Cow Dung, Genus Pinus Powder, Temple Marigold Flower Powder, Litsea Glutinosa Powder, Calendula Flower Powder, Australian Sandalwood Hydrosol, Eucalyptus Powder, Benzoin Resin, Natural Camphor, Jatamansi, Himalayan Natural Resins & Gangajal.",
  },
  { label: "Net quantity", value: "12 Hawan Cups" },
  { label: "Origin", value: "India" },
  { label: "Best before", value: "18 months from date of manufacturing" },
];

export const howToUseSteps = [
  { title: "Tilt the cup and light it", text: "Use a matchstick on the open rim." },
  { title: "Gently blow out the flame", text: "Set the cup on a heat-safe plate." },
  { title: "Let it fill your home", text: "About 12–15 minutes of gentle smoke." },
];

export const ritualCards = [
  { title: "Morning Pooja", text: "Start your day with positive energy and divine blessings.", image: "/images/ritual-1-box.jpg" },
  { title: "Meditation & Yoga", text: "Create a calm and focused atmosphere.", image: "/images/ritual-4-box2.jpg" },
  { title: "Festival Hawan", text: "Perfect for Diwali, Navratri and all sacred occasions.", image: "/images/ritual-3-real.jpg" },
  { title: "Home Cleansing", text: "Purify your home and remove negativity naturally.", image: "/images/ritual-2-real.jpg" },
];

export const processSteps = [
  { title: "Sacred Temple Flowers Collected", text: "Fresh flowers from Uttarakhand's temples are collected with care." },
  { title: "Carefully Sorted by Hand", text: "Each flower is carefully sorted to remove impurities." },
  { title: "Naturally Sun-Dried", text: "Dried naturally in the pure mountain air." },
  { title: "Blended with Sacred Ingredients", text: "Mixed with cow dung and traditional herbs using ancient knowledge." },
  { title: "Hand-Filled into Hawan Cups", text: "Lovingly filled by hand into eco-friendly cups." },
  { title: "Packed in Dehradun", text: "Hygienically packed at our facility in Dehradun, Uttarakhand." },
];

/** The six photographed steps on the Story page carousel. */
export const madeSteps = [
  { caption: "Temple flowers, collected after the day's offerings", image: "/images/process_step_1.jpg" },
  { caption: "Petals sorted by hand", image: "/images/process_step_2.jpg" },
  { caption: "Herbs ground in a stone mortar", image: "/images/process_step_3.jpg" },
  { caption: "Each cup filled and shaped by hand", image: "/images/process_step_4.jpg" },
  { caption: "Guided by the pandits of Devbhoomi", image: "/images/process_step_5.jpg" },
  { caption: "Ready for your evening puja", image: "/images/process_step_6.jpg" },
];

/** Payment and delivery answers for products other than the Sambrani packs. */
export const orderFaqs = [
  { q: "How do I pay?", a: "All orders are paid online in advance by UPI, card or net banking." },
  { q: "How long does shipping take?", a: `Dispatch in 24 hours; delivered in ${deliveryTime}. Shipping is free on orders above ₹${freeShippingThreshold}.` },
];

export const shortFaqs = [
  {
    q: "How long does one cup burn?",
    a: "Gentle smoke for about 30–40 minutes; the aroma lingers for another 2.5–4 hours.",
  },
  {
    q: "Do I need camphor to light it?",
    a: "No. Each cup already contains Bhimseni Camphor and 12+ natural ingredients. Light it with one matchstick.",
  },
  { q: "How do I pay?", a: "All orders are paid online in advance by UPI, card or net banking." },
  { q: "How long does shipping take?", a: `Dispatch in 24 hours; delivered in ${deliveryTime}.` },
  { q: "Is shipping free?", a: `Pack of 2 ships free, and so does any order above ₹${freeShippingThreshold}. A single box has a shipping charge, shown in your cart.` },
];

export const shopPromises = [
  { title: "Charcoal Free", text: "A clean and natural burn." },
  { title: "Chemical Free", text: "Pure ingredients, nothing artificial." },
  { title: "Temple Flowers & Cow Dung", text: "Sacred offerings, thoughtfully repurposed." },
  { title: "500+ Pandit Ji's Knowledge", text: "Traditional wisdom in every blend." },
];

export const shopTrust = [
  // TODO(content): two placeholders until Pankaaj sends the replacement trust pointers.
  { title: "Secure payments", text: "UPI, cards and net banking" },
  { title: "Free shipping on Pack of 2", text: `and on orders above ₹${freeShippingThreshold}` },
  { title: "Dispatch in 24 hours", text: `Delivered in ${deliveryTime}` },
  { title: "Made in Uttarakhand", text: "Handcrafted in Devbhoomi" },
];

/** Our Story page copy, from Pankaaj's "Our Story" document (Dec 2026). Images are placeholders until photos arrive. */
export const storyPage = {
  hero: {
    title: "Rooted in Devbhoomi.",
    titleAccent: "Reaching the World.",
    intro:
      "Vistaaram began with a simple question during our time in the city — one that eventually brought us back to our roots in Uttarakhand.",
    introClosing: "This is where our journey began.",
    photo: "The hills of Devbhoomi Uttarakhand",
    image: "/images/story-uttarakhand.jpg",
  },
  chapters: [
    {
      id: "beginning",
      title: "The Beginning",
      paragraphs: [
        "While living in metro cities, we noticed how regular incense, dhoop and cotton wicks left black smoke stains on our walls, curtains and furniture. Heavy smoke and strong fragrances also made indoor spaces uncomfortable.",
        "That question brought us back to our roots in Uttarakhand and became the beginning of Vistaaram.",
      ],
      quote: "Could devotion be more natural and thoughtful?",
      photo: "A puja corner at home",
      image: "/images/story-beginning-n.jpg",
    },
    {
      id: "heritage",
      title: "Inspired by Our Heritage",
      paragraphs: [
        "Coming from a family of priests, Sanskrit scholars and traditional learners, we grew up surrounded by the spiritual culture of Uttarakhand — the land of the revered Char Dham.",
        "We aspire to bring this heritage and its traditions into homes everywhere through meaningful devotional products.",
      ],
      photo: "A Garhwali pandit ji from Chamoli performing puja with a family behind him",
      image: "/images/story-heritage-pandit.jpg",
    },
    {
      id: "opportunities",
      title: "Creating Opportunities, Closer to Home",
      paragraphs: [
        "Migration has affected Uttarakhand for generations. Many young people leave in search of opportunities, exposure and experience.",
        "Through Vistaaram, we want to bring local communities, artisans, women and young talent together — creating opportunities to learn, work and grow without leaving their roots behind.",
      ],
      photo: "Local women making Sambrani Hawan Cups",
      image: "/images/story-opportunities-n.jpg",
    },
    {
      id: "world",
      title: "From Devbhoomi to the World",
      lead: "Vistaaram means Expansion.",
      paragraphs: [
        "From traditional puja essentials to spiritual creations, our vision is to build a devotional lifestyle brand that takes the culture, values and spiritual heritage of Devbhoomi to homes across India and the world.",
      ],
      closing: "Rooted in Devbhoomi. Reaching the World.",
      photo: "The Vistaaram stall at an event",
      image: "/images/story-world-event-v2.jpg",
    },
  ],
  founders: [
    {
      name: "Pankaaj Sati",
      image: "/images/founder-pankaj-v2.jpg",
      bio: "A singer-songwriter and creative professional from Uttarakhand, Pankaaj began his entrepreneurial journey by setting up a production house in Dehradun in 2013. He later spent nearly 14 years in the corporate world, working with leading consumer brands across video production, creative direction and brand storytelling. His journey brings together entrepreneurship, music and a deep understanding of creativity and business.",
      links: [
        { label: "LinkedIn", href: "https://www.linkedin.com/in/satipankaj/" },
        { label: "Instagram", href: "https://www.instagram.com/pankaajsati/" },
      ],
    },
    {
      name: "Poonam Badola",
      image: "/images/founder-poonam-v2.jpg",
      bio: "An engineer by education and a creative professional by passion, Poonam brings several years of corporate experience along with her interests in art, poetry and writing. Her journey brings together analytical thinking, creative expression and hands-on experience in team management and business operations.",
      // TODO(content): Poonam's LinkedIn link was not in the document.
      links: [{ label: "Instagram", href: "https://www.instagram.com/theindiankavi/" }],
    },
  ],
  inspiration: {
    name: "Late Vyaas Acharya Ashok Sati",
    // From Pankaaj's "Our Story - 1" PDF; TODO(content): swap for a larger original if one exists.
    image: "/images/story/ashok-sati.jpg",
    paragraphs: [
      "My elder brother dedicated his life to spirituality, devotional traditions and social service from a young age. As a Vyaas and astrologer, he inspired many through his knowledge and devotion.",
      "He founded Ashutosh Sewa Samiti, undertaking several initiatives for the welfare of society.",
      "He left us at just 30, with many dreams and aspirations unfulfilled.",
      "Today, through Vistaaram, I aspire to carry his vision forward and honour the values he lived by.",
    ],
    closing: "Some journeys end early. Their purpose lives on.",
    signedBy: "Pankaaj Sati",
  },
};

export const HINDI_TAGLINE = "देवभूमि की असली सुगन्ध, अब आपके घर में।";

// Homepage product cards (Dec 15 review). Dhuni and Cotton wick are not in the store yet:
// TODO(content): add their photos, prices and product pages once packaging is final.
export const homeProducts: {
  name: string;
  description: string;
  badge: string;
  image?: string;
  price?: string;
  /** Struck-through MRP next to the price. */
  mrp?: string;
  href?: string;
  /** Show the whole photo (object-contain) instead of filling the frame. */
  fullImage?: boolean;
}[] = [
  {
    name: "Sambrani Hawan Cup",
    description: "Charcoal-free cups of temple flowers, cow dung and sacred herbs. 12 cups per box.",
    badge: "Bestseller",
    image: "/images/product/sambrani-box-ritual.jpg",
    price: `From ₹${PACK_OPTIONS[0].price}`,
    mrp: `₹${PACK_OPTIONS[0].mrp}`,
    href: PRODUCT_PATH,
  },
  // Names and prices from Pankaaj's "Our Story - 1" PDF product section (Dec 20).
  // Pages: src/app/product/<slug>, data: simpleProducts below.
  {
    name: "Dhuni - Incense Holder",
    description: "Traditional dhuni for your daily puja and hawan, made in Devbhoomi.",
    badge: "New",
    image: "/images/product/dhuni-table.jpg",
    price: "₹300",
    mrp: "₹375",
    href: "/product/dhuni-incense-holder",
  },
  {
    name: "Natural Cotton Wick (No Black Smoke)",
    description: "Natural cotton wicks that stand upright on their own in your diya. No black smoke. 300 pieces in 1 pack.",
    badge: "New",
    image: "/images/product/wick-diya.jpg",
    price: "₹180",
    mrp: "₹250",
    href: "/product/natural-cotton-wick",
  },
];

/**
 * Single-price products with their own simple page (/product/<slug>).
 * `variantId` is the Medusa variant (env var). Checkout can only charge products that exist in the
 * Medusa admin, so set it before these products go on sale.
 */
export type SimpleProduct = {
  slug: string;
  name: string;
  category: string;
  /** What one unit contains, shown under the name in the cart. Falls back to the category. */
  packLabel?: string;
  price: number;
  /** Struck-through MRP, when there is one. */
  mrp?: number;
  image: string;
  /** One line for cards and meta description. */
  description: string;
  /** Longer copy for the product page. */
  about: string[];
  highlights: string[];
  howToUse: string[];
  /** Photo beside the how-to-use steps. */
  howToUseImage: { src: string; alt: string };
  /** Hint inside the review box. */
  reviewPlaceholder: string;
  /** Product photos for the gallery; the first is the main photo. */
  gallery: { src: string; alt: string }[];
  specs: { label: string; value: string }[];
  faqs: { q: string; a: string }[];
  variantId?: string;
};

export const simpleProducts: SimpleProduct[] = [
  {
    slug: "dhuni-incense-holder",
    name: "Dhuni - Incense Holder",
    category: "Puja Essentials",
    price: 300,
    mrp: 375,
    image: "/images/product/dhuni-table.jpg",
    description: "Traditional dhuni for your daily puja and hawan, made in Devbhoomi.",
    // TODO(content): confirm size, material and copy with Pankaaj.
    about: [
      "A traditional dhuni for burning sambrani, dhoop and loban during your daily puja and hawan.",
      "Its lattice lid lets the fragrant smoke rise slowly and evenly through your home, while the heat and ash stay safely inside.",
    ],
    highlights: ["Made in Devbhoomi", "Lattice lid for even smoke", "Keeps ash contained", "Pairs with Sambrani Hawan Cups"],
    howToUse: [
      "Place the dhuni on a flat, heat-safe surface.",
      "Light a Sambrani Hawan Cup or dhoop and set it inside.",
      "Close the lid and let the fragrance fill the room.",
      "Let it cool fully before emptying the ash.",
    ],
    howToUseImage: { src: "/images/product/dhuni-lifestyle-v2.jpg", alt: "Vistaaram Dhuni smoking on a wooden board beside sambrani" },
    reviewPlaceholder: "How is the build, the handle, the way the smoke spreads?",
    gallery: [
      { src: "/images/product/dhuni-table.jpg", alt: "Vistaaram Dhuni with sambrani smoke on a wooden table" },
      { src: "/images/product/dhuni-angle.jpg", alt: "Dhuni with lattice lid and wooden handle, side angle" },
      { src: "/images/product/dhuni-flat.jpg", alt: "Dhuni seen from above with its turned wooden handle" },
    ],
    specs: [
      { label: "Body", value: "Black metal bowl on three small feet" },
      { label: "Lid", value: "Hinged lattice lid that opens fully" },
      { label: "Handle", value: "Long wooden handle that stays cool to hold" },
      { label: "Use with", value: "Sambrani Hawan Cups, dhoop, loban and guggal" },
      { label: "Made in", value: "Devbhoomi Uttarakhand" },
    ],
    faqs: [
      { q: "What can I burn in the dhuni?", a: "Sambrani Hawan Cups, sambrani, dhoop, loban, guggal and small hawan samagri. Always burn on a heat-safe surface." },
      { q: "Can I carry it around the house while it smokes?", a: "Yes. The wooden handle lets you carry the dhuni from room to room during aarti or to spread the fragrance." },
      { q: "How do I clean it?", a: "Let it cool fully, open the lid, empty the ash and wipe the bowl with a dry cloth." },
    ],
    variantId: process.env.NEXT_PUBLIC_VARIANT_DHUNI || undefined,
  },
  {
    slug: "natural-cotton-wick",
    name: "Natural Cotton Wick (No Black Smoke)",
    category: "Puja Essentials",
    packLabel: "300 pieces in 1 pack",
    price: 180,
    mrp: 250,
    image: "/images/product/wick-diya.jpg",
    description: "Natural cotton wicks that stand upright on their own in your diya. No black smoke. 300 pieces in 1 pack.",
    about: [
      "Soft, hand-rolled cotton wicks for your diya, aarti and akhand jyot — with a firm round base that lets each wick stand upright on its own, something ordinary market wicks can't do.",
      "Made from natural cotton, they soak up ghee or oil evenly and burn with a clean, steady flame — without black smoke.",
    ],
    highlights: ["300 pieces in 1 pack", "Stands upright on its own", "No black smoke", "Natural cotton"],
    howToUse: [
      "Soak the wick in ghee or oil for a few seconds.",
      "Set it in your diya — the round base keeps it standing straight, no pressing or propping needed.",
      "Light the tip and enjoy a calm, clean flame.",
    ],
    howToUseImage: { src: "/images/product/cotton-wick-lifestyle.jpg", alt: "Vistaaram Cotton Wick pack beside a lit brass diya" },
    reviewPlaceholder: "How steady was the flame? Did the wicks stand upright?",
    gallery: [
      { src: "/images/product/wick-diya.jpg", alt: "Vistaaram Natural Cotton Wick pack beside a lit brass diya with a wick standing upright" },
      { src: "/images/product/cotton-wick-lifestyle.jpg", alt: "Vistaaram Cotton Wick pack beside a lit brass diya" },
    ],
    specs: [
      { label: "Pack size", value: "300 pieces in 1 pack" },
      { label: "Material", value: "Natural cotton" },
      { label: "Stands upright", value: "Firm round base keeps the wick standing straight on its own" },
      { label: "Type", value: "Round (phool) wicks with a standing tip" },
      { label: "Use with", value: "Ghee or oil diyas, aarti and akhand jyot" },
      { label: "Flame", value: "Clean and steady, no black smoke" },
      { label: "Packing", value: "Sealed pouch to keep the wicks clean and dry" },
    ],
    faqs: [
      { q: "What makes these wicks different?", a: "Each wick has a firm, round cotton base, so it stands straight up in the diya on its own. Most market wicks flop over or need to be pressed into the ghee; these stay upright for a neat, steady flame." },
      { q: "Do these wicks really burn without black smoke?", a: "Yes. They are made from natural cotton and burn with a clean, steady flame when used with ghee or oil, so your walls and diyas stay free of soot." },
      { q: "Can I use them with oil as well as ghee?", a: "Yes. They work with pure ghee, sesame oil, mustard oil and other diya oils." },
      { q: "How should I store them?", a: "Keep the pouch closed in a cool, dry place so the wicks stay clean and soak up ghee or oil evenly." },
    ],
    variantId: process.env.NEXT_PUBLIC_VARIANT_COTTON_WICK || undefined,
  },
];

export const getSimpleProduct = (slug: string) => simpleProducts.find((p) => p.slug === slug);
