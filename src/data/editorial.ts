/**
 * Content for the editorial Product, Shop and Story pages (Claude Design: "Story and Shop Redesign").
 * Prices and pack details come from PACK_OPTIONS; shipping and returns from storePolicy.
 */
import { storePolicy } from "@/data/content";
import { PACK_OPTIONS } from "@/lib/medusa";
import { PRODUCT_PATH } from "@/lib/site";

const { freeShippingThreshold, shippingFee, deliveryTime } = storePolicy;

// Figures from Pankaj's Dec 18 PDF. The "orders shipped" count was dropped (numbers didn't match).
export const socialProof = {
  rating: "5.0",
  homes: "1100+",
  // TODO(content): replace with the exact Google Maps / Business Profile reviews link when Pankaj sends it.
  googleReviewsUrl: "https://www.google.com/search?q=Vistaaram+Sambrani+reviews",
};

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

export const howToUseSteps = [
  { title: "Tilt the cup and light it", text: "Use a matchstick on the open rim." },
  { title: "Gently blow out the flame", text: "Set the cup on a heat-safe plate." },
  { title: "Let it fill your home", text: "About 12–15 minutes of gentle smoke." },
];

export const ritualCards = [
  { title: "Morning Pooja", text: "Start your day with positive energy and divine blessings.", image: "/images/ritual-1.jpg" },
  { title: "Meditation & Yoga", text: "Create a calm and focused atmosphere.", image: "/images/ritual-4.jpg" },
  { title: "Festival Hawan", text: "Perfect for Diwali, Navratri and all sacred occasions.", image: "/images/ritual-3.jpg" },
  { title: "Home Cleansing", text: "Purify your home and remove negativity naturally.", image: "/images/ritual-2.jpg" },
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
  { q: "Is shipping free?", a: `Shipping is free on orders above ₹${freeShippingThreshold}, and ₹${shippingFee} below that.` },
];

export const shopPromises = [
  { title: "Charcoal Free", text: "A clean and natural burn." },
  { title: "Chemical Free", text: "Pure ingredients, nothing artificial." },
  { title: "Temple Flowers & Cow Dung", text: "Sacred offerings, thoughtfully repurposed." },
  { title: "500+ Pandit Ji's Knowledge", text: "Traditional wisdom in every blend." },
];

export const shopTrust = [
  // TODO(content): two placeholders until Pankaj sends the replacement trust pointers.
  { title: "Secure payments", text: "UPI, cards and net banking" },
  { title: `Free shipping above ₹${freeShippingThreshold}`, text: `₹${shippingFee} below that` },
  { title: "Dispatch in 24 hours", text: `Delivered in ${deliveryTime}` },
  { title: "Made in Uttarakhand", text: "Handcrafted in Devbhoomi" },
];

/** Our Story page copy, from Pankaj's "Our Story" document (Dec 2026). Images are placeholders until photos arrive. */
export const storyPage = {
  hero: {
    title: "Rooted in Devbhoomi.",
    titleAccent: "Reaching the World.",
    intro:
      "Vistaaram began with a simple question at home in the city, and led us back to our roots in Uttarakhand. This is our story.",
    photo: "Founders or the hills of Uttarakhand",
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
    },
    {
      id: "heritage",
      title: "Inspired by Our Heritage",
      paragraphs: [
        "Coming from a family of priests, Sanskrit scholars and traditional learners, we grew up surrounded by the spiritual culture of Uttarakhand — the land of the revered Char Dham.",
        "We aspire to bring this heritage and its traditions into homes everywhere through meaningful devotional products.",
      ],
      photo: "Family puja or a temple in Uttarakhand",
    },
    {
      id: "opportunities",
      title: "Creating Opportunities, Closer to Home",
      paragraphs: [
        "Migration has affected Uttarakhand for generations. Many young people leave in search of opportunities, exposure and experience.",
        "Through Vistaaram, we want to bring local communities, artisans, women and young talent together — creating opportunities to learn, work and grow without leaving their roots behind.",
      ],
      photo: "Local team or artisans at work",
    },
    {
      id: "world",
      title: "From Devbhoomi to the World",
      lead: "Vistaaram means Expansion.",
      paragraphs: [
        "From traditional puja essentials to spiritual creations, our vision is to build a devotional lifestyle brand that takes the culture, values and spiritual heritage of Devbhoomi to homes across India and the world.",
      ],
      closing: "Rooted in Devbhoomi. Reaching the World.",
      photo: "Vistaaram at an event or stall",
    },
  ],
  founders: [
    {
      name: "Pankaj Sati",
      bio: "A singer-songwriter and creative professional from Uttarakhand, Pankaj began his entrepreneurial journey by setting up a production house in Dehradun in 2013. He later spent nearly 14 years in the corporate world, working with leading consumer brands across video production, creative direction and brand storytelling. His journey brings together entrepreneurship, music and a deep understanding of creativity and business.",
      links: [
        { label: "LinkedIn", href: "https://www.linkedin.com/in/satipankaj/" },
        { label: "Instagram", href: "https://www.instagram.com/pankaajsati/" },
      ],
    },
    {
      name: "Poonam Badola",
      bio: "An engineer by education and a creative professional by passion, Poonam brings several years of corporate experience along with her interests in art, poetry and writing. Her journey brings together analytical thinking, creative expression and hands-on experience in team management and business operations.",
      // TODO(content): Poonam's LinkedIn link was not in the document.
      links: [{ label: "Instagram", href: "https://www.instagram.com/theindiankavi/" }],
    },
  ],
  inspiration: {
    name: "Late Vyaas Acharya Ashok Sati",
    // From Pankaj's "Our Story - 1" PDF; TODO(content): swap for a larger original if one exists.
    image: "/images/story/ashok-sati.jpg",
    paragraphs: [
      "My elder brother dedicated his life to spirituality, devotional traditions and social service from a young age. As a Vyaas and astrologer, he inspired many through his knowledge and devotion.",
      "He founded Ashutosh Sewa Samiti, undertaking several initiatives for the welfare of society.",
      "He left us at just 30, with many dreams and aspirations unfulfilled.",
      "Today, through Vistaaram, I aspire to carry his vision forward and honour the values he lived by.",
    ],
    closing: "Some journeys end early. Their purpose lives on.",
    signedBy: "Pankaj Sati",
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
}[] = [
  {
    name: "Sambrani Hawan Cup",
    description: "Charcoal-free cups of temple flowers, cow dung and sacred herbs. 12 cups per box.",
    badge: "Bestseller",
    image: "/images/product/1.jpg",
    price: `From ₹${PACK_OPTIONS[0].price}`,
    mrp: `₹${PACK_OPTIONS[0].mrp}`,
    href: PRODUCT_PATH,
  },
  // Prices and photos from Pankaj's "Our Story - 1" notes. Not in the store yet, so the cards offer "Notify me".
  {
    name: "Dhuni - Incense Holder",
    description: "Traditional dhuni for your daily puja and hawan, made in Devbhoomi.",
    badge: "Coming soon",
    image: "/images/product/dhuni.jpg",
    price: "From ₹300",
    mrp: "₹375",
  },
  {
    name: "Natural Cotton Wick",
    description: "Natural cotton wicks for your diya and aarti. No black smoke.",
    badge: "Coming soon",
    image: "/images/product/cotton-wick.jpg",
    price: "From ₹200",
  },
];
