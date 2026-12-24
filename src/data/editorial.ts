/**
 * Content for the editorial Product, Shop and Story pages (Claude Design: "Story and Shop Redesign").
 * Product text, photos and prices come from Medusa (src/lib/catalog.ts); shipping and returns from storePolicy.
 */
import { storePolicy } from "@/data/content";

const { freeShippingThreshold, deliveryTime } = storePolicy;

// Vistaaram's Google Business Profile, from its Place ID.
export const googleReviewsUrl = "https://search.google.com/local/reviews?placeid=ChIJF7RXTRnXCDkRsc1mdnYxm9Q";

/** The six photographed steps on the Story page carousel. */
export const madeSteps = [
  { caption: "Temple flowers, collected after the day's offerings", image: "/images/process_step_1.jpg" },
  { caption: "Petals sorted by hand", image: "/images/process_step_2.jpg" },
  { caption: "Herbs ground in a stone mortar", image: "/images/process_step_3.jpg" },
  { caption: "Each cup filled and shaped by hand", image: "/images/process_step_4.jpg" },
  { caption: "Guided by the pandits of Devbhoomi", image: "/images/process_step_5.jpg" },
  { caption: "Ready for your evening puja", image: "/images/process_step_6.jpg" },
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

