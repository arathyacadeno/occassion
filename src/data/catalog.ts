import type { ProductCustomOptions } from "@/lib/customOptions";

export interface Product {
  id: string;
  slug: string;
  name: string;
  price: number;
  originalPrice?: number;
  category: "flower" | "cakes" | "special-occasions" | "our-highlights" | "table-decor" | "wreaths" | "addons";
  categoryLabel: string;
  image: string;
  images: string[];
  rating: number;
  reviewsCount: number;
  description: string;
  instructions?: string;
  careQuality?: string;
  deliveryInfo: string;
  offers: string[];
  includes: string[];
  badge?: string;
  shortDescription?: string;
  deliveryText?: string;
  variants?: {
    id: string;
    name: string;
    price: number;
    originalPrice?: number;
    image: string;
  }[];
  ratingsCount?: number;
  basketType?: "cane" | "bamboo" | "container" | "round" | "oval";
  addonCategory?: string;
  customizable?: boolean;
  display_order?: number;
  stock?: number;
  additionalCategoryIds?: string[];
  filterCategories?: string[];
  customOptions?: ProductCustomOptions;
  flowerTypeSlug?: string;
  flowerTypeName?: string;
}

export const CATALOG_PRODUCTS: Product[] = [
  {
    id: "flower-oriental-sunset-lily-bouquet",
    slug: "sunset-oriental-lily-bouquet",
    name: "Sunset Oriental Lily Bouquet",
    price: 1800,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647421/occasions/products/general/oriental-lily.jpg",
    images: ["https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647421/occasions/products/general/oriental-lily.jpg", "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647417/occasions/products/general/green-world-lily.jpg"],
    rating: 5.0,
    reviewsCount: 38,
    description: "Multi-bloom Stargazer Sunset Oriental lilies featuring radiant magenta-orange petals and intoxicating fragrance. Curated at ₹300 per stem with full custom stem arrangement.",
    deliveryInfo: "Delivered fresh from botanical highlands in hydration wraps.",
    offers: ["Free customized greeting card"],
    includes: [
      "6 Multi-Bloom Sunset Oriental Lily Stems (18+ Flowers)",
      "Broad Emerald Lily Foliage",
      "Luxe Matte Floral Wrapping & Gold Satin Ribbon",
    ],
    badge: "Bestseller",
  },
  {
    id: "flower-rajnigandha-fragrant-bunch",
    slug: "fragrant-rajnigandha-tuberose-bunch",
    name: "Fragrant Rajnigandha (Tuberose) Bunch",
    price: 900,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647422/occasions/products/general/rajnigandha.jpg",
    images: ["https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647422/occasions/products/general/rajnigandha.jpg"],
    rating: 5.0,
    reviewsCount: 34,
    description: "Heavenly fragrant white Rajnigandha (tuberose) flower spikes tied with natural green foliage. Celebrated for poojas, auspicious occasions, and traditional floral gifting at ₹90 per stem.",
    deliveryInfo: "Delivered fresh with closed and blooming buds for maximum natural fragrance.",
    offers: ["Free customized greeting card"],
    includes: [
      "10 Fresh Fragrant Rajnigandha Stems",
      "Fresh Sword Leaves & Foliage",
      "Traditional Eco-friendly Wrap & Ribbon",
    ],
    badge: "Most Fragrant",
  },
  {
    id: "flower-gladiolus-pink-stately-bouquet",
    slug: "stately-pink-gladiolus-bouquet",
    name: "Stately Pink Gladiolus Bouquet",
    price: 500,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647417/occasions/products/general/gladiolus.jpg",
    images: ["https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647417/occasions/products/general/gladiolus.jpg"],
    rating: 4.9,
    reviewsCount: 22,
    description: "Towering stems of vibrant blush pink and white gladiolus blossoms paired with fresh greenery. Priced at ₹50 per stem with full custom stem selection.",
    deliveryInfo: "Delivered fresh from botanical farms in insulated floristry packaging.",
    offers: ["Free customized greeting card"],
    includes: [
      "10 Fresh Pink Gladiolus Stems",
      "Emerald Sword Foliage",
      "Signature Designer Wrap & Ribbon",
    ],
    badge: "Fresh Arrival",
    customizable: true,
  },
  {
    id: "flower-tropical-heliconia-cascade-bouquet",
    slug: "tropical-heliconia-cascade-bouquet",
    name: "Tropical Heliconia Cascade Bouquet",
    price: 1500,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647418/occasions/branding/heliconia.png",
    images: ["https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647418/occasions/branding/heliconia.png"],
    rating: 5.0,
    reviewsCount: 26,
    description: "Spectacular tropical hanging lobster-claw heliconias paired with broad rainforest greens. Exotic architectural blooms hand-tied for celebrations and upscale floral statements.",
    deliveryInfo: "Harvested fresh and hand-delivered in premium hydration wrap across Calicut.",
    offers: ["Free customized greeting card"],
    includes: [
      "5 Tropical Hanging Heliconia Stems",
      "Broad Emerald Rainforest Foliage",
      "Luxe Artisanal Matte Wrap & Satin Ribbon",
    ],
    badge: "Exotic Highlight",
    customizable: true,
  },
  // ==================== FLOWER PRODUCTS (/flower) ====================
  {
    id: "flower-9",
    slug: "white-pink-roses-gypsophilla-bamboo-basket",
    name: "White / Pink roses with gypsophila in a Bamboo basket",
    price: 1800,
    category: "flower",
    categoryLabel: "Flowers",
    basketType: "bamboo",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647365/occasions/products/flower-basket/flower-basket-pastel-rose-wicker-basket.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647371/occasions/products/flower-basket/flower-basket-side-view-pastel-rose-wicker-basket-image_1_top_left.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647371/occasions/products/flower-basket/flower-basket-side-view-pastel-rose-wicker-basket-image_2_top_right.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647371/occasions/products/flower-basket/flower-basket-side-view-pastel-rose-wicker-basket-image_3_bottom_left.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647371/occasions/products/flower-basket/flower-basket-side-view-pastel-rose-wicker-basket-image_4_bottom_right.jpg",
    ],
    rating: 4.9,
    reviewsCount: 42,
    description:
      "White and pink roses with gypsophila arranged in a natural bamboo basket. A gentle, elegant arrangement.",
    deliveryInfo: "Fresh morning delivery within 3 hours across Calicut.",
    offers: ["Flat 10% off with code OCCASIONS10", "Complimentary heartfelt note card"],
    includes: [
      "White & Pink Roses",
      "Fresh Gypsophila Baby's Breath",
      "Handcrafted Bamboo Basket",
    ],
    badge: "Bestseller",
  },
  {
    id: "flower-10",
    slug: "15-pink-carnations-gypsophilla-bamboo-basket",
    name: "15 pink carnations with gypsophila arranged in Bamboo basket",
    price: 1095,
    category: "flower",
    categoryLabel: "Flowers",
    basketType: "bamboo",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647365/occasions/products/flower-basket/flower-basket-pink-carnation-ribbon-basket.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647371/occasions/products/flower-basket/flower-basket-side-view-pink-carnation-ribbon-basket-image_1_top_left.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647371/occasions/products/flower-basket/flower-basket-side-view-pink-carnation-ribbon-basket-image_2_top_right.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647372/occasions/products/flower-basket/flower-basket-side-view-pink-carnation-ribbon-basket-image_3_bottom_left.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647372/occasions/products/flower-basket/flower-basket-side-view-pink-carnation-ribbon-basket-image_4_bottom_right.jpg",
    ],
    rating: 4.8,
    reviewsCount: 36,
    description:
      "15 pink carnations with gypsophila delicately arranged in a bamboo basket.",
    deliveryInfo: "Delivered fresh from botanical farms in insulated floristry vans.",
    offers: ["Free customized greeting card", "Complimentary floral nutrition sachet"],
    includes: [
      "15 Fresh Pink Carnations",
      "Delicate Gypsophila Filler",
      "Handcrafted Bamboo Basket",
      "Keepsake Ribbon Bow",
    ],
    badge: "Artisanal Choice",
  },
  {
    id: "flower-basket-3",
    slug: "lilly-roses-chrysanthemum-chocolate-basket",
    name: "Lily, roses, chrysanthemum & assorted chocolates arranged in a bamboo basket",
    price: 1600,
    category: "flower",
    categoryLabel: "Flowers",
    basketType: "bamboo",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647365/occasions/products/flower-basket/flower-basket-lilly-roses-chrysanthemum-chocolate-basket.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647370/occasions/products/flower-basket/flower-basket-side-view-lilly-roses-chrysanthemum-chocolate-basket-image_1_top_left.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647370/occasions/products/flower-basket/flower-basket-side-view-lilly-roses-chrysanthemum-chocolate-basket-image_2_top_right.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647370/occasions/products/flower-basket/flower-basket-side-view-lilly-roses-chrysanthemum-chocolate-basket-image_3_bottom_left.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647370/occasions/products/flower-basket/flower-basket-side-view-lilly-roses-chrysanthemum-chocolate-basket-image_4_bottom_right.jpg",
    ],
    rating: 4.9,
    reviewsCount: 24,
    description: "Lily, roses, chrysanthemum, and assorted chocolates arranged in a bamboo basket.",
    deliveryInfo: "Delivered fresh from botanical farms in insulated floristry vans.",
    offers: ["Free customized greeting card"],
    includes: [
      "Lilies, Roses & Chrysanthemums",
      "Assorted Chocolates",
      "Handcrafted Bamboo Basket",
    ],
    badge: "Bestseller",
  },
  {
    id: "flower-basket-4",
    slug: "red-roses-chrysanthemum-bamboo-basket",
    name: "20 Red Roses, white chrysanthemum & gypsophila arranged in Bamboo basket",
    price: 1395,
    category: "flower",
    categoryLabel: "Flowers",
    basketType: "bamboo",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647365/occasions/products/flower-basket/flower-basket-red-roses-chrysanthemum-bamboo-basket.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647372/occasions/products/flower-basket/flower-basket-side-view-red-roses-chrysanthemum-bamboo-basket-image_1_top_left.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647373/occasions/products/flower-basket/flower-basket-side-view-red-roses-chrysanthemum-bamboo-basket-image_2_top_right.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647373/occasions/products/flower-basket/flower-basket-side-view-red-roses-chrysanthemum-bamboo-basket-image_3_bottom_left.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647373/occasions/products/flower-basket/flower-basket-side-view-red-roses-chrysanthemum-bamboo-basket-image_4_bottom_right.jpg",
    ],
    rating: 4.9,
    reviewsCount: 30,
    description: "20 Red Roses, white chrysanthemum, and gypsophila arranged in a bamboo basket.",
    deliveryInfo: "Delivered fresh from botanical farms in insulated floristry vans.",
    offers: ["Free customized greeting card"],
    includes: [
      "20 Red Roses",
      "White Chrysanthemums & Gypsophila",
      "Handcrafted Bamboo Basket",
    ],
    badge: "Classic Choice",
  },
  {
    id: "flower-basket-5",
    slug: "20-white-pink-roses-gypsophilla-bamboo-basket",
    name: "White pink roses with gypsophila arranged in bamboo basket",
    price: 1100,
    category: "flower",
    categoryLabel: "Flowers",
    basketType: "bamboo",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647363/occasions/products/flower-basket/flower-basket-20-white-pink-roses-bamboo-basket.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647365/occasions/products/flower-basket/flower-basket-side-view-20-white-pink-roses-bamboo-basket-image_1_top_left.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647365/occasions/products/flower-basket/flower-basket-side-view-20-white-pink-roses-bamboo-basket-image_2_top_right.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647366/occasions/products/flower-basket/flower-basket-side-view-20-white-pink-roses-bamboo-basket-image_3_bottom_left.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647366/occasions/products/flower-basket/flower-basket-side-view-20-white-pink-roses-bamboo-basket-image_4_bottom_right.png",
    ],
    rating: 4.8,
    reviewsCount: 15,
    description: "20 white and pink roses with gypsophila delicately arranged in a bamboo basket.",
    deliveryInfo: "Delivered fresh from botanical farms in insulated floristry vans.",
    offers: ["Free customized greeting card"],
    includes: [
      "20 White & Pink Roses",
      "Gypsophila Filler",
      "Handcrafted Bamboo Basket",
    ],
    badge: "Elegant Choice",
  },
  {
    id: "flower-basket-6",
    slug: "30-white-yellow-roses-gypsophilla-premium-basket",
    name: "Mix flower one sided arrangements in white yellow combination in a premium Cane basket",
    price: 1800,
    category: "flower",
    categoryLabel: "Flowers",
    basketType: "cane",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647364/occasions/products/flower-basket/flower-basket-30-white-yellow-roses-premium-basket.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647367/occasions/products/flower-basket/flower-basket-side-view-30-white-yellow-roses-premium-basket-image_1_top_left.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647367/occasions/products/flower-basket/flower-basket-side-view-30-white-yellow-roses-premium-basket-image_2_top_right.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647367/occasions/products/flower-basket/flower-basket-side-view-30-white-yellow-roses-premium-basket-image_3_bottom_left.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647367/occasions/products/flower-basket/flower-basket-side-view-30-white-yellow-roses-premium-basket-image_4_bottom_right.jpg",
    ],
    rating: 4.9,
    reviewsCount: 18,
    description: "30 white and yellow roses with gypsophila delicately arranged in a premium quality Cane basket.",
    deliveryInfo: "Delivered fresh from botanical farms in insulated floristry vans.",
    offers: ["Free customized greeting card"],
    includes: [
      "30 White & Yellow Roses",
      "Gypsophila Filler",
      "Premium Handcrafted Cane Basket",
    ],
    badge: "Premium Choice",
  },
  {
    id: "flower-basket-7",
    slug: "mix-flower-half-ball-basket",
    name: "Mix flower half ball arrangement in a cane basket featuring 20 roses, chrysanthemum, gypsophila",
    price: 1495,
    category: "flower",
    categoryLabel: "Flowers",
    basketType: "cane",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647365/occasions/products/flower-basket/flower-basket-mix-flower-half-ball-basket.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647370/occasions/products/flower-basket/flower-basket-side-view-mix-flower-half-ball-basket-image_1_top_left.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647370/occasions/products/flower-basket/flower-basket-side-view-mix-flower-half-ball-basket-image_2_top_right.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647371/occasions/products/flower-basket/flower-basket-side-view-mix-flower-half-ball-basket-image_3_bottom_left.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647371/occasions/products/flower-basket/flower-basket-side-view-mix-flower-half-ball-basket-image_4_bottom_right.jpg",
    ],
    rating: 4.8,
    reviewsCount: 22,
    description: "Mix flower half ball arrangement in a cane basket featuring 20 roses, chrysanthemum, and gypsophila.",
    deliveryInfo: "Delivered fresh from botanical farms in insulated floristry vans.",
    offers: ["Free customized greeting card"],
    includes: [
      "20 Assorted Roses",
      "Chrysanthemums & Gypsophila",
      "Handcrafted Cane Basket",
    ],
    badge: "Bestseller",
  },
  {
    id: "flower-basket-8",
    slug: "40-pink-white-roses-chrysanthemum-basket",
    name: "40 pink and white roses with pink Chrysanthemum & gypsophila arranged in bamboo basket",
    price: 2500,
    category: "flower",
    categoryLabel: "Flowers",
    basketType: "bamboo",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647364/occasions/products/flower-basket/flower-basket-40-pink-white-roses-chrysanthemum-basket.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647368/occasions/products/flower-basket/flower-basket-side-view-40-pink-white-roses-chrysanthemum-basket-image_1_top_left.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647368/occasions/products/flower-basket/flower-basket-side-view-40-pink-white-roses-chrysanthemum-basket-image_2_top_right.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647368/occasions/products/flower-basket/flower-basket-side-view-40-pink-white-roses-chrysanthemum-basket-image_3_bottom_left.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647368/occasions/products/flower-basket/flower-basket-side-view-40-pink-white-roses-chrysanthemum-basket-image_4_bottom_right.jpg",
    ],
    rating: 5.0,
    reviewsCount: 12,
    description: "40 pink and white roses with pink Chrysanthemum and gypsophila gracefully arranged in a bamboo basket.",
    deliveryInfo: "Delivered fresh from botanical farms in insulated floristry vans.",
    offers: ["Free customized greeting card"],
    includes: [
      "40 Pink & White Roses",
      "Pink Chrysanthemums & Gypsophila",
      "Handcrafted Bamboo Basket",
    ],
    badge: "Luxury Choice",
  },
  {
    id: "flower-basket-9",
    slug: "pink-lily-rose-carnation-round-container",
    name: "2 stem pink Lily, 20 stems roses, carnations & gypsophila arrangement in a round container",
    price: 1600,
    category: "flower",
    categoryLabel: "Flowers",
    basketType: "container",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647365/occasions/products/flower-basket/flower-basket-pink-lily-rose-carnation-round-container.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647372/occasions/products/flower-basket/flower-basket-side-view-pink-lily-rose-carnation-round-container-image_1_top_left.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647372/occasions/products/flower-basket/flower-basket-side-view-pink-lily-rose-carnation-round-container-image_2_top_right.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647372/occasions/products/flower-basket/flower-basket-side-view-pink-lily-rose-carnation-round-container-image_3_bottom_left.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647372/occasions/products/flower-basket/flower-basket-side-view-pink-lily-rose-carnation-round-container-image_4_bottom_right.jpg",
    ],
    rating: 4.8,
    reviewsCount: 14,
    description: "2 stem pink Lily, 20 stems roses, carnations, and gypsophila beautifully arranged in a premium round container.",
    deliveryInfo: "Delivered fresh from botanical farms in insulated floristry vans.",
    offers: ["Free customized greeting card"],
    includes: [
      "2 Pink Lilies",
      "20 Pink Roses & Carnations",
      "Premium Round Container",
    ],
    badge: "Elegant Choice",
  },
  {
    id: "flower-basket-10",
    slug: "asiatic-lily-peach-roses-basket",
    name: "1 stem Asiatic lily, white, pink & peach roses, chrysanthemum, gypsophila in cane basket",
    price: 1600,
    category: "flower",
    categoryLabel: "Flowers",
    basketType: "cane",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647364/occasions/products/flower-basket/flower-basket-asiatic-lily-peach-roses-basket.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647369/occasions/products/flower-basket/flower-basket-side-view-asiatic-lily-peach-roses-basket-image_1_top_left.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647369/occasions/products/flower-basket/flower-basket-side-view-asiatic-lily-peach-roses-basket-image_2_top_right.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647369/occasions/products/flower-basket/flower-basket-side-view-asiatic-lily-peach-roses-basket-image_3_bottom_left.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647369/occasions/products/flower-basket/flower-basket-side-view-asiatic-lily-peach-roses-basket-image_4_bottom_right.jpg",
    ],
    rating: 4.9,
    reviewsCount: 16,
    description: "1 stem Asiatic lily paired with beautiful white, pink, and peach roses, chrysanthemums, and gypsophila arranged in a classic cane basket.",
    deliveryInfo: "Delivered fresh from botanical farms in insulated floristry vans.",
    offers: ["Free customized greeting card"],
    includes: [
      "1 White Asiatic Lily",
      "Assorted Peach, Pink & White Roses",
      "Handcrafted Cane Basket",
    ],
    badge: "Bestseller",
  },
  {
    id: "flower-basket-11",
    slug: "40-white-yellow-roses-one-sided-basket",
    name: "40 white / yellow roses with gypsophila one sided arrangement in premium cane basket",
    price: 2299,
    category: "flower",
    categoryLabel: "Flowers",
    basketType: "cane",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647364/occasions/products/flower-basket/flower-basket-40-white-yellow-roses-one-sided-basket.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647368/occasions/products/flower-basket/flower-basket-side-view-40-white-yellow-roses-one-sided-basket-image_1_top_left.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647368/occasions/products/flower-basket/flower-basket-side-view-40-white-yellow-roses-one-sided-basket-image_2_top_right.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647369/occasions/products/flower-basket/flower-basket-side-view-40-white-yellow-roses-one-sided-basket-image_3_bottom_left.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647369/occasions/products/flower-basket/flower-basket-side-view-40-white-yellow-roses-one-sided-basket-image_4_bottom_right.jpg",
    ],
    rating: 4.9,
    reviewsCount: 19,
    description: "40 beautifully arranged white and yellow roses with gypsophila in a one-sided premium quality bamboo basket.",
    deliveryInfo: "Delivered fresh from botanical farms in insulated floristry vans.",
    offers: ["Free customized greeting card"],
    includes: [
      "40 White & Yellow Roses",
      "Gypsophila Fillers",
      "Premium Handcrafted Bamboo Basket",
    ],
    badge: "Premium Choice",
  },
  {
    id: "flower-basket-12",
    slug: "24-white-pink-roses-basket",
    name: "24 White / pink roses and gypsophila beautifully arranged in a bamboo basket",
    price: 1400,
    category: "flower",
    categoryLabel: "Flowers",
    basketType: "bamboo",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647363/occasions/products/flower-basket/flower-basket-24-white-pink-roses-basket.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647365/occasions/products/flower-basket/flower-basket-side-view-20-white-pink-roses-bamboo-basket-image_1_top_left.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647365/occasions/products/flower-basket/flower-basket-side-view-20-white-pink-roses-bamboo-basket-image_2_top_right.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647366/occasions/products/flower-basket/flower-basket-side-view-20-white-pink-roses-bamboo-basket-image_3_bottom_left.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647366/occasions/products/flower-basket/flower-basket-side-view-20-white-pink-roses-bamboo-basket-image_4_bottom_right.png",
    ],
    rating: 4.7,
    reviewsCount: 15,
    description: "24 White and pink roses and gypsophila beautifully arranged in a classic bamboo basket.",
    deliveryInfo: "Delivered fresh from botanical farms in insulated floristry vans.",
    offers: ["Free customized greeting card"],
    includes: [
      "24 White & Pink Roses",
      "Gypsophila Fillers",
      "Handcrafted Bamboo Basket",
    ],
    badge: "Bestseller",
  },
  {
    id: "flower-basket-13",
    slug: "30-white-yellow-roses-premium-basket",
    name: "30 white yellow roses with gypsophila arranged in premium cane basket",
    price: 1995,
    category: "flower",
    categoryLabel: "Flowers",
    basketType: "cane",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647364/occasions/products/flower-basket/flower-basket-30-white-yellow-roses-premium-basket-2.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647367/occasions/products/flower-basket/flower-basket-side-view-30-white-yellow-roses-premium-basket-2-image_1_top_left.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647367/occasions/products/flower-basket/flower-basket-side-view-30-white-yellow-roses-premium-basket-2-image_2_top_right.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647368/occasions/products/flower-basket/flower-basket-side-view-30-white-yellow-roses-premium-basket-2-image_3_bottom_left.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647368/occasions/products/flower-basket/flower-basket-side-view-30-white-yellow-roses-premium-basket-2-image_4_bottom_right.jpg",
    ],
    rating: 4.8,
    reviewsCount: 20,
    description: "30 white and yellow roses with gypsophila delicately arranged in a premium quality bamboo basket.",
    deliveryInfo: "Delivered fresh from botanical farms in insulated floristry vans.",
    offers: ["Free customized greeting card"],
    includes: [
      "30 White & Yellow Roses",
      "Gypsophila Fillers",
      "Premium Handcrafted Bamboo Basket",
    ],
    badge: "Premium Choice",
  },
  {
    id: "flower-basket-14",
    slug: "30-pink-10-white-roses-gypsophilla-bamboo-basket",
    name: "30 pink / 10 white roses with gypsophila arranged in bamboo basket",
    price: 2000,
    category: "flower",
    categoryLabel: "Flowers",
    basketType: "bamboo",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647364/occasions/products/flower-basket/flower-basket-30-pink-10-white-roses-bamboo-basket.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647366/occasions/products/flower-basket/flower-basket-side-view-30-pink-10-white-roses-bamboo-basket-image_1_top_left.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647366/occasions/products/flower-basket/flower-basket-side-view-30-pink-10-white-roses-bamboo-basket-image_2_top_right.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647366/occasions/products/flower-basket/flower-basket-side-view-30-pink-10-white-roses-bamboo-basket-image_3_bottom_left.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647367/occasions/products/flower-basket/flower-basket-side-view-30-pink-10-white-roses-bamboo-basket-image_4_bottom_right.png",
    ],
    rating: 4.9,
    reviewsCount: 18,
    description: "30 pink and 10 white roses with gypsophila delicately arranged in a classic bamboo basket with keepsake ribbon.",
    deliveryInfo: "Delivered fresh from botanical farms in insulated floristry vans.",
    offers: ["Free customized greeting card"],
    includes: [
      "30 Fresh Pink Roses",
      "10 Fresh White Roses",
      "Gypsophila Fillers",
      "Handcrafted Bamboo Basket",
    ],
    badge: "Bestseller",
  },

  // ==================== BOUQUET PRODUCTS (/flower-bouquets) ====================
  {
    id: "bouquet-black-velvet-roses",
    slug: "black-velvet-roses-bouquet",
    name: "Black Velvet Roses - Roses with Gypsophila",
    price: 1300,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647373/occasions/products/flower-bouquet/flower-bouquet-black-velvet-roses.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647388/occasions/products/flower-bouquet/flower-bouquet-side-view-22-01_front_view.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647389/occasions/products/flower-bouquet/flower-bouquet-side-view-22-02_side_angle.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647389/occasions/products/flower-bouquet/flower-bouquet-side-view-22-03_front_view_2.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647389/occasions/products/flower-bouquet/flower-bouquet-side-view-22-04_back_view.png",
    ],
    rating: 4.8,
    reviewsCount: 12,
    description: "20 elegant red roses with gypsophila beautifully wrapped in striking black premium paper with gold accents.",
    deliveryInfo: "Delivered fresh from botanical farms in insulated floristry vans.",
    offers: ["Free customized greeting card"],
    includes: [
      "20 Red Roses",
      "Gypsophila Fillers",
      "Premium Black & Gold Wrapping",
    ],
    badge: "Classic Choice",
  },
  {
    id: "bouquet-ivory-elegance",
    slug: "ivory-elegance",
    name: "Ivory Elegance",
    price: 1200,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647376/occasions/products/flower-bouquet/flower-bouquet-ivory-elegance-2.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647409/occasions/products/flower-bouquet/flower-bouquet-side-view-7-01_front_view.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647409/occasions/products/flower-bouquet/flower-bouquet-side-view-7-02_side_angle.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647409/occasions/products/flower-bouquet/flower-bouquet-side-view-7-03_front_view_2.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647409/occasions/products/flower-bouquet/flower-bouquet-side-view-7-04_back_view.png",
    ],
    rating: 4.9,
    reviewsCount: 20,
    description: "An elegant bouquet of pristine white roses and delicate gypsophila, carefully arranged and wrapped in a classic white and gold paper finish.",
    deliveryInfo: "Delivered fresh from botanical farms in insulated floristry vans.",
    offers: ["Free customized greeting card"],
    includes: [
      "White Roses",
      "Gypsophila Fillers",
      "Premium White & Gold Wrapping",
    ],
    badge: "New",
  },



  {
    id: "bouquet-rose-garden-bliss",
    slug: "rose-garden-bliss",
    name: "Rose Garden Bliss - 60 roses",
    price: 3600,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647380/occasions/products/flower-bouquet/flower-bouquet-rose-garden-bliss.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647399/occasions/products/flower-bouquet/flower-bouquet-side-view-38-01_front_view.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647399/occasions/products/flower-bouquet/flower-bouquet-side-view-38-02_side_angle.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647399/occasions/products/flower-bouquet/flower-bouquet-side-view-38-03_front_view_2.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647399/occasions/products/flower-bouquet/flower-bouquet-side-view-38-04_back_view.jpg",
    ],
    rating: 5.0,
    reviewsCount: 30,
    description: "A breathtaking arrangement of 60 premium mixed roses, including red, yellow, and pink blooms, meticulously hand-tied with a beautiful ribbon.",
    deliveryInfo: "Delivered fresh from botanical farms in insulated floristry vans.",
    offers: ["Free customized greeting card"],
    includes: [
      "60 Premium Mixed Roses",
      "Gypsophila Fillers",
      "Elegant Wrapping & Ribbon",
    ],
    badge: "Premium",
  },
  {
    id: "bouquet-orchid-symphony",
    slug: "orchid-symphony",
    name: "Orchid Symphony",
    price: 2000,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647377/occasions/products/flower-bouquet/flower-bouquet-orchid-symphony-3.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647412/occasions/products/flower-bouquet/flower-bouquet-side-view-four-view-lavender-orchid-bouquet.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647411/occasions/products/flower-bouquet/flower-bouquet-side-view-four-view-lavender-orchid-bouquet-1.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647412/occasions/products/flower-bouquet/flower-bouquet-side-view-four-view-lavender-orchid-bouquet-2.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647412/occasions/products/flower-bouquet/flower-bouquet-side-view-four-view-lavender-orchid-bouquet-3.png",
    ],
    rating: 4.8,
    reviewsCount: 15,
    description: "A stunning symphony of exotic purple orchids and delicate pink roses, beautifully arranged to create a lasting impression.",
    deliveryInfo: "Delivered fresh from botanical farms in insulated floristry vans.",
    offers: ["Free customized greeting card"],
    includes: [
      "Purple Orchids",
      "Pink Roses",
      "Gypsophila Fillers",
      "Premium Wrapping",
    ],
    badge: "Exotic",
  },
  {
    id: "bouquet-rose-royale",
    slug: "rose-royale",
    name: "Rose Royale",
    price: 3200,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647380/occasions/products/flower-bouquet/flower-bouquet-rose-royale.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647397/occasions/products/flower-bouquet/flower-bouquet-side-view-35-01_front_view.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647397/occasions/products/flower-bouquet/flower-bouquet-side-view-35-02_side_angle.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647397/occasions/products/flower-bouquet/flower-bouquet-side-view-35-03_front_view_2.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647398/occasions/products/flower-bouquet/flower-bouquet-side-view-35-04_back_view.png",
    ],
    rating: 4.9,
    reviewsCount: 18,
    description: "A spectacular royal arrangement featuring premium red and white roses, beautifully bound with a crimson ribbon.",
    deliveryInfo: "Delivered fresh from botanical farms in insulated floristry vans.",
    offers: ["Free customized greeting card"],
    includes: [
      "Premium Red Roses",
      "Premium White Roses",
      "Gypsophila Fillers",
      "Elegant Red Ribbon",
    ],
    badge: "Premium",
  },
  {
    id: "bouquet-pink-and-pearl",
    slug: "pink-and-pearl",
    name: "Pink & Pearl",
    price: 2600,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647378/occasions/products/flower-bouquet/flower-bouquet-pink-and-pearl.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647404/occasions/products/flower-bouquet/flower-bouquet-side-view-46-01_front_view.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647404/occasions/products/flower-bouquet/flower-bouquet-side-view-46-02_side_angle.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647405/occasions/products/flower-bouquet/flower-bouquet-side-view-46-03_front_view_2.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647405/occasions/products/flower-bouquet/flower-bouquet-side-view-46-04_back_view.jpg",
    ],
    rating: 4.9,
    reviewsCount: 18,
    description: "An elegant arrangement of pure white and soft pink roses, beautifully wrapped in soft cream paper with a pink ribbon bow.",
    deliveryInfo: "Delivered fresh from botanical farms in insulated floristry vans.",
    offers: ["Free customized greeting card"],
    includes: [
      "White Roses",
      "Pink Roses",
      "Gypsophila Fillers",
    ],
    badge: "Bestseller",
  },
  {
    id: "bouquet-sunshine-pink-charm",
    slug: "sunshine-pink-charm-bouquet",
    name: "Sunshine & Pink Charm Bouquet",
    price: 1350,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647413/occasions/products/flower-bouquet/flower-bouquet-sunshine-pink-charm-bouquet.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647407/occasions/products/flower-bouquet/flower-bouquet-side-view-49-whatsapp-image-2026-10-26-at-12-06-14-pm.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647406/occasions/products/flower-bouquet/flower-bouquet-side-view-49-whatsapp-image-2026-10-26-at-12-06-14-pm-1.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647406/occasions/products/flower-bouquet/flower-bouquet-side-view-49-whatsapp-image-2026-10-26-at-12-06-14-pm-2.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647407/occasions/products/flower-bouquet/flower-bouquet-side-view-49-whatsapp-image-2026-10-26-at-12-06-14-pm-3.jpg",
    ],
    rating: 4.9,
    reviewsCount: 19,
    description: "A joyful celebration bouquet blending a striking golden sunflower, bright pink gerberas, and purple micro-blooms cushioned in airy clouds of white gypsophila, presented in gold-edged designer wrapping.",
    deliveryInfo: "Delivered fresh from botanical farms in insulated floristry vans.",
    offers: ["Free customized greeting card"],
    includes: [
      "Sunflowers",
      "Pink Gerberas",
      "Purple Statice & Aster",
      "White Gypsophila",
      "Golden Ribbon Bow",
    ],
    badge: "Popular",
  },
  {
    id: "bouquet-golden-bloom-luxury",
    slug: "golden-bloom-luxury-bouquet",
    name: "Golden Bloom Luxury Bouquet",
    price: 2000,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647375/occasions/products/flower-bouquet/flower-bouquet-golden-bloom-luxury-bouquet.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647406/occasions/products/flower-bouquet/flower-bouquet-side-view-48-04_front_angle.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647405/occasions/products/flower-bouquet/flower-bouquet-side-view-48-01_side_angle.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647406/occasions/products/flower-bouquet/flower-bouquet-side-view-48-02_side_view.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647406/occasions/products/flower-bouquet/flower-bouquet-side-view-48-03_close_up.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647375/occasions/products/flower-bouquet/flower-bouquet-golden-bloom-luxury-bouquet.jpg",
    ],
    rating: 4.9,
    reviewsCount: 28,
    description: "A grand, opulent arrangement of blooming golden sunflowers complemented by exotic purple floral accents and fresh emerald greenery. Beautifully styled in crisp gold-edged designer wrapping and finished with a lavish satin bow.",
    deliveryInfo: "Delivered fresh from botanical farms in insulated floristry vans.",
    offers: ["Free customized greeting card"],
    includes: [
      "Sunflowers",
      "Purple Statice Accents",
      "Emerald Foliage",
      "Golden Ribbon Bow",
    ],
    badge: "Luxury Choice",
  },
  {
    id: "bouquet-sunflower-serenade",
    slug: "sunflower-serenade",
    name: "Sunflower Serenade",
    price: 800,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647413/occasions/products/flower-bouquet/flower-bouquet-sunflower-bouquet-with-ribbon-tag.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647408/occasions/products/flower-bouquet/flower-bouquet-side-view-50-sunflower_bouquet_front_view.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647408/occasions/products/flower-bouquet/flower-bouquet-side-view-50-sunflower_bouquet_three_quarter_view.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647408/occasions/products/flower-bouquet/flower-bouquet-side-view-50-sunflower_bouquet_side_view.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647408/occasions/products/flower-bouquet/flower-bouquet-side-view-50-sunflower_bouquet_back_view.png",
    ],
    rating: 4.9,
    reviewsCount: 22,
    description: "A radiant sunflower bouquet showcasing bold golden blooms and lush greenery, enveloped in layered ivory wrap with a flowing yellow satin ribbon and keepsake gift tag.",
    deliveryInfo: "Delivered fresh from botanical farms in insulated floristry vans.",
    offers: ["Free customized greeting card"],
    includes: [
      "Sunflowers",
      "Fresh Ruscus Leaves",
      "Yellow Ribbon & Tag",
    ],
    badge: "Bestseller",
  },
  {
    id: "bouquet-sunshine-orchids",
    slug: "sunshine-orchids",
    name: "Sunshine & Orchids",
    price: 1200,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647413/occasions/products/flower-bouquet/flower-bouquet-sunshine-orchids.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647392/occasions/products/flower-bouquet/flower-bouquet-side-view-28-01_front_view.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647392/occasions/products/flower-bouquet/flower-bouquet-side-view-28-02_side_angle.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647393/occasions/products/flower-bouquet/flower-bouquet-side-view-28-03_front_view_2.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647393/occasions/products/flower-bouquet/flower-bouquet-side-view-28-04_back_view.png",
    ],
    rating: 4.9,
    reviewsCount: 14,
    description: "A vibrant arrangement featuring bright sunflowers, striking purple orchids, and delicate gypsophila, beautifully wrapped in white and soft pink paper with a matching ribbon.",
    deliveryInfo: "Delivered fresh from botanical farms in insulated floristry vans.",
    offers: ["Free customized greeting card"],
    includes: [
      "Sunflowers",
      "Purple Orchids",
      "Gypsophila Fillers",
    ],
    badge: "New",
  },


  {
    id: "bouquet-golden-blush",
    slug: "golden-blush-orchid-rose",
    name: "Golden Blush Orchid Rose Bouquet",
    price: 1200,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647376/occasions/products/flower-bouquet/flower-bouquet-golden-blush-orchid-rose.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647381/occasions/products/flower-bouquet/flower-bouquet-side-view-10-01_front_view.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647381/occasions/products/flower-bouquet/flower-bouquet-side-view-10-02_side_angle.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647381/occasions/products/flower-bouquet/flower-bouquet-side-view-10-03_front_view_2.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647381/occasions/products/flower-bouquet/flower-bouquet-side-view-10-04_back_view.png",
    ],
    rating: 4.9,
    reviewsCount: 16,
    description: "An elegant arrangement of red and pink roses alongside stunning purple orchids and delicate gypsophila, wrapped beautifully in golden paper and tied with a red ribbon.",
    deliveryInfo: "Delivered fresh from botanical farms in insulated floristry vans.",
    offers: ["Free customized greeting card"],
    includes: [
      "Red and Pink Roses",
      "Purple Orchids",
      "Gypsophila Fillers",
    ],
    badge: "New",
  },
  {
    id: "bouquet-golden-aura",
    slug: "golden-aura",
    name: "Golden Aura",
    price: 1100,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647375/occasions/products/flower-bouquet/flower-bouquet-golden-aura.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647381/occasions/products/flower-bouquet/flower-bouquet-side-view-11-01_front_view.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647381/occasions/products/flower-bouquet/flower-bouquet-side-view-11-02_side_angle.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647382/occasions/products/flower-bouquet/flower-bouquet-side-view-11-03_front_view_2.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647382/occasions/products/flower-bouquet/flower-bouquet-side-view-11-04_back_view.png",
    ],
    rating: 4.8,
    reviewsCount: 15,
    description: "A bright and cheerful bouquet featuring beautiful yellow and white roses, gracefully wrapped in golden paper and finished with a rustic burlap tie.",
    deliveryInfo: "Delivered fresh from botanical farms in insulated floristry vans.",
    offers: ["Free customized greeting card"],
    includes: [
      "Yellow Roses",
      "White Roses",
      "Gypsophila Fillers",
    ],
    badge: "New",
  },
  {
    id: "bouquet-blush-royale",
    slug: "blush-royale",
    name: "Blush Royale Rose Bouquet",
    price: 1200,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647374/occasions/products/flower-bouquet/flower-bouquet-blush-royale.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647385/occasions/products/flower-bouquet/flower-bouquet-side-view-17-01_front_view.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647385/occasions/products/flower-bouquet/flower-bouquet-side-view-17-02_side_angle.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647385/occasions/products/flower-bouquet/flower-bouquet-side-view-17-03_front_view_2.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647385/occasions/products/flower-bouquet/flower-bouquet-side-view-17-04_back_view.png",
    ],
    rating: 4.9,
    reviewsCount: 18,
    description: "A breathtaking assortment of white, pink, and red roses, carefully arranged and wrapped in elegant pale pink paper with a beautiful purple ribbon.",
    deliveryInfo: "Delivered fresh from botanical farms in insulated floristry vans.",
    offers: ["Free customized greeting card"],
    includes: [
      "White Roses",
      "Pink Roses",
      "Red Roses",
      "Premium Pink Wrapping with Purple Ribbon",
    ],
    badge: "New",
  },
  {
    id: "bouquet-passion-petals",
    slug: "passion-petals-bouquet",
    name: "Passion Petals Bouquet",
    price: 650,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647377/occasions/products/flower-bouquet/flower-bouquet-passion-petals.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647413/occasions/products/flower-bouquet/flower-bouquet-side-view-red-rose-bouquets-in-heart-printed-wraps.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647412/occasions/products/flower-bouquet/flower-bouquet-side-view-red-rose-bouquets-in-heart-printed-wraps-1.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647412/occasions/products/flower-bouquet/flower-bouquet-side-view-red-rose-bouquets-in-heart-printed-wraps-2.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647412/occasions/products/flower-bouquet/flower-bouquet-side-view-red-rose-bouquets-in-heart-printed-wraps-3.png",
    ],
    rating: 4.8,
    reviewsCount: 22,
    description: "A gorgeous bouquet of deep red roses wrapped beautifully to convey your deepest passion.",
    deliveryInfo: "Fresh morning delivery within 3 hours across Calicut.",
    offers: ["Flat 10% off with code OCCASIONS10", "Complimentary heartfelt note card"],
    includes: [
      "Fresh Red Roses",
      "Premium Wrapping",
      "Satin Ribbon Bow"
    ],
    badge: "Bestseller",
  },
  {
    id: "bouquet-snow-white",
    slug: "snow-white",
    name: "Snow White Rose Bouquet",
    price: 800,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647413/occasions/products/flower-bouquet/flower-bouquet-snow-white.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647394/occasions/products/flower-bouquet/flower-bouquet-side-view-30-01_front_view.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647394/occasions/products/flower-bouquet/flower-bouquet-side-view-30-02_side_angle.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647395/occasions/products/flower-bouquet/flower-bouquet-side-view-30-03_front_view_2.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647395/occasions/products/flower-bouquet/flower-bouquet-side-view-30-04_back_view.png",
    ],
    rating: 4.8,
    reviewsCount: 14,
    description: "A pristine collection of elegant white roses accented with lush green foliage, wrapped in soothing light blue paper and tied with a striking red ribbon.",
    deliveryInfo: "Delivered fresh from botanical farms in insulated floristry vans.",
    offers: ["Free customized greeting card"],
    includes: [
      "White Roses",
      "Green Foliage",
      "Light Blue Wrapping with Red Ribbon",
    ],
    badge: "New",
  },
  {
    id: "bouquet-rose-majesty",
    slug: "rose-majesty",
    name: "Rose Majesty",
    price: 500,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647380/occasions/products/flower-bouquet/flower-bouquet-rose-majesty.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647398/occasions/products/flower-bouquet/flower-bouquet-side-view-36-01_front_view.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647398/occasions/products/flower-bouquet/flower-bouquet-side-view-36-02_side_angle.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647398/occasions/products/flower-bouquet/flower-bouquet-side-view-36-03_front_view_2.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647398/occasions/products/flower-bouquet/flower-bouquet-side-view-36-04_back_view.png",
    ],
    rating: 4.8,
    reviewsCount: 12,
    description: "A majestic bouquet of vibrant red, white, and pink roses accented with delicate green foliage, beautifully wrapped for any special occasion.",
    deliveryInfo: "Delivered fresh from botanical farms in insulated floristry vans.",
    offers: ["Free customized greeting card"],
    includes: [
      "Red, White, and Pink Roses",
      "Gypsophila Fillers",
      "Elegant Wrapping & Ribbon",
    ],
    badge: "New",
  },
  {
    id: "bouquet-orchid-harmony",
    slug: "orchid-harmony",
    name: "Orchid Harmony",
    price: 500,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647377/occasions/products/flower-bouquet/flower-bouquet-orchid-harmony.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647387/occasions/products/flower-bouquet/flower-bouquet-side-view-2-01_front_view.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647387/occasions/products/flower-bouquet/flower-bouquet-side-view-2-02_side_angle.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647387/occasions/products/flower-bouquet/flower-bouquet-side-view-2-03_front_view_2.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647387/occasions/products/flower-bouquet/flower-bouquet-side-view-2-04_back_view.png",
    ],
    rating: 4.8,
    reviewsCount: 15,
    description: "A harmonious blend of striking purple orchids and delicate pink and white blooms, beautifully presented in an elegant wrap.",
    deliveryInfo: "Delivered fresh from botanical farms in insulated floristry vans.",
    offers: ["Free customized greeting card"],
    includes: [
      "Purple Orchids",
      "Mixed Blooms",
      "Gypsophila Fillers",
      "Elegant Wrapping",
    ],
    badge: "Exotic",
  },
  {
    id: "bouquet-eternal-blush",
    slug: "eternal-blush",
    name: "Eternal Blush",
    price: 800,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647374/occasions/products/flower-bouquet/flower-bouquet-eternal-blush.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647382/occasions/products/flower-bouquet/flower-bouquet-side-view-12-01_front_view.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647382/occasions/products/flower-bouquet/flower-bouquet-side-view-12-02_side_angle.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647382/occasions/products/flower-bouquet/flower-bouquet-side-view-12-03_front_view_2.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647382/occasions/products/flower-bouquet/flower-bouquet-side-view-12-04_back_view.png",
    ],
    rating: 4.7,
    reviewsCount: 18,
    description: "A charming bouquet featuring a delicate mix of soft pink and white roses, complemented by fresh green foliage, elegantly wrapped for a timeless touch.",
    deliveryInfo: "Delivered fresh from botanical farms in insulated floristry vans.",
    offers: ["Free customized greeting card"],
    includes: [
      "Pink and White Roses",
      "Green Foliage Fillers",
      "Elegant Wrapping & Ribbon",
    ],
    badge: "New",
  },
  {
    id: "bouquet-forever-red",
    slug: "forever-red",
    name: "Forever Red",
    price: 1200,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647375/occasions/products/flower-bouquet/flower-bouquet-forever-red.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647383/occasions/products/flower-bouquet/flower-bouquet-side-view-15-01_front_view.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647384/occasions/products/flower-bouquet/flower-bouquet-side-view-15-02_side_angle.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647384/occasions/products/flower-bouquet/flower-bouquet-side-view-15-03_front_view_2.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647384/occasions/products/flower-bouquet/flower-bouquet-side-view-15-04_back_view.png",
    ],
    rating: 4.9,
    reviewsCount: 22,
    description: "A striking bouquet of deep red roses elegantly contrasted with premium black and white wrapping, finished with a classic red ribbon.",
    deliveryInfo: "Delivered fresh from botanical farms in insulated floristry vans.",
    offers: ["Free customized greeting card"],
    includes: [
      "Red Roses",
      "Green Foliage",
      "Premium Black & White Wrapping",
      "Red Ribbon",
    ],
    badge: "Bestseller",
  },
  {
    id: "bouquet-royal-rose-romance",
    slug: "royal-rose-romance",
    name: "Royal Rose Romance - 60 red roses bunch",
    price: 4000,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647380/occasions/products/flower-bouquet/flower-bouquet-royal-rose-romance.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647397/occasions/products/flower-bouquet/flower-bouquet-side-view-34-01_front_view.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647397/occasions/products/flower-bouquet/flower-bouquet-side-view-34-02_side_angle.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647397/occasions/products/flower-bouquet/flower-bouquet-side-view-34-03_front_view_2.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647397/occasions/products/flower-bouquet/flower-bouquet-side-view-34-04_back_view.png",
    ],
    rating: 5.0,
    reviewsCount: 35,
    description: "An extravagant bunch of 60 premium red roses and delicate gypsophila, meticulously arranged and wrapped in elegant off-white paper with a red ribbon.",
    deliveryInfo: "Delivered fresh from botanical farms in insulated floristry vans.",
    offers: ["Free customized greeting card"],
    includes: [
      "60 Red Roses",
      "Gypsophila Fillers",
      "Off-White Paper Wrapping",
      "Red Satin Ribbon",
    ],
    badge: "Premium",
  },
  {
    id: "bouquet-ruby-romance",
    slug: "ruby-romance",
    name: "Ruby Romance",
    price: 900,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647380/occasions/products/flower-bouquet/flower-bouquet-ruby-romance.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647396/occasions/products/flower-bouquet/flower-bouquet-side-view-33-01_front_view.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647396/occasions/products/flower-bouquet/flower-bouquet-side-view-33-02_side_angle.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647396/occasions/products/flower-bouquet/flower-bouquet-side-view-33-03_front_view_2.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647396/occasions/products/flower-bouquet/flower-bouquet-side-view-33-04_back_view.png",
    ],
    rating: 4.8,
    reviewsCount: 20,
    description: "A beautiful expression of love featuring vibrant red roses and lush green foliage, elegantly wrapped in soft paper.",
    deliveryInfo: "Delivered fresh from botanical farms in insulated floristry vans.",
    offers: ["Free customized greeting card"],
    includes: [
      "Red Roses",
      "Green Foliage",
      "Elegant Wrapping",
    ],
    badge: "New",
  },
  {
    id: "bouquet-orchid-fantasy",
    slug: "orchid-fantasy",
    name: "Orchid Fantasy",
    price: 1100,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647377/occasions/products/flower-bouquet/flower-bouquet-orchid-fantasy.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647389/occasions/products/flower-bouquet/flower-bouquet-side-view-23-01_front_view.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647389/occasions/products/flower-bouquet/flower-bouquet-side-view-23-02_side_angle.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647389/occasions/products/flower-bouquet/flower-bouquet-side-view-23-03_front_view_2.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647390/occasions/products/flower-bouquet/flower-bouquet-side-view-23-04_back_view.png",
    ],
    rating: 4.8,
    reviewsCount: 15,
    description: "A mesmerizing fantasy of purple orchids and soft pink roses, beautifully arranged and wrapped in elegant pink paper to create a dreamy look.",
    deliveryInfo: "Delivered fresh from botanical farms in insulated floristry vans.",
    offers: ["Free customized greeting card"],
    includes: [
      "Purple Orchids",
      "Pink Roses",
      "Gypsophila Fillers",
      "Pink Paper Wrapping",
    ],
    badge: "Exotic",
  },
  {
    id: "bouquet-crimson-bloom",
    slug: "crimson-bloom",
    name: "Crimson Bloom - 40 roses with gypsophila",
    price: 2000,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647374/occasions/products/flower-bouquet/flower-bouquet-crimson-bloom.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647388/occasions/products/flower-bouquet/flower-bouquet-side-view-21-01_front_view.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647388/occasions/products/flower-bouquet/flower-bouquet-side-view-21-02_side_angle.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647388/occasions/products/flower-bouquet/flower-bouquet-side-view-21-03_front_view_2.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647388/occasions/products/flower-bouquet/flower-bouquet-side-view-21-04_back_view.png",
    ],
    rating: 4.9,
    reviewsCount: 25,
    description: "A breathtaking bunch of 40 fresh red roses and delicate gypsophila, carefully hand-tied and beautifully wrapped in a premium red non-woven sheet paper with a matching ribbon.",
    deliveryInfo: "Delivered fresh from botanical farms in insulated floristry vans.",
    offers: ["Free customized greeting card"],
    includes: [
      "40 Red Roses",
      "Gypsophila Fillers",
      "Red Non-Woven Sheet Wrapping",
      "Red Ribbon",
    ],
    badge: "Premium",
  },
  {
    id: "bouquet-scarlet-grace",
    slug: "scarlet-grace",
    name: "Scarlet Grace",
    price: 700,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647381/occasions/products/flower-bouquet/flower-bouquet-scarlet-grace.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647395/occasions/products/flower-bouquet/flower-bouquet-side-view-31-01_front_view.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647395/occasions/products/flower-bouquet/flower-bouquet-side-view-31-02_side_angle.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647395/occasions/products/flower-bouquet/flower-bouquet-side-view-31-03_front_view_2.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647395/occasions/products/flower-bouquet/flower-bouquet-side-view-31-04_back_view.png",
    ],
    rating: 4.8,
    reviewsCount: 15,
    description: "A graceful bouquet featuring elegant red roses enveloped in pristine white paper, accented with a striking red ribbon.",
    deliveryInfo: "Delivered fresh from botanical farms in insulated floristry vans.",
    offers: ["Free customized greeting card"],
    includes: [
      "Red Roses",
      "Green Foliage Fillers",
      "White Paper Wrapping",
      "Red Ribbon",
    ],
    badge: "New",
  },
  {
    id: "bouquet-luxury-rose-medley",
    slug: "luxury-rose-medley",
    name: "Luxury Rose Medley - 80 mix colour roses bunch",
    price: 5500,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647376/occasions/products/flower-bouquet/flower-bouquet-luxury-rose-medley.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647408/occasions/products/flower-bouquet/flower-bouquet-side-view-6-01_front_view.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647408/occasions/products/flower-bouquet/flower-bouquet-side-view-6-02_side_angle.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647409/occasions/products/flower-bouquet/flower-bouquet-side-view-6-03_front_view_2.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647409/occasions/products/flower-bouquet/flower-bouquet-side-view-6-04_back_view.png",
    ],
    rating: 5.0,
    reviewsCount: 42,
    description: "An extravagant and colorful medley of 80 premium mixed roses, meticulously arranged to create a spectacular display of romance and elegance.",
    deliveryInfo: "Delivered fresh from botanical farms in insulated floristry vans.",
    offers: ["Free customized greeting card"],
    includes: [
      "80 Mixed Color Roses",
      "Green Foliage Fillers",
      "Premium Wrapping",
      "Elegant Ribbon",
    ],
    badge: "Luxury",
  },
  {
    id: "bouquet-pink-rose-delight",
    slug: "pink-rose-delight",
    name: "Pink Rose Delight",
    price: 350,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647378/occasions/products/flower-bouquet/flower-bouquet-pink-rose-delight.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647403/occasions/products/flower-bouquet/flower-bouquet-side-view-44-01_front_view.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647403/occasions/products/flower-bouquet/flower-bouquet-side-view-44-02_side_angle.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647404/occasions/products/flower-bouquet/flower-bouquet-side-view-44-03_front_view_2.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647404/occasions/products/flower-bouquet/flower-bouquet-side-view-44-04_back_view.jpg",
    ],
    rating: 4.7,
    reviewsCount: 10,
    description: "A delightful bunch of soft pink and red roses beautifully wrapped in a lovely pink paper, tied with a matching ribbon.",
    deliveryInfo: "Delivered fresh from botanical farms in insulated floristry vans.",
    offers: ["Free customized greeting card"],
    includes: [
      "Pink and Red Roses",
      "Green Foliage",
      "Pink Paper Wrapping",
      "Pink Ribbon",
    ],
    badge: "New",
  },
  {
    id: "bouquet-pink-serenity",
    slug: "pink-serenity",
    name: "Pink Serenity",
    price: 700,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647378/occasions/products/flower-bouquet/flower-bouquet-pink-serenity.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647402/occasions/products/flower-bouquet/flower-bouquet-side-view-42-01_front_view.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647402/occasions/products/flower-bouquet/flower-bouquet-side-view-42-02_side_angle.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647402/occasions/products/flower-bouquet/flower-bouquet-side-view-42-03_front_view_2.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647403/occasions/products/flower-bouquet/flower-bouquet-side-view-42-04_back_view.jpg",
    ],
    rating: 4.8,
    reviewsCount: 18,
    description: "A serene and elegant arrangement of fresh pink roses intertwined with delicate gypsophila, presented in a premium pink wrap.",
    deliveryInfo: "Delivered fresh from botanical farms in insulated floristry vans.",
    offers: ["Free customized greeting card"],
    includes: [
      "Pink Roses",
      "Gypsophila Fillers",
      "Premium Pink Wrapping",
      "Pink Satin Ribbon",
    ],
    badge: "Bestseller",
  },
  {
    id: "bouquet-eternal-ivory",
    slug: "eternal-ivory",
    name: "Eternal Ivory",
    price: 500,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647374/occasions/products/flower-bouquet/flower-bouquet-eternal-ivory.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647383/occasions/products/flower-bouquet/flower-bouquet-side-view-13-01_front_view.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647383/occasions/products/flower-bouquet/flower-bouquet-side-view-13-02_side_angle.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647383/occasions/products/flower-bouquet/flower-bouquet-side-view-13-03_front_view_2.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647383/occasions/products/flower-bouquet/flower-bouquet-side-view-13-04_back_view.png",
    ],
    rating: 4.8,
    reviewsCount: 12,
    description: "A sophisticated arrangement of pure white roses and lush green foliage, elegantly wrapped in white paper with striking black accents.",
    deliveryInfo: "Delivered fresh from botanical farms in insulated floristry vans.",
    offers: ["Free customized greeting card"],
    includes: [
      "White Roses",
      "Green Foliage",
      "White Paper Wrapping with Black Borders",
      "Black Ribbon",
    ],
    badge: "Elegant",
  },
  {
    id: "bouquet-yellow-blossom",
    slug: "yellow-blossom",
    name: "Yellow Blossom",
    price: 700,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647414/occasions/products/flower-bouquet/flower-bouquet-yellow-blossom.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647390/occasions/products/flower-bouquet/flower-bouquet-side-view-24-01_front_view.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647390/occasions/products/flower-bouquet/flower-bouquet-side-view-24-02_side_angle.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647390/occasions/products/flower-bouquet/flower-bouquet-side-view-24-03_front_view_2.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647390/occasions/products/flower-bouquet/flower-bouquet-side-view-24-04_back_view.png",
    ],
    rating: 4.8,
    reviewsCount: 16,
    description: "A bright and cheerful bouquet of vibrant yellow roses, perfectly complemented by green foliage and wrapped in beautiful purple paper.",
    deliveryInfo: "Delivered fresh from botanical farms in insulated floristry vans.",
    offers: ["Free customized greeting card"],
    includes: [
      "Yellow Roses",
      "Green Foliage",
      "Purple Paper Wrapping",
      "Gold Ribbon",
    ],
    badge: "New",
  },
  {
    id: "bouquet-blush-serenity",
    slug: "blush-serenity-bouquet",
    name: "Blush Serenity Bouquet - 20 white, pink roses with gypsophila",
    price: 1400,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647374/occasions/products/flower-bouquet/flower-bouquet-blush-serenity-bouquet.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647385/occasions/products/flower-bouquet/flower-bouquet-side-view-18-01_front_view.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647385/occasions/products/flower-bouquet/flower-bouquet-side-view-18-02_side_angle.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647386/occasions/products/flower-bouquet/flower-bouquet-side-view-18-03_front_view_2.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647386/occasions/products/flower-bouquet/flower-bouquet-side-view-18-04_back_view.png",
    ],
    rating: 4.8,
    reviewsCount: 18,
    description: "A calming bunch of 20 soft pink and white roses perfectly interspersed with delicate gypsophila, carefully wrapped in elegant pink paper.",
    deliveryInfo: "Delivered fresh from botanical farms in insulated floristry vans.",
    offers: ["Free customized greeting card"],
    includes: [
      "20 White and Pink Roses",
      "Gypsophila Fillers",
      "Pink Paper Wrapping",
      "Matching Ribbon",
    ],
    badge: "Premium",
  },
  {
    id: "bouquet-sunlit-elegance",
    slug: "sunlit-elegance",
    name: "Sunlit Elegance - 10 white/yellow roses Bunch",
    price: 650,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647413/occasions/products/flower-bouquet/flower-bouquet-sunlit-elegance.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647393/occasions/products/flower-bouquet/flower-bouquet-side-view-29-01_front_view.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647393/occasions/products/flower-bouquet/flower-bouquet-side-view-29-02_side_angle.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647393/occasions/products/flower-bouquet/flower-bouquet-side-view-29-03_front_view_2.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647394/occasions/products/flower-bouquet/flower-bouquet-side-view-29-04_back_view.png",
    ],
    rating: 4.8,
    reviewsCount: 15,
    description: "A bright and elegant bunch of 10 mixed white and yellow roses, thoughtfully arranged with green fillers and wrapped in a premium white paper with a beautiful yellow ribbon.",
    deliveryInfo: "Delivered fresh from botanical farms in insulated floristry vans.",
    offers: ["Free customized greeting card"],
    includes: [
      "10 White and Yellow Roses",
      "Green Fillers",
      "Premium White Wrapping",
      "Yellow Ribbon",
    ],
    badge: "Elegant",
  },
  {
    id: "bouquet-ocean-of-love",
    slug: "ocean-of-love",
    name: "Ocean of Love",
    price: 650,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647377/occasions/products/flower-bouquet/flower-bouquet-ocean-of-love.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647394/occasions/products/flower-bouquet/flower-bouquet-side-view-3-01_front_view.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647394/occasions/products/flower-bouquet/flower-bouquet-side-view-3-02_side_angle.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647394/occasions/products/flower-bouquet/flower-bouquet-side-view-3-03_front_view_2.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647394/occasions/products/flower-bouquet/flower-bouquet-side-view-3-04_back_view.png",
    ],
    rating: 4.8,
    reviewsCount: 15,
    description: "A gorgeous mix of red, pink, white, and yellow roses beautifully wrapped in a refreshing light blue paper.",
    deliveryInfo: "Fresh morning delivery within 3 hours across Calicut.",
    offers: ["Flat 10% off with code OCCASIONS10", "Complimentary heartfelt note card"],
    includes: [
      "Mixed Fresh Roses",
      "Premium Blue Wrapping",
      "White Ribbon Bow"
    ],
    badge: "Bestseller",
  },
  {
    id: "bouquet-midnight-roses",
    slug: "midnight-roses",
    name: "Midnight Roses",
    price: 500,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647377/occasions/products/flower-bouquet/flower-bouquet-midnight-roses.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647400/occasions/products/flower-bouquet/flower-bouquet-side-view-4-01_front_view.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647400/occasions/products/flower-bouquet/flower-bouquet-side-view-4-02_side_angle.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647401/occasions/products/flower-bouquet/flower-bouquet-side-view-4-03_front_view_2.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647401/occasions/products/flower-bouquet/flower-bouquet-side-view-4-04_back_view.png",
    ],
    rating: 4.9,
    reviewsCount: 8,
    description: "An elegant bouquet of red roses enveloped in striking black wrapping and tied with a beautiful pink ribbon.",
    deliveryInfo: "Fresh morning delivery within 3 hours across Calicut.",
    offers: ["Flat 10% off with code OCCASIONS10", "Complimentary heartfelt note card"],
    includes: [
      "Fresh Red Roses",
      "Premium Black Wrapping",
      "Pink Satin Ribbon"
    ],
    badge: "New Arrival",
  },
  {
    id: "bouquet-scarlet-dream",
    slug: "scarlet-dream",
    name: "Scarlet Dream",
    price: 800,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647380/occasions/products/flower-bouquet/flower-bouquet-scarlet-dream.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647395/occasions/products/flower-bouquet/flower-bouquet-side-view-32-01_front_view.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647395/occasions/products/flower-bouquet/flower-bouquet-side-view-32-02_side_angle.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647396/occasions/products/flower-bouquet/flower-bouquet-side-view-32-03_front_view_2.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647396/occasions/products/flower-bouquet/flower-bouquet-side-view-32-04_back_view.png",
    ],
    rating: 4.8,
    reviewsCount: 18,
    description: "A stunning bouquet of vibrant red roses beautifully accented with delicate baby's breath and wrapped in elegant red and golden dual-tone paper with a lovely red ribbon.",
    deliveryInfo: "Fresh morning delivery within 3 hours across Calicut.",
    offers: ["Flat 10% off with code OCCASIONS10", "Complimentary heartfelt note card"],
    includes: [
      "Fresh Red Roses",
      "Baby's Breath",
      "Premium Red & Gold Wrapping",
      "Red Ribbon Bow"
    ],
    badge: "New Arrival",
  },
  {
    id: "bouquet-pink-elegance",
    slug: "pink-elegance",
    name: "Pink Elegance",
    price: 350,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647378/occasions/products/flower-bouquet/flower-bouquet-pink-elegance.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647404/occasions/products/flower-bouquet/flower-bouquet-side-view-45-01_front_view.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647404/occasions/products/flower-bouquet/flower-bouquet-side-view-45-02_side_angle.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647404/occasions/products/flower-bouquet/flower-bouquet-side-view-45-03_front_view_2.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647404/occasions/products/flower-bouquet/flower-bouquet-side-view-45-04_back_view.jpg",
    ],
    rating: 4.9,
    reviewsCount: 12,
    description: "A stunning bouquet of 3 elegant red roses, beautifully arranged and wrapped in premium pink paper with a white ribbon.",
    deliveryInfo: "Fresh morning delivery within 3 hours across Calicut.",
    offers: ["Flat 10% off with code OCCASIONS10", "Complimentary heartfelt note card"],
    includes: [
      "3 Red Roses",
      "Green Fillers",
      "Premium Pink Wrapping with White Ribbon",
    ],
    badge: "New Arrival",
  },
  {
    id: "bouquet-red-rose-charm",
    slug: "red-rose-charm",
    name: "Red Rose Charm",
    price: 550,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647379/occasions/products/flower-bouquet/flower-bouquet-red-rose-charm.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647398/occasions/products/flower-bouquet/flower-bouquet-side-view-37-01_front_view.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647398/occasions/products/flower-bouquet/flower-bouquet-side-view-37-02_side_angle.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647398/occasions/products/flower-bouquet/flower-bouquet-side-view-37-03_front_view_2.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647399/occasions/products/flower-bouquet/flower-bouquet-side-view-37-04_back_view.png",
    ],
    rating: 4.8,
    reviewsCount: 16,
    description: "A delightful bunch of 6 fresh red roses accented with delicate baby's breath, beautifully wrapped in white and vibrant red dual-tone paper with an elegant patterned ribbon.",
    deliveryInfo: "Fresh morning delivery within 3 hours across Calicut.",
    offers: ["Flat 10% off with code OCCASIONS10", "Complimentary heartfelt note card"],
    includes: [
      "6 Red Roses",
      "Baby's Breath",
      "Green Fillers",
      "Dual Red & White Wrapping Paper",
      "Decorative Ribbon Bow",
    ],
    badge: "New Arrival",
  },
  {
    id: "bouquet-sweetheart-rose",
    slug: "sweetheart-rose-bouquet",
    name: "Sweetheart Rose Bouquet",
    price: 450,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647414/occasions/products/flower-bouquet/flower-bouquet-sweetheart-rose-bouquet.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647392/occasions/products/flower-bouquet/flower-bouquet-side-view-27-01_front_view.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647392/occasions/products/flower-bouquet/flower-bouquet-side-view-27-02_side_angle.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647392/occasions/products/flower-bouquet/flower-bouquet-side-view-27-03_front_view_2.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647392/occasions/products/flower-bouquet/flower-bouquet-side-view-27-04_back_view.png",
    ],
    rating: 4.9,
    reviewsCount: 14,
    description: "A romantic bouquet of 5 fresh red roses with delicate baby's breath, wrapped in elegant white heart-print paper with a vibrant red satin ribbon.",
    deliveryInfo: "Fresh morning delivery within 3 hours across Calicut.",
    offers: ["Flat 10% off with code OCCASIONS10", "Complimentary heartfelt note card"],
    includes: [
      "5 Red Roses",
      "Baby's Breath",
      "Green Fillers",
      "Heart-Print White Wrapping Paper",
      "Red Satin Ribbon Bow",
    ],
    badge: "New Arrival",
  },
  {
    id: "bouquet-blue-sky-romance",
    slug: "blue-sky-romance",
    name: "Blue Sky Romance",
    price: 1100,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647374/occasions/products/flower-bouquet/flower-bouquet-blue-sky-romance.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647384/occasions/products/flower-bouquet/flower-bouquet-side-view-16-01_front_view.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647384/occasions/products/flower-bouquet/flower-bouquet-side-view-16-02_side_angle.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647384/occasions/products/flower-bouquet/flower-bouquet-side-view-16-03_front_view_2.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647385/occasions/products/flower-bouquet/flower-bouquet-side-view-16-04_back_view.png",
    ],
    rating: 4.9,
    reviewsCount: 18,
    description: "A vibrant arrangement of mixed red, yellow, pink, and blush roses, wrapped in premium sky-blue origami paper with an iridescent ribbon tie.",
    deliveryInfo: "Fresh morning delivery within 3 hours across Calicut.",
    offers: ["Flat 10% off with code OCCASIONS10", "Complimentary heartfelt note card"],
    includes: [
      "Assorted Premium Roses (Red, Yellow, Pink & White)",
      "Green Fillers",
      "Sky-Blue Multi-layer Origami Paper",
      "Iridescent Wrap Ribbon Tie",
    ],
    badge: "New Arrival",
  },
  {
    id: "bouquet-purple-bliss",
    slug: "purple-bliss",
    name: "Purple Bliss",
    price: 1100,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647378/occasions/products/flower-bouquet/flower-bouquet-purple-bliss.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647401/occasions/products/flower-bouquet/flower-bouquet-side-view-41-01_front_view.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647402/occasions/products/flower-bouquet/flower-bouquet-side-view-41-02_side_angle.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647402/occasions/products/flower-bouquet/flower-bouquet-side-view-41-03_front_view_2.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647402/occasions/products/flower-bouquet/flower-bouquet-side-view-41-04_back_view.jpg",
    ],
    rating: 4.9,
    reviewsCount: 16,
    description: "An exquisite bouquet of vibrant purple dendrobium orchids with lush greenery, gracefully wrapped in elegant white tissue paper and finished with a lovely pink ribbon bow.",
    deliveryInfo: "Fresh morning delivery within 3 hours across Calicut.",
    offers: ["Flat 10% off with code OCCASIONS10", "Complimentary heartfelt note card"],
    includes: [
      "Fresh Purple Dendrobium Orchids",
      "Green Fillers & Foliage",
      "Premium White Tissue Paper Wrap",
      "Curled Pink Ribbon Bow",
    ],
    badge: "New Arrival",
  },
  {
    id: "bouquet-three-shades-of-love",
    slug: "three-shades-of-love",
    name: "Three Shades of Love",
    price: 1600,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647414/occasions/products/flower-bouquet/flower-bouquet-three-shades-of-love.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647391/occasions/products/flower-bouquet/flower-bouquet-side-view-26-01_front_view.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647391/occasions/products/flower-bouquet/flower-bouquet-side-view-26-02_side_angle.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647391/occasions/products/flower-bouquet/flower-bouquet-side-view-26-03_front_view_2.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647391/occasions/products/flower-bouquet/flower-bouquet-side-view-26-04_back_view.png",
    ],
    rating: 5.0,
    reviewsCount: 22,
    description: "A grand and opulent arrangement of fresh roses in three romantic hues—velvety red, soft blush pink, and vibrant sunny yellow—ringed by a cloud of delicate gypsophila in a modern black-trimmed white wrap.",
    deliveryInfo: "Fresh morning delivery within 3 hours across Calicut.",
    offers: ["Flat 10% off with code OCCASIONS10", "Complimentary heartfelt note card"],
    includes: [
      "Mixed Fresh Roses (Red, Blush Pink & Sunny Yellow)",
      "Abundant White Gypsophila (Baby's Breath)",
      "Lush Green Fillers",
      "Modern Black-Trimmed White Paper Wrap",
      "Deep Red Satin Ribbon Bow",
    ],
    badge: "Bestseller",
  },
  {
    id: "bouquet-majestic-purple-blooms",
    slug: "majestic-purple-blooms",
    name: "Majestic Purple Blooms",
    price: 2000,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647377/occasions/products/flower-bouquet/flower-bouquet-majestic-purple-blooms.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647407/occasions/products/flower-bouquet/flower-bouquet-side-view-5-01_front_view.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647407/occasions/products/flower-bouquet/flower-bouquet-side-view-5-02_side_angle.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647407/occasions/products/flower-bouquet/flower-bouquet-side-view-5-03_front_view_2.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647407/occasions/products/flower-bouquet/flower-bouquet-side-view-5-04_back_view.png",
    ],
    rating: 4.9,
    reviewsCount: 20,
    description: "An opulent sheeve bouquet of 25 fresh exotic purple orchids crowned with delicate baby's breath, enveloped in premium patterned wrapping with an elegant dual-tone ribbon bow.",
    deliveryInfo: "Fresh morning delivery within 3 hours across Calicut.",
    offers: ["Flat 10% off with code OCCASIONS10", "Complimentary heartfelt note card"],
    includes: [
      "25 Fresh Purple Dendrobium Orchids",
      "Delicate White Gypsophila (Baby's Breath)",
      "Green Foliage Fillers",
      "Patterned Coral & Burgundy Sheeve Paper",
      "Dual-Tone Satin Ribbon Bow",
    ],
    badge: "Premium",
  },
  {
    id: "bouquet-golden-snow-white",
    slug: "golden-snow-white-bouquet",
    name: "Golden Snow White Bouquet",
    price: 900,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647375/occasions/products/flower-bouquet/flower-bouquet-golden-snow-white.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647410/occasions/products/flower-bouquet/flower-bouquet-side-view-9-01_front_view.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647410/occasions/products/flower-bouquet/flower-bouquet-side-view-9-02_side_angle.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647410/occasions/products/flower-bouquet/flower-bouquet-side-view-9-03_front_view_2.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647411/occasions/products/flower-bouquet/flower-bouquet-side-view-9-04_back_view.png",
    ],
    rating: 4.8,
    reviewsCount: 15,
    description: "An elegant bouquet of fresh snow-white chrysanthemums and delicate baby's breath, beautifully wrapped in metallic gold and white origami paper with a shiny golden ribbon.",
    deliveryInfo: "Fresh morning delivery within 3 hours across Calicut.",
    offers: ["Flat 10% off with code OCCASIONS10", "Complimentary heartfelt note card"],
    includes: [
      "Fresh Snow-White Chrysanthemums",
      "Delicate White Gypsophila (Baby's Breath)",
      "Green Fillers",
      "Dual-Tone Metallic Gold & White Origami Wrap",
      "Golden Satin Ribbon Bow",
    ],
    badge: "New Arrival",
  },
  {
    id: "bouquet-purple-orchid-birthday-bliss",
    slug: "purple-orchid-birthday-bliss-bouquet",
    name: "Purple Orchid Birthday Bliss Bouquet",
    price: 700,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647379/occasions/products/flower-bouquet/flower-bouquet-purple-orchid-birthday-bliss.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647401/occasions/products/flower-bouquet/flower-bouquet-side-view-40-01_front_view.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647401/occasions/products/flower-bouquet/flower-bouquet-side-view-40-02_side_angle.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647401/occasions/products/flower-bouquet/flower-bouquet-side-view-40-03_front_view_2.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647401/occasions/products/flower-bouquet/flower-bouquet-side-view-40-04_back_view.png",
    ],
    rating: 4.9,
    reviewsCount: 18,
    description:
      "A celebratory bunch of fresh purple dendrobium orchids wrapped in scalloped baby-blue paper with white tulle trim, satin blue bow, and a Happy Birthday keepsake card.",
    deliveryInfo: "Fresh morning delivery within 3 hours across Calicut.",
    offers: ["Flat 10% off with code OCCASIONS10", "Complimentary heartfelt note card"],
    includes: [
      "Fresh Purple Dendrobium Orchids",
      "Green Orchid Buds & Stems",
      "Scalloped Baby-Blue Wrap with White Tulle",
      "Satin Blue Ribbon Bow",
      "Happy Birthday Keepsake Card",
    ],
    badge: "Birthday Special",
  },
  {
    id: "bouquet-golden-white-carnation-elegance",
    slug: "golden-white-carnation-elegance-bouquet",
    name: "Golden White Carnation Elegance Bouquet",
    price: 800,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647376/occasions/products/flower-bouquet/flower-bouquet-golden-white-carnation.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647409/occasions/products/flower-bouquet/flower-bouquet-side-view-8-01_front_view.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647410/occasions/products/flower-bouquet/flower-bouquet-side-view-8-02_side_angle.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647410/occasions/products/flower-bouquet/flower-bouquet-side-view-8-03_front_view_2.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647410/occasions/products/flower-bouquet/flower-bouquet-side-view-8-04_back_view.png",
    ],
    rating: 4.9,
    reviewsCount: 19,
    description:
      "A timeless bouquet of pristine white carnations and delicate baby's breath nestled in lush greenery, wrapped in golden-kraft origami paper with a white ribbon bow and birthday card.",
    deliveryInfo: "Fresh morning delivery within 3 hours across Calicut.",
    offers: ["Flat 10% off with code OCCASIONS10", "Complimentary heartfelt note card"],
    includes: [
      "Fresh White Carnations",
      "Delicate White Gypsophila (Baby's Breath)",
      "Lush Dark Green Italian Ruscus & Foliage",
      "Golden-Kraft Origami Wrap",
      "Glossy White Ribbon Bow",
      "Happy Birthday Keepsake Card",
    ],
    badge: "Birthday Special",
  },
  {
    id: "bouquet-forever-love-rose",
    slug: "forever-love-rose-bouquet",
    name: "Forever Love Rose Bouquet",
    price: 900,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647374/occasions/products/flower-bouquet/flower-bouquet-forever-love-rose.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647383/occasions/products/flower-bouquet/flower-bouquet-side-view-14-01_front_view.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647383/occasions/products/flower-bouquet/flower-bouquet-side-view-14-02_side_angle.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647383/occasions/products/flower-bouquet/flower-bouquet-side-view-14-03_front_view_2.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647383/occasions/products/flower-bouquet/flower-bouquet-side-view-14-04_back_view.png",
    ],
    rating: 4.9,
    reviewsCount: 22,
    description:
      "A captivating tricolor bouquet of scarlet red roses, sunny yellow blooms, and creamy white rose buds with fresh greenery, wrapped in soft sky-blue origami paper with a white satin ribbon bow and 'MY FOREVER Love' keepsake card.",
    deliveryInfo: "Fresh morning delivery within 3 hours across Calicut.",
    offers: ["Flat 10% off with code OCCASIONS10", "Complimentary heartfelt note card"],
    includes: [
      "Handpicked Scarlet Red Roses",
      "Bright Sunny Yellow Roses",
      "Pristine White Rose Buds",
      "Fresh Green Foliage Accents",
      "Sky-Blue Textured Origami Wrap",
      "White Satin Ribbon Bow",
      "MY FOREVER Love Keepsake Card",
    ],
    badge: "Romantic Special",
  },
  {
    id: "bouquet-red-rose-birthday-bliss",
    slug: "red-rose-birthday-bliss-bouquet",
    name: "Red Rose Birthday Bliss Bouquet",
    price: 600,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647379/occasions/products/flower-bouquet/flower-bouquet-red-rose-birthday-bliss.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647400/occasions/products/flower-bouquet/flower-bouquet-side-view-39-01_front_view.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647400/occasions/products/flower-bouquet/flower-bouquet-side-view-39-02_side_angle.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647400/occasions/products/flower-bouquet/flower-bouquet-side-view-39-03_front_view_2.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647400/occasions/products/flower-bouquet/flower-bouquet-side-view-39-04_back_view.jpg",
    ],
    rating: 4.9,
    reviewsCount: 24,
    description:
      "A charming arrangement of 8 vibrant red roses with rich green leaves, wrapped in dual-tone pink and red craft paper with a white satin ribbon bow and a colorful Happy Birthday keepsake card.",
    deliveryInfo: "Fresh morning delivery within 3 hours across Calicut.",
    offers: ["Flat 10% off with code OCCASIONS10", "Complimentary heartfelt note card"],
    includes: [
      "8 Premium Red Roses",
      "Fresh Green Leaves & Foliage",
      "Dual-Tone Pink & Red Craft Wrap",
      "White Satin Ribbon Bow",
      "Happy Birthday Keepsake Card",
    ],
    badge: "Birthday Special",
  },
  {
    id: "bouquet-velvet-scarlet",
    slug: "velvet-scarlet-bouquet",
    name: "Velvet Scarlet Bouquet",
    price: 500,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647414/occasions/products/flower-bouquet/flower-bouquet-velvet-scarlet.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647390/occasions/products/flower-bouquet/flower-bouquet-side-view-25-01_front_view.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647391/occasions/products/flower-bouquet/flower-bouquet-side-view-25-02_side_angle.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647391/occasions/products/flower-bouquet/flower-bouquet-side-view-25-03_front_view_2.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647391/occasions/products/flower-bouquet/flower-bouquet-side-view-25-04_back_view.png",
    ],
    rating: 4.9,
    reviewsCount: 21,
    description:
      "A timeless half-dozen arrangement of velvety scarlet red roses paired with crisp green foliage, wrapped in rich burgundy-wine craft wrap with white textured lining and a silken white bow.",
    deliveryInfo: "Fresh morning delivery within 3 hours across Calicut.",
    offers: ["Flat 10% off with code OCCASIONS10", "Complimentary heartfelt note card"],
    includes: [
      "6 Premium Scarlet Red Roses",
      "Fresh Green Leaves & Foliage",
      "Burgundy-Wine Origami Wrap",
      "White Textured Tissue Lining",
      "Silken White Ribbon Bow",
    ],
    badge: "Classic Romance",
  },
  {
    id: "bouquet-blush-sunshine-rose",
    slug: "blush-sunshine-rose-bouquet",
    name: "Blush & Sunshine Rose Bouquet",
    price: 900,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647374/occasions/products/flower-bouquet/flower-bouquet-blush-sunshine-rose.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647386/occasions/products/flower-bouquet/flower-bouquet-side-view-19-01_front_view.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647386/occasions/products/flower-bouquet/flower-bouquet-side-view-19-02_side_angle.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647387/occasions/products/flower-bouquet/flower-bouquet-side-view-19-03_front_view_2.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647387/occasions/products/flower-bouquet/flower-bouquet-side-view-19-04_back_view.png",
    ],
    rating: 4.9,
    reviewsCount: 26,
    description:
      "A radiant symphony of vibrant hot pink, tender blush pink, sunny yellow, and pure white roses speckled with delicate gypsophila, wrapped in chic black-outlined origami paper with a glossy white ribbon bow.",
    deliveryInfo: "Fresh morning delivery within 3 hours across Calicut.",
    offers: ["Flat 10% off with code OCCASIONS10", "Complimentary heartfelt note card"],
    includes: [
      "Hot Pink & Soft Blush Roses",
      "Sunny Yellow Roses",
      "Pristine White Roses",
      "Delicate White Gypsophila (Baby's Breath)",
      "Fresh Green Leaves",
      "Korean-Style Black-Edged White Wrap",
      "Glossy White Ribbon Bow",
    ],
    badge: "Bestseller",
  },
  {
    id: "bouquet-peach-serenity",
    slug: "peach-serenity-bouquet",
    name: "Peach Serenity Bouquet",
    price: 1200,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647377/occasions/products/flower-bouquet/flower-bouquet-peach-serenity.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647405/occasions/products/flower-bouquet/flower-bouquet-side-view-47-01_front_view.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647405/occasions/products/flower-bouquet/flower-bouquet-side-view-47-02_side_angle.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647405/occasions/products/flower-bouquet/flower-bouquet-side-view-47-03_front_view_2.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647405/occasions/products/flower-bouquet/flower-bouquet-side-view-47-04_back_view.jpg",
    ],
    rating: 4.9,
    reviewsCount: 31,
    description:
      "A tranquil and dreamy bouquet of soft peach, creamy ivory, and warm champagne roses nestled in a cloud of delicate gypsophila, wrapped in romantic heart-patterned origami wrap tied with a radiant gold satin ribbon.",
    deliveryInfo: "Fresh morning delivery within 3 hours across Calicut.",
    offers: ["Flat 10% off with code OCCASIONS10", "Complimentary heartfelt note card"],
    includes: [
      "Premium Pastel Peach & Champagne Roses",
      "Pristine Cream & White Roses",
      "Delicate White Gypsophila (Baby's Breath)",
      "Fresh Garden Foliage",
      "Chic White Heart-Motif Wrap",
      "Lustrous Gold Satin Ribbon Bow",
    ],
    badge: "Pastel Elegance",
  },
  {
    id: "bouquet-brown-non-woven-pink-ribbon",
    slug: "brown-non-woven-wrapping-with-pink-ribbon",
    name: "Brown Non-Woven Wrapping with Pink Ribbon",
    price: 1600,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647374/occasions/products/flower-bouquet/flower-bouquet-brown-non-woven-pink-ribbon.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647387/occasions/products/flower-bouquet/flower-bouquet-side-view-20-01_front_view.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647387/occasions/products/flower-bouquet/flower-bouquet-side-view-20-02_side_angle.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647388/occasions/products/flower-bouquet/flower-bouquet-side-view-20-03_front_view_2.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647388/occasions/products/flower-bouquet/flower-bouquet-side-view-20-04_back_view.png",
    ],
    rating: 4.9,
    reviewsCount: 38,
    description:
      "An extravagant, vibrant arrangement of velvety red, sunny yellow, crisp white, and baby pink roses framed with lush salal greens, encased in rustic textured brown non-woven paper with soft blush lining and a delicate pink satin ribbon bow.",
    deliveryInfo: "Fresh morning delivery within 3 hours across Calicut.",
    offers: ["Flat 10% off with code OCCASIONS10", "Complimentary heartfelt note card"],
    includes: [
      "Velvety Red Roses",
      "Sunny Yellow Dutch Roses",
      "Pristine Cream & White Roses",
      "Soft Blush Pink Roses",
      "Lush Green Salal Foliage",
      "Artisanal Brown Non-Woven Craft Wrap",
      "Blush Pink Inner Tissue Lining",
      "Dainty Pink Satin Ribbon Bow",
    ],
    badge: "Artisanal Luxury",
  },
  {
    id: "bouquet-pink-roses-purple-orchids",
    slug: "pink-roses-purple-orchids-bouquet",
    name: "Pink Roses & Purple Orchids Bouquet",
    price: 1600,
    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647378/occasions/products/flower-bouquet/flower-bouquet-pink-roses-purple-orchids.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647403/occasions/products/flower-bouquet/flower-bouquet-side-view-43-01_front_view.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647403/occasions/products/flower-bouquet/flower-bouquet-side-view-43-02_side_angle.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647403/occasions/products/flower-bouquet/flower-bouquet-side-view-43-03_front_view_2.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647403/occasions/products/flower-bouquet/flower-bouquet-side-view-43-04_back_view.jpg",
    ],
    rating: 5.0,
    reviewsCount: 42,
    description:
      "An enchanting, opulent presentation of royal purple dendrobium orchids seamlessly paired with tender blush-pink roses, delicate gypsophila, and fresh emerald fern foliage, swathed in sky-blue scalloped paper with a cascading pink satin ribbon bow.",
    deliveryInfo: "Fresh morning delivery within 3 hours across Calicut.",
    offers: ["Flat 10% off with code OCCASIONS10", "Complimentary heartfelt note card"],
    includes: [
      "Royal Purple Dendrobium Orchids",
      "Soft Blush Pink Dutch Roses",
      "White Gypsophila (Baby's Breath)",
      "Emerald Green Fern & Foliage",
      "Sky Blue Origami Wrap with Scalloped Edges",
      "Silken Baby Pink Satin Ribbon Bow",
    ],
  },
  

  // ==================== CAKES PRODUCTS (/cakes) ====================

  {
    id: "cake-blue-floral",
    slug: "blue-floral-birthday-cake",
    name: "Blue Floral Birthday Cake",
    price: 1150,
    category: "cakes",
    categoryLabel: "Cakes",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647344/occasions/products/cakes/cakes-blue-floral-birthday-cake.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647347/occasions/products/cakes/cakes-side-view-1-blue-floral-birthday-cake.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647350/occasions/products/cakes/cakes-side-view-2-blue-floral-birthday-cake.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647352/occasions/products/cakes/cakes-side-view-3-blue-floral-birthday-cake.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647355/occasions/products/cakes/cakes-side-view-4-blue-floral-birthday-cake.png",
    ],
    rating: 5.0,
    reviewsCount: 118,
    description:
      "Ethereal pastel blue and cream buttercream tiers adorned with hand-piped edible floral rosettes, delicate gold leaf accents, and a festive birthday topper.",
    deliveryInfo: "Chilled temperature-controlled delivery guaranteed within Kozhikode.",
    offers: [
      "Complimentary personalized birthday card",
      "Free cake sparkler",
    ],
    includes: [
      "1kg Vanilla Blueberry Cream Cake",
      "Hand-Piped Floral Accents",
      "Bespoke Ribbon Gift Box",
    ],
    badge: "Floral Elegance",
  },
  {
    id: "cake-chocolate-amma",
    slug: "chocolate-birthday-cake-for-amma",
    name: "Chocolate Birthday Cake for Amma",
    price: 1150,
    category: "cakes",
    categoryLabel: "Cakes",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647345/occasions/products/cakes/cakes-chocolate-birthday-cake-for-amma.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647347/occasions/products/cakes/cakes-side-view-1-chocolate-birthday-cake-for-amma.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647352/occasions/products/cakes/cakes-side-view-2-chocolate-birthday-cake-for-amma.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647354/occasions/products/cakes/cakes-side-view-3-chocolate-birthday-cake-for-amma.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647357/occasions/products/cakes/cakes-side-view-4-chocolate-birthday-cake-for-amma.png",
    ],
    rating: 5.0,
    reviewsCount: 142,
    description:
      "Heartwarming chocolate celebration cake crafted especially for Amma, layered with rich Dutch truffle ganache, piped floral rosettes, fresh strawberries, and an affectionate commemorative topper.",
    deliveryInfo: "Same-day delivery across Calicut city.",
    offers: [
      "Free custom chocolate plaque with your message",
      "Complimentary birthday candle set",
    ],
    includes: [
      "1kg Dutch Truffle Chocolate Cake",
      "Fresh Ruby Strawberries",
      "Gold Amma Keepsake Topper",
    ],
    badge: "Bestseller for Mom",
  },
  {
    id: "cake-decadent-shavings",
    slug: "1kg Premium Belgium Chocolate Cake",
    name: "1kg Premium Belgium Chocolate Cake",
    price: 2300,
    category: "cakes",
    categoryLabel: "Cakes",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647345/occasions/products/cakes/cakes-decadent-chocolate-shavings-cake.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647348/occasions/products/cakes/cakes-side-view-1-decadent-chocolate-shavings-cake.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647350/occasions/products/cakes/cakes-side-view-2-decadent-chocolate-shavings-cake.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647352/occasions/products/cakes/cakes-side-view-3-decadent-chocolate-shavings-cake.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647355/occasions/products/cakes/cakes-side-view-4-decadent-chocolate-shavings-cake.png",
    ],
    rating: 4.9,
    reviewsCount: 88,
    description:
      "Layers of velvety devil's food chocolate sponge smothered in rich fudge ganache, generously crowned with cascading dark chocolate shavings and handcrafted truffles.",
    deliveryInfo: "Delivered chilled in insulated gift packaging.",
    offers: ["10% off when bundled with fresh flower bouquets"],
    includes: [
      "1kg Couverture Chocolate Gateau",
      "Dark Chocolate Shavings Crown",
      "Wooden Cutlery Set",
    ],
    badge: "Chocoholic Delight",
  },
  {
    id: "cake-chocolate-web",
    slug: "elegant-chocolate-web-cake",
    name: "Artisan Chocolate Web Drizzle Cake",
    price: 1199,
    category: "cakes",
    categoryLabel: "Cakes",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647345/occasions/products/cakes/cakes-elegant-chocolate-web-cake.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647348/occasions/products/cakes/cakes-side-view-1-elegant-chocolate-web-cake.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647350/occasions/products/cakes/cakes-side-view-2-elegant-chocolate-web-cake.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647353/occasions/products/cakes/cakes-side-view-3-elegant-chocolate-web-cake.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647355/occasions/products/cakes/cakes-side-view-4-elegant-chocolate-web-cake.png",
    ],
    rating: 4.8,
    reviewsCount: 75,
    description:
      "Striking contemporary cake featuring intricate dark chocolate spiderweb marbling drizzled over smooth vanilla-bean buttercream, presented on an artisanal pedestal.",
    deliveryInfo: "Hand-delivered with delicate care across Calicut.",
    offers: ["Free greeting card with custom wax seal"],
    includes: [
      "1kg Mocha Chocolate Layer Cake",
      "Artisan Spiderweb Glaze",
      "Gift Presentation Packaging",
    ],
    badge: "Artisan Pick",
  },
  {
    id: "cake-just-engaged",
    slug: "elegant-just-engaged-heart-cake",
    name: "Elegant Just Engaged Heart Cake",
    price: 1299,
    category: "cakes",
    categoryLabel: "Cakes",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647345/occasions/products/cakes/cakes-elegant-just-engaged-heart-cake.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647348/occasions/products/cakes/cakes-side-view-1-elegant-just-engaged-heart-cake.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647350/occasions/products/cakes/cakes-side-view-2-elegant-just-engaged-heart-cake.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647353/occasions/products/cakes/cakes-side-view-3-elegant-just-engaged-heart-cake.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647355/occasions/products/cakes/cakes-side-view-4-elegant-just-engaged-heart-cake.png",
    ],
    rating: 5.0,
    reviewsCount: 64,
    description:
      "Romantic ivory heart-shaped cake bordered with vintage Lambeth ruffled piping, pearl sprinkles, and a glistening gold 'Just Engaged' keepsake topper for your unforgettable announcement.",
    deliveryInfo: "Express 3-hour priority delivery for engagement parties.",
    offers: [
      "Includes keepsake acrylic gold topper",
      "Complimentary champagne candle",
    ],
    includes: [
      "1.2kg Red Velvet Cream Cheese Heart Cake",
      "Vintage Lambeth Ruffled Borders",
      "Luxury Satin Bow Presentation",
    ],
    badge: "Engagement Special",
  },
  {
    id: "cake-red-heart-anniversary",
    slug: "1kg Chocolate truffle cake white topping 1150",
    name: "1kg Chocolate Truffle Cake White Topping",
    price: 1150,
    category: "cakes",
    categoryLabel: "Cakes",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647346/occasions/products/cakes/cakes-elegant-red-heart-anniversary-cake.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647348/occasions/products/cakes/cakes-side-view-1-elegant-red-heart-anniversary-cake.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647351/occasions/products/cakes/cakes-side-view-2-elegant-red-heart-anniversary-cake.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647353/occasions/products/cakes/cakes-side-view-3-elegant-red-heart-anniversary-cake.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647355/occasions/products/cakes/cakes-side-view-4-elegant-red-heart-anniversary-cake.png",
    ],
    rating: 4.9,
    reviewsCount: 110,
    description:
      "Rich chocolate truffle cake layered with silky dark chocolate ganache and finished with an indulgent white chocolate topping, handcrafted for memorable anniversary and romantic celebrations.",
    deliveryInfo: "Guaranteed evening surprise delivery in Kozhikode.",
    offers: [
      "Free romantic card with wax seal",
      "Use code LOVE10 for 10% off",
    ],
    includes: [
      "1kg Chocolate Truffle Cake with White Chocolate Topping",
      "Artisanal Chocolate Garnish",
      "Signature Gift Box Presentation",
    ],
    badge: "Anniversary Special",
  },
  {
    id: "cake-evana-floral",
    slug: "evana-floral-celebration-cake",
    name: "Evana Pastel Floral Celebration Cake",
    price: 1199,
    category: "cakes",
    categoryLabel: "Cakes",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647346/occasions/products/cakes/cakes-evana-floral-celebration-cake.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647348/occasions/products/cakes/cakes-side-view-1-evana-floral-celebration-cake.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647351/occasions/products/cakes/cakes-side-view-2-evana-floral-celebration-cake.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647353/occasions/products/cakes/cakes-side-view-3-evana-floral-celebration-cake.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647356/occasions/products/cakes/cakes-side-view-4-evana-floral-celebration-cake.png",
    ],
    rating: 4.9,
    reviewsCount: 82,
    description:
      "Graceful tall tier of vanilla chiffon cake frosted in delicate blush ombre buttercream, adorned with edible wild rose petals, French pastel macarons, and golden sparkles.",
    deliveryInfo: "Cold transport courier delivery across Calicut.",
    offers: [
      "Free celebration candle box",
      "Custom piped name lettering",
    ],
    includes: [
      "1kg Vanilla Berry Chiffon Cake",
      "Fresh Edible Blooms & Macarons",
      "Designer Gift Box",
    ],
    badge: "Signature Design",
  },
  {
    id: "cake-golden-crumb",
    slug: "golden-crumb-chocolate-drizzle-cake",
    name: "1kg Special Butterscotch Cake",
    price: 1150,
    category: "cakes",
    categoryLabel: "Cakes",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647346/occasions/products/cakes/cakes-golden-crumb-chocolate-drizzle-cake.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647349/occasions/products/cakes/cakes-side-view-1-golden-crumb-chocolate-drizzle-cake.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647351/occasions/products/cakes/cakes-side-view-2-golden-crumb-chocolate-drizzle-cake.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647353/occasions/products/cakes/cakes-side-view-3-golden-crumb-chocolate-drizzle-cake.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647356/occasions/products/cakes/cakes-side-view-4-golden-crumb-chocolate-drizzle-cake.png",
    ],
    rating: 4.8,
    reviewsCount: 67,
    description:
      "Classic special butterscotch cake layered with soft caramel-infused sponge, silky whipped butterscotch cream, golden butterscotch praline crunch, and rich caramel drizzle.",
    deliveryInfo: "Available for same-day delivery across Kozhikode.",
    offers: ["Free customized message on chocolate disk"],
    includes: [
      "1kg Special Butterscotch Cake",
      "Butterscotch Cream Frosting",
      "Roasted Caramelized Praline Crunch",
    ],
    badge: "Gourmet Pick",
  },
  {
    id: "cake-lavender-amma",
    slug: "lavender-floral-happy-birthday-amma-cake",
    name: "1kg Vanilla Flavour Cake",
    price: 995,
    category: "cakes",
    categoryLabel: "Cakes",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647346/occasions/products/cakes/cakes-lavender-floral-happy-birthday-amma-cake.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647349/occasions/products/cakes/cakes-side-view-1-lavender-floral-happy-birthday-amma-cake.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647351/occasions/products/cakes/cakes-side-view-2-lavender-floral-happy-birthday-amma-cake.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647354/occasions/products/cakes/cakes-side-view-3-lavender-floral-happy-birthday-amma-cake.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647356/occasions/products/cakes/cakes-side-view-4-lavender-floral-happy-birthday-amma-cake.png",
    ],
    rating: 5.0,
    reviewsCount: 134,
    description:
      "Light and fluffy vanilla flavour cake layered with fragrant Madagascar vanilla cream frosting, delicate celebratory piping, and timeless floral charm.",
    deliveryInfo: "Same-day 3-hour delivery in Kozhikode.",
    offers: [
      "Personalized greeting message included",
      "Free birthday sparkler",
    ],
    includes: [
      "1kg Vanilla Flavour Cake",
      "Whipped Vanilla Cream Frosting",
      "Luxury Gift Box Packaging",
    ],
    badge: "Amma's Favorite",
  },
  {
    id: "cake-luxury-half-choco",
    slug: "luxury-half-chocolate-birthday-cake",
    name: "1kg Choco Vanilla Cake",
    price: 1150,
    category: "cakes",
    categoryLabel: "Cakes",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647346/occasions/products/cakes/cakes-luxury-half-chocolate-birthday-cake.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647349/occasions/products/cakes/cakes-side-view-1-luxury-half-chocolate-birthday-cake.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647351/occasions/products/cakes/cakes-side-view-2-luxury-half-chocolate-birthday-cake.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647354/occasions/products/cakes/cakes-side-view-3-luxury-half-chocolate-birthday-cake.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647356/occasions/products/cakes/cakes-side-view-4-luxury-half-chocolate-birthday-cake.png",
    ],
    rating: 4.9,
    reviewsCount: 93,
    description:
      "The ultimate dual temptation: half richly glazed in dark Belgian truffle ganache with chocolate spheres, and half enveloped in vanilla chantilly with golden birthday accents.",
    deliveryInfo: "Delivered chilled in insulated gift carrier.",
    offers: ["Free personalized cake topper"],
    includes: [
      "1.2kg Duo Chocolate & Vanilla Gateau",
      "Artisan Truffle Spheres",
      "Celebration Sparkler",
    ],
    badge: "Duo Delight",
  },
  {
    id: "cake-pastel-pink-heart",
    slug: "Pink marvel Chocolate cake 1150",
    name: "Pink Marvel Chocolate Cake",
    price: 1150,
    category: "cakes",
    categoryLabel: "Cakes",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647347/occasions/products/cakes/cakes-pastel-pink-heart-cake.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647349/occasions/products/cakes/cakes-side-view-1-pastel-pink-heart-cake.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647352/occasions/products/cakes/cakes-side-view-2-pastel-pink-heart-cake.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647354/occasions/products/cakes/cakes-side-view-3-pink-rosette-heart-cake.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647357/occasions/products/cakes/cakes-side-view-4-pastel-pink-heart-cake.png",
    ],
    rating: 4.9,
    reviewsCount: 88,
    description:
      "Dreamy baby-pink heart-shaped cake featuring intricate Victorian lace piping, delicate ribbon rosettes, and sweet raspberry vanilla compote sponge layered with cream cheese.",
    deliveryInfo: "Carefully selected and arranged; same-day delivery across Calicut.",
    offers: ["Custom retro piped lettering included"],
    includes: [
      "1kg Strawberry Raspberry Heart Cake",
      "Vintage Lambeth Ruffled Piping",
      "Luxury Keepsake Box",
    ],
    badge: "Trending Heart",
  },
  {
    id: "cake-onyx-black",
    slug: "onyx-black-celebration-cake",
    name: "Onyx Black Celebration Cake",
    price: 1199,
    category: "cakes",
    categoryLabel: "Cakes",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647347/occasions/products/cakes/cakes-onyx-black-celebration-cake.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647349/occasions/products/cakes/cakes-side-view-1-onyx-black-celebration-cake.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647352/occasions/products/cakes/cakes-side-view-2-onyx-black-celebration-cake.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647354/occasions/products/cakes/cakes-side-view-3-onyx-black-celebration-cake.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647356/occasions/products/cakes/cakes-side-view-4-onyx-black-celebration-cake.png",
    ],
    rating: 4.9,
    reviewsCount: 96,
    description:
      "Ultra-modern matte obsidian buttercream cake adorned with sleek metallic spheres, gold dust splatters, and celebratory candles. An avant-garde luxury statement for landmark celebrations and milestones.",
    deliveryInfo: "Carefully arranged for your special occasion; express 3-hour chilled delivery across Calicut.",
    offers: [
      "Free celebration candle & wooden knife",
      "Use code SWEET10 for 10% off",
    ],
    includes: [
      "1kg Dark Belgian Chocolate Sponge",
      "Hand-Rolled Metallic Spheres",
      "Premium Gold Lettering Plaque",
    ],
    badge: "Modern Luxe",
  },
  {
    id: "cake-red-velvet-gold",
    slug: "red-velvet-gold-birthday-cake",
    name: "1kg Red Velvet Cake With Topper",
    price: 1250,
    category: "cakes",
    categoryLabel: "Cakes",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647347/occasions/products/cakes/cakes-red-velvet-gold-birthday-cake.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647349/occasions/products/cakes/cakes-side-view-1-red-velvet-gold-birthday-cake.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647352/occasions/products/cakes/cakes-side-view-2-red-velvet-gold-birthday-cake.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647354/occasions/products/cakes/cakes-side-view-3-red-velvet-gold-birthday-cake.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647357/occasions/products/cakes/cakes-side-view-4-red-velvet-gold-birthday-cake.png",
    ],
    rating: 5.0,
    reviewsCount: 156,
    description:
      "Show-stopping deep ruby red velvet cake layered with Madagascar vanilla cream cheese frosting, crowned with edible 24k gold leaf and an acrylic golden Happy Birthday topper.",
    deliveryInfo: "White glove delivery across Kozhikode within 3 hours.",
    offers: [
      "Complimentary gold birthday topper included",
      "Free wax-sealed greeting card",
    ],
    includes: [
      "1.2kg Classic Red Velvet Gateau",
      "Edible Gold Leaf Accents",
      "Golden Acrylic Keepsake Topper",
    ],
    badge: "Royal Bestseller",
  },

  // ==================== SPECIAL OCCASIONS PRODUCTS (/special-occasions) ====================
  {
    id: "occ-1",
    slug: "birthday-flower-gift",
    name: "Birthday Flower Gift Set",
    price: 1199,

    category: "addons",
    categoryLabel: "Add-ons",
    addonCategory: "Gift Sets",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647420/occasions/branding/occasion-birthday.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647420/occasions/branding/occasion-birthday.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647420/occasions/branding/occasion-birthday.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647383/occasions/products/flower-bouquet/flower-bouquet-sunshine-and-peach-orchids.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647345/occasions/products/cakes/cakes-butterscotch-birthday-drizzle-cake.png",
    ],
    rating: 4.9,
    reviewsCount: 153,
    description:
      "A joyful birthday presentation featuring cheerful pink gerberas, sunny chrysanthemums, and balloons with a celebratory keepsake card.",
    deliveryInfo: "Same-day birthday surprise delivery available until 9 PM.",
    offers: [
      "Free birthday message card with wax seal",
      "Use code BDAY10 for 10% off",
    ],
    includes: [
      "Joyful Birthday Bloom Bunch",
      "Birthday Helium Balloon Accent",
      "Wax-Sealed Birthday Wish Note",
    ],
    badge: "Birthday",
  },
  {
    id: "occ-2",
    slug: "anniversary-romance-rose-hamper",
    name: "Anniversary Romance Rose Hamper",
    price: 2299,

    category: "addons",
    categoryLabel: "Add-ons",
    addonCategory: "Hampers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647420/occasions/branding/occasion-anniversary.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647420/occasions/branding/occasion-anniversary.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647380/occasions/products/flower-bouquet/flower-bouquet-scarlet-bloom-elegance.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647345/occasions/products/cakes/cakes-chocolate-anniversary-heart-cake.png",
    ],
    rating: 5.0,
    reviewsCount: 167,
    description:
      "Celebrate milestone love with a luxury box of two dozen crimson velvet roses, Belgian chocolates, and fragrant dried lavender petals.",
    deliveryInfo: "Midnight anniversary delivery available across Calicut.",
    offers: ["Complimentary engraved wooden anniversary tag"],
    includes: [
      "24 Velvet Red Roses",
      "Artisanal Box of Chocolates",
      "Champagne Silk Ribbon Bow",
    ],
    badge: "Anniversary",
  },
  {
    id: "occ-3",
    slug: "wedding-cathedral-altar-arch",
    name: "Cathedral Grand Altar Floral Arch",
    price: 5999,

    category: "table-decor",
    categoryLabel: "Table Decor",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647418/occasions/products/general/highlight-church-arrangements.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647418/occasions/products/general/highlight-church-arrangements.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647425/occasions/products/table-decor/table-decor-10-1200.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647421/occasions/branding/occasion-wedding.jpg",
    ],
    rating: 5.0,
    reviewsCount: 48,
    description:
      "Bespoke ceremonial arch crafted with Casablanca white lilies, Avalanche roses, hydrangeas, and lush cascading Italian ruscus.",
    deliveryInfo: "Setup and styled on-site by Occasions master decor team.",
    offers: ["Free in-person floral consultation in Calicut"],
    includes: [
      "Full Grand Floral Arch Installation",
      "Fresh White Lilies & Avalanche Roses",
      "On-Site Setup & Post-Event Breakdown",
    ],
    badge: "Wedding",
  },
  {
    id: "occ-4",
    slug: "valentines-crimson-luxury-box",
    name: "Valentine's Crimson Luxury Heart",
    price: 1899,

    category: "addons",
    categoryLabel: "Add-ons",
    addonCategory: "Gift Boxes",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647362/occasions/categories/categories-wreath.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647362/occasions/categories/categories-wreath.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647380/occasions/products/flower-bouquet/flower-bouquet-scarlet-bloom-elegance.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647364/occasions/products/flower-basket/flower-basket-asiatic-lily-peach-roses-basket.jpg",
    ],
    rating: 4.9,
    reviewsCount: 135,
    description:
      "Sculpted heart arrangement woven with tender red and blush roses, eucalyptus foliage, and custom satin love ribbon.",
    deliveryInfo: "Special timed delivery slots for Valentine surprises.",
    offers: ["Free imported Ferrero Rocher box with order"],
    includes: [
      "Heart-Shaped Rose Arrangement",
      "Luxury Ribbon Sash",
      "Gift Card in Gold Envelope",
    ],
    badge: "Valentine's Day",
  },
  {
    id: "occ-5",
    slug: "mothers-day-pastels-basket",
    name: "Mother's Day Pastel Grace Basket",
    price: 1599,

    category: "flower",
    categoryLabel: "Flower Basket",
    basketType: "oval",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647364/occasions/products/flower-basket/flower-basket-asiatic-lily-peach-roses-basket.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647364/occasions/products/flower-basket/flower-basket-asiatic-lily-peach-roses-basket.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647364/occasions/products/flower-basket/flower-basket-asiatic-lily-peach-roses-basket.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647378/occasions/products/flower-bouquet/flower-bouquet-pink-blush-roses.png",
    ],
    rating: 4.9,
    reviewsCount: 89,
    description:
      "Soft blush roses, chamomile, and white button chrysanthemums arranged in a wicker garden basket with a warm handwritten tribute card.",
    deliveryInfo: "Delivered on Mother's Day morning anywhere in Kozhikode.",
    offers: ["Free personalized photo frame included"],
    includes: [
      "Blush Roses & Pink Carnations",
      "Airy White Chrysanthemums",
      "Handcrafted Basket with Tissue Lining",
    ],
    badge: "Mother's Day",
  },
  {
    id: "occ-6",
    slug: "congratulations-sunshine-blooms",
    name: "Congratulations Sunshine Blooms",
    price: 1299,

    category: "addons",
    categoryLabel: "Add-ons",
    addonCategory: "Gift Sets",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647421/occasions/branding/occasions-logo.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647421/occasions/branding/occasions-logo.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647421/occasions/branding/occasions-logo.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647383/occasions/products/flower-bouquet/flower-bouquet-sunshine-and-peach-orchids.jpg",
    ],
    rating: 4.8,
    reviewsCount: 76,
    description:
      "Vibrant orange gerberas, golden Asiatic lilies, and sunflowers celebrating promotions, graduations, and achievements with dazzling energy.",
    deliveryInfo: "Same-day express dispatch to offices and residences.",
    offers: ["Congratulatory greeting card included"],
    includes: [
      "Golden Lilies & Orange Gerberas",
      "Congratulations Gold Foil Tag",
      "Vibrant Color Gift Wrapping",
    ],
    badge: "Congratulations",
  },
  {
    id: "occ-7",
    slug: "get-well-soon-chamomile-gift",
    name: "Get Well Soon Chamomile Meadow",
    price: 1199,

    category: "addons",
    categoryLabel: "Add-ons",
    addonCategory: "Gift Sets",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647420/occasions/branding/occasion-best-wishes.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647420/occasions/branding/occasion-best-wishes.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647364/occasions/products/flower-basket/flower-basket-asiatic-lily-peach-roses-basket.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647383/occasions/products/flower-bouquet/flower-bouquet-sunshine-and-peach-orchids.jpg",
    ],
    rating: 4.9,
    reviewsCount: 54,
    description:
      "Calming, uplifting arrangement of fragrant chamomile, white daisies, and soothing lavender greens to brighten recovery days.",
    deliveryInfo: "Safe delivery to hospital rooms and home recovery addresses.",
    offers: ["Free healing wishes note card"],
    includes: [
      "Fresh Chamomile Stems",
      "White Daisies & Green Button Mums",
      "Recyclable Ceramic Pitcher Vase",
    ],
    badge: "Get Well Soon",
  },
  {
    id: "occ-8",
    slug: "candlelit-wedding-aisle-clusters",
    name: "Candlelit Wedding Aisle Clusters",
    price: 2999,

    category: "table-decor",
    categoryLabel: "Table Decor",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647362/occasions/categories/categories-table-decor.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647362/occasions/categories/categories-table-decor.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647362/occasions/categories/categories-table-decor.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647418/occasions/products/general/highlight-church-arrangements.jpg",
    ],
    rating: 5.0,
    reviewsCount: 62,
    description:
      "Ethereal candlelit floral clusters designed for church aisle pews, banquet tables, and ceremonial bridal walkways.",
    deliveryInfo: "Includes candle glass holders and on-site event placement.",
    offers: ["Special bundle discount for 10+ pew clusters"],
    includes: [
      "White Roses & Lisianthus Posies",
      "Floating Pillar Glass Candles",
      "Sheer Chiffon Pew Drapes",
    ],
    badge: "Wedding",
  },
  {
    id: "addon-ferrero",
    slug: "ferrero-rocher-chocolate",
    name: "Ferrero Rocher Chocolate",
    price: 100,

    category: "addons",
    categoryLabel: "Add-ons",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647342/occasions/products/addons/addons-ferrero-rocher-heart.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647342/occasions/products/addons/addons-ferrero-rocher-heart.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647342/occasions/products/addons/addons-ferrero-rocher-heart.png",
    ],
    rating: 5.0,
    ratingsCount: 56,
    reviewsCount: 52,
    description:
      "Iconic Italian Ferrero Rocher crisp hazelnut and milk chocolate pralines wrapped in signature gold foil with an elegant gold bow.",
    deliveryInfo: "Delivered chilled alongside your floral arrangements.",
    offers: [
      "Complimentary personalized greeting card",
    ],
    includes: [
      "Ferrero Rocher Hazelnut Chocolates",
      "Gold Ribbon Keepsake Box",
    ],
    badge: "Bestseller Addon",
  },
  {
    id: "addon-cadbury-silk",
    slug: "cadbury-dairy-milk-silk",
    name: "Cadbury Dairy Milk Silk",
    price: 95,

    category: "special-occasions",
    categoryLabel: "Special Occasions",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647341/occasions/products/addons/addons-dairy-milk-silk.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647341/occasions/products/addons/addons-dairy-milk-silk.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647341/occasions/products/addons/addons-dairy-milk-silk.jpg",
    ],
    rating: 4.8,
    ratingsCount: 47,
    reviewsCount: 43,
    description:
      "Smooth, velvety Cadbury Dairy Milk Silk chocolate crafted with rich milk cocoa that melts luxuriously in the mouth.",
    deliveryInfo: "Delivered fresh and chilled with your floral order.",
    offers: [
      "Complimentary gift wrap packaging",
    ],
    includes: [
      "Cadbury Dairy Milk Silk Bar",
      "Signature Gift Sleeve",
    ],
    badge: "Sweet Delight",
  },
  {
    id: "addon-cadbury-silk-oreo",
    slug: "cadbury-dairy-milk-silk-oreo",
    name: "Cadbury Dairy Milk Silk Oreo",
    price: 105,

    category: "special-occasions",
    categoryLabel: "Special Occasions",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647341/occasions/products/addons/addons-dairy-milk-silk-oreo.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647341/occasions/products/addons/addons-dairy-milk-silk-oreo.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647341/occasions/products/addons/addons-dairy-milk-silk.jpg",
    ],
    rating: 4.9,
    ratingsCount: 62,
    reviewsCount: 58,
    description:
      "Irresistible Cadbury Dairy Milk Silk combined with crunchy Oreo cookie bites and a smooth vanilla cream center for an indulgent crunch.",
    deliveryInfo: "Delivered fresh and chilled with your floral order.",
    offers: [
      "Complimentary gift wrap packaging",
      "10% off when ordered with celebration bouquets",
    ],
    includes: [
      "Cadbury Dairy Milk Silk Oreo Bar (130g)",
      "Premium Gift Wrap Sleeve",
    ],
    badge: "Oreo Crunch",
  },
  {
    id: "addon-5-star",
    slug: "5-star-chocolate",
    name: "5 Star",
    price: 30,

    category: "special-occasions",
    categoryLabel: "Special Occasions",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647338/occasions/products/addons/addons-5star.jpg",
    images: ["https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647338/occasions/products/addons/addons-5star.jpg"],
    rating: 4.5,
    ratingsCount: 30,
    reviewsCount: 20,
    description: "Delicious and chewy 5 Star chocolate.",
    deliveryInfo: "Delivered fresh and chilled with your floral order.",
    offers: ["Complimentary gift card included"],
    includes: ["5 Star Chocolate", "Signature Gift Sleeve"],
    badge: "Chewy",
  },
  {
    id: "addon-bournville",
    slug: "bournville-dark-chocolate",
    name: "Bournville",
    price: 120,

    category: "special-occasions",
    categoryLabel: "Special Occasions",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647340/occasions/products/addons/addons-bournville.jpg",
    images: ["https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647340/occasions/products/addons/addons-bournville.jpg"],
    rating: 4.8,
    ratingsCount: 40,
    reviewsCount: 35,
    description: "Rich dark chocolate by Bournville.",
    deliveryInfo: "Delivered fresh and chilled with your floral order.",
    offers: ["Complimentary gift card included"],
    includes: ["Bournville Dark Chocolate", "Signature Gift Sleeve"],
    badge: "Dark",
  },
  {
    id: "addon-temptations",
    slug: "temptations-chocolate",
    name: "Temptations",
    price: 130,

    category: "special-occasions",
    categoryLabel: "Special Occasions",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647343/occasions/products/addons/addons-temptations.png",
    images: ["https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647343/occasions/products/addons/addons-temptations.png"],
    rating: 4.7,
    ratingsCount: 22,
    reviewsCount: 15,
    description: "Cadbury Temptations premium chocolate.",
    deliveryInfo: "Delivered fresh and chilled with your floral order.",
    offers: ["Complimentary gift card included"],
    includes: ["Temptations Chocolate", "Signature Gift Sleeve"],
    badge: "Premium",
  },
  {
    id: "addon-cadbury-fruit-nut",
    slug: "cadbury-dairy-milk-fruit-and-nut",
    name: "Cadbury Dairy Milk Fruit & Nut",
    price: 105,

    category: "special-occasions",
    categoryLabel: "Special Occasions",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647341/occasions/products/addons/addons-dairy-milk-fruit-nut.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647341/occasions/products/addons/addons-dairy-milk-fruit-nut.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647341/occasions/products/addons/addons-dairy-milk-silk.jpg",
    ],
    rating: 4.8,
    ratingsCount: 41,
    reviewsCount: 37,
    description:
      "Classic Cadbury Dairy Milk packed with whole crunchy California almonds and succulent sun-ripened raisins for the perfect textured bite.",
    deliveryInfo: "Delivered fresh and chilled with your floral order.",
    offers: ["Complimentary gift wrap packaging"],
    includes: [
      "Cadbury Dairy Milk Fruit & Nut Bar (110g)",
      "Decorative Gift Ribbon",
    ],
    badge: "Crunchy & Chewy",
  },
  {
    id: "addon-cadbury-roast-almond",
    slug: "cadbury-dairy-milk-roast-almond",
    name: "Cadbury Dairy Milk Roast Almond",
    price: 105,

    category: "special-occasions",
    categoryLabel: "Special Occasions",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647341/occasions/products/addons/addons-dairy-milk-roast-almond.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647341/occasions/products/addons/addons-dairy-milk-roast-almond.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647341/occasions/products/addons/addons-dairy-milk-silk.jpg",
    ],
    rating: 4.8,
    ratingsCount: 38,
    reviewsCount: 35,
    description:
      "Loaded with gently roasted whole almonds folded into rich, creamy milk chocolate for a satisfying nutty crunch.",
    deliveryInfo: "Delivered fresh and chilled with your floral order.",
    offers: ["Complimentary gift wrap packaging"],
    includes: [
      "Cadbury Dairy Milk Roast Almond Bar (110g)",
      "Signature Gift Sleeve",
    ],
    badge: "Roasted Crunch",
  },
  {
    id: "addon-cadbury-bubbly",
    slug: "cadbury-dairy-milk-silk-bubbly",
    name: "Cadbury Dairy Milk Silk Bubbly",
    price: 110,

    category: "special-occasions",
    categoryLabel: "Special Occasions",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647341/occasions/products/addons/addons-dairy-milk-bubbly.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647341/occasions/products/addons/addons-dairy-milk-bubbly.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647341/occasions/products/addons/addons-dairy-milk-silk.jpg",
    ],
    rating: 4.9,
    ratingsCount: 45,
    reviewsCount: 40,
    description:
      "Playful aerated bubbly chocolate on the outside with pure creamy Silk chocolate inside for an extraordinary melt-in-your-mouth experience.",
    deliveryInfo: "Delivered fresh and chilled with your floral order.",
    offers: ["Complimentary gift wrap packaging"],
    includes: [
      "Cadbury Dairy Milk Silk Bubbly Bar (120g)",
      "Signature Gift Sleeve",
    ],
    badge: "Bubbly Melt",
  },
  {
    id: "addon-teddy-6-inch-pink",
    slug: "6-inch-teddy-pink",
    name: "6 Inch Teddy Bear (Pink)",
    price: 2299,
    category: "special-occasions",
    categoryLabel: "Special Occasions",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647340/occasions/products/addons/addons-6-inch-pink-teddy.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647340/occasions/products/addons/addons-6-inch-pink-teddy.jpg",
    ],
    rating: 4.9,
    ratingsCount: 42,
    reviewsCount: 38,
    description:
      "Adorable 6-inch plush pink teddy bear wearing a lovely red satin ribbon bow. Ultra-soft and huggable, the sweetest accompaniment to your celebration blooms.",
    deliveryInfo: "Hand-delivered along with your gift package in pristine condition.",
    offers: [
      "Free personalized note card",
    ],
    includes: [
      "6-Inch Plush Pink Teddy Bear",
      "Red Satin Ribbon Bow",
    ],
    badge: "Heartfelt Gift",
  },
  {
    id: "addon-teddy-6-inch-orange",
    slug: "6-inch-teddy-orange",
    name: "6 Inch Teddy Bear (Orange)",
    price: 200,
    category: "special-occasions",
    categoryLabel: "Special Occasions",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647339/occasions/products/addons/addons-6-inch-orange-teddy.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647339/occasions/products/addons/addons-6-inch-orange-teddy.jpg",
    ],
    rating: 4.9,
    ratingsCount: 36,
    reviewsCount: 30,
    description:
      "Cheerful 6-inch vibrant orange plush teddy bear wearing a lovely red satin ribbon bow. Ultra-soft and huggable.",
    deliveryInfo: "Hand-delivered along with your gift package in pristine condition.",
    offers: [
      "Free personalized note card",
    ],
    includes: [
      "6-Inch Plush Orange Teddy Bear",
      "Red Satin Ribbon Bow",
    ],
    badge: "Heartfelt Gift",
  },
  {
    id: "addon-teddy-6-inch-yellow",
    slug: "6-inch-teddy-yellow",
    name: "6 Inch Teddy Bear (Yellow)",
    price: 200,
    category: "special-occasions",
    categoryLabel: "Special Occasions",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647340/occasions/products/addons/addons-6-inch-yellow-teddy.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647340/occasions/products/addons/addons-6-inch-yellow-teddy.jpg",
    ],
    rating: 4.9,
    ratingsCount: 31,
    reviewsCount: 27,
    description:
      "Sunny 6-inch bright yellow plush teddy bear wearing a lovely red satin ribbon bow. Ultra-soft and huggable.",
    deliveryInfo: "Hand-delivered along with your gift package in pristine condition.",
    offers: [
      "Free personalized note card",
    ],
    includes: [
      "6-Inch Plush Yellow Teddy Bear",
      "Red Satin Ribbon Bow",
    ],
    badge: "Heartfelt Gift",
  },
  {
    id: "addon-teddy-6-inch-brown",
    slug: "6-inch-teddy-brown",
    name: "6 Inch Teddy Bear (Brown)",
    price: 200,
    category: "special-occasions",
    categoryLabel: "Special Occasions",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647339/occasions/products/addons/addons-6-inch-brown-teddy.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647339/occasions/products/addons/addons-6-inch-brown-teddy.jpg",
    ],
    rating: 4.9,
    ratingsCount: 45,
    reviewsCount: 40,
    description:
      "Classic 6-inch warm golden-brown plush teddy bear wearing a lovely red satin ribbon bow. Ultra-soft and huggable.",
    deliveryInfo: "Hand-delivered along with your gift package in pristine condition.",
    offers: [
      "Free personalized note card",
    ],
    includes: [
      "6-Inch Plush Golden Brown Teddy Bear",
      "Red Satin Ribbon Bow",
    ],
    badge: "Heartfelt Gift",
  },
  {
    id: "addon-teddy-12-inch",
    slug: "12-inch-teddy",
    name: "12 Inch Teddy Bear",
    price: 450,
    category: "special-occasions",
    categoryLabel: "Special Occasions",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647338/occasions/products/addons/addons-12-inch-teddy.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647338/occasions/products/addons/addons-12-inch-teddy.jpg",
    ],
    rating: 5.0,
    ratingsCount: 52,
    reviewsCount: 48,
    description:
      "Delightful 12-inch premium fluffy teddy bear in soft two-tone plush with a cheerful red ribbon bow. Huggable and warm.",
    deliveryInfo: "Hand-delivered along with your gift package in pristine condition.",
    offers: [
      "Free personalized note card",
    ],
    includes: [
      "12-Inch Fluffy Teddy Bear",
      "Red Chiffon Ribbon Bow",
    ],
    badge: "Premium Soft Toy",
  },

  // ==================== OUR HIGHLIGHTS PRODUCTS (/our-highlights) ====================
  {
    id: "hl-1",
    slug: "signature-occasions-bridal-bouquet",
    name: "Signature Occasions Bridal Bouquet",
    price: 1899,

    category: "flower",
    categoryLabel: "Flowers",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647361/occasions/categories/categories-flower-bouquet.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647361/occasions/categories/categories-flower-bouquet.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647380/occasions/products/flower-bouquet/flower-bouquet-scarlet-bloom-elegance.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647378/occasions/products/flower-bouquet/flower-bouquet-pink-blush-roses.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647384/occasions/products/flower-bouquet/flower-bouquet-white-cloud-perfection.png",
    ],
    rating: 5.0,
    reviewsCount: 210,
    description:
      "Our most celebrated bridal bouquet in Calicut: Dutch blush roses paired with sweet Madurai jasmine sprigs, gypsophila, and trailing silk ribbons.",
    deliveryInfo: "Delivered fresh on wedding morning in protective boutique crate.",
    offers: [
      "Featured on India Florist Association spotlight",
      "Complimentary groom boutonniere included",
    ],
    includes: [
      "28 Dutch Blush Avalanche Roses",
      "Madurai Jasmine Sprays",
      "Silver Dollar Eucalyptus",
      "Cascading Silk French Ribbon",
    ],
    badge: "Store Icon",
  },
  {
    id: "hl-2",
    slug: "royal-casablanca-candelabra-display",
    name: "Royal Casablanca Candelabra Display",
    price: 3499,

    category: "table-decor",
    categoryLabel: "Table Decor",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647362/occasions/categories/categories-table-decor.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647362/occasions/categories/categories-table-decor.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647362/occasions/categories/categories-table-decor.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647384/occasions/products/flower-bouquet/flower-bouquet-white-casablanca-lilies.jpg",
    ],
    rating: 4.9,
    reviewsCount: 88,
    description:
      "Elevated antique candelabra arrangement adorned with Casablanca lilies, Avalanche white roses, hydrangeas, and trailing eucalyptus for elite banquets.",
    deliveryInfo: "Delivered and installed by Occasions banquet stylists.",
    offers: ["Free LED candle pillar inclusions"],
    includes: [
      "Antique Brass Candelabra",
      "Casablanca Lilies & White Hydrangeas",
      "Trailing Ruscus & Ivy",
    ],
    badge: "Luxury Decor",
  },
  {
    id: "hl-3",
    slug: "ceremonial-jasmine-marigold-garland",
    name: "Ceremonial Jasmine & Marigold Garland",
    price: 1799,

    category: "table-decor",
    categoryLabel: "Table Decor",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647361/occasions/categories/categories-flower-bouquet.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647361/occasions/categories/categories-flower-bouquet.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647361/occasions/categories/categories-flower-bouquet.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647364/occasions/products/flower-basket/flower-basket-asiatic-lily-peach-roses-basket.jpg",
    ],
    rating: 5.0,
    reviewsCount: 165,
    description:
      "Aromatic hand-woven garland of fragrant Madurai jasmine buds and golden marigolds for traditional Kerala wedding rituals and temple blessings.",
    deliveryInfo: "Fresh morning woven dispatch guaranteed across Malabar.",
    offers: ["Pair discount available for bride & groom varmala"],
    includes: [
      "Aromatic Madurai Jasmine Buds",
      "Selected Golden Marigold Petals",
      "Traditional Gold Thread Weave",
    ],
    badge: "Traditional",
  },
  {
    id: "hl-4",
    slug: "celebration-cake-flower-hamper-luxe",
    name: "Celebration Cake & Floral Hamper Luxe",
    price: 2099,

    category: "cakes",
    categoryLabel: "Cakes",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647376/occasions/products/flower-bouquet/flower-bouquet-golden-blush-orchid-rose.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647376/occasions/products/flower-bouquet/flower-bouquet-golden-blush-orchid-rose.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647345/occasions/products/cakes/cakes-cat-cakes-luxe.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647383/occasions/products/flower-bouquet/flower-bouquet-sunshine-and-peach-orchids.jpg",
    ],
    rating: 4.9,
    reviewsCount: 144,
    description:
      "The top-selling Occasions combo: Rich chocolate truffle gateau paired with a hand-tied meadow bouquet of sunflowers, roses, and daisies.",
    deliveryInfo: "Delivered together seamlessly in a keepsake presentation box.",
    offers: ["Free customized wax-sealed celebration card"],
    includes: [
      "500g Belgian Truffle Gateau",
      "Hand-Tied Sunshine & Rose Bouquet",
      "Celebration Sparkler Candle",
    ],
    badge: "Most Loved Combo",
  },
  {
    id: "hl-5",
    slug: "pure-white-rose-majesty-highlight",
    name: "Pure White Rose Majesty Basket",
    price: 1999,

    category: "flower",
    categoryLabel: "Flower Basket",
    basketType: "round",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647364/occasions/products/flower-basket/flower-basket-asiatic-lily-peach-roses-basket.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647364/occasions/products/flower-basket/flower-basket-asiatic-lily-peach-roses-basket.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647364/occasions/products/flower-basket/flower-basket-asiatic-lily-peach-roses-basket.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647384/occasions/products/flower-bouquet/flower-bouquet-white-cloud-perfection.png",
    ],
    rating: 5.0,
    reviewsCount: 99,
    description:
      "Spectacular woven wicker basket overflowing with dozens of pure Dutch white roses and feathery asparagus ferns. A benchmark of florist artistry.",
    deliveryInfo: "Express 2-hour delivery across Calicut.",
    offers: ["Flat 10% off with code HIGHLIGHT10"],
    includes: [
      "30 Avalanche Dutch White Roses",
      "Fine Wicker Basket with Satin Bow",
      "Long-Lasting Hydration Oasis Base",
    ],
    badge: "Customer Favorite",
  },
  {
    id: "hl-7",
    slug: "pastel-ombre-butterfly-cake-highlight",
    name: "Artisan Ombre Butterfly Cake",
    price: 1399,

    category: "cakes",
    categoryLabel: "Cakes",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647345/occasions/products/cakes/cakes-butterscotch-birthday-drizzle-cake.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647345/occasions/products/cakes/cakes-butterscotch-birthday-drizzle-cake.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647345/occasions/products/cakes/cakes-chocolate-anniversary-heart-cake.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647345/occasions/products/cakes/cakes-cat-cakes-luxe.jpg",
    ],
    rating: 5.0,
    reviewsCount: 115,
    description:
      "Artisanal square ombre buttercream cake with textured maroon-to-cream gradient, chocolate pearls, a delicate butterfly accent, and celebration candle.",
    deliveryInfo: "Same-day boutique delivery in Kozhikode.",
    offers: ["Free customized anniversary greeting card"],
    includes: [
      "1kg Strawberry Cream Ombre Cake",
      "Gilded Golden Butterfly Toppers",
      "Luxury Keepsake Box",
    ],
    badge: "Showstopper",
  },
  {
    id: "hl-8",
    slug: "grand-altar-floral-sanctuary-highlight",
    name: "Grand Altar Floral Sanctuary Arch",
    price: 5999,

    category: "table-decor",
    categoryLabel: "Table Decor",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647418/occasions/products/general/highlight-church-arrangements.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647418/occasions/products/general/highlight-church-arrangements.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647425/occasions/products/table-decor/table-decor-10-1200.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647384/occasions/products/flower-bouquet/flower-bouquet-white-casablanca-lilies.jpg",
    ],
    rating: 5.0,
    reviewsCount: 75,
    description:
      "Grand floral arch featuring Casablanca lilies, Avalanche white roses, hydrangeas, and lush Italian ruscus for unforgettable ceremonies.",
    deliveryInfo: "Professional on-site installation by Occasions team.",
    offers: ["Includes full post-event disassembly"],
    includes: [
      "9ft Grand Floral Arch Installation",
      "Casablanca Lilies & White Roses",
      "On-Site Event Styling",
    ],
    badge: "Grand Arch",
  },
  // ==================== TABLE DECOR PRODUCTS (/table-decor) ====================
  {
    id: "table-8-inch-white-roses-carnations-centerpiece",
    slug: "8-inch-pure-white-roses-carnations-table-centerpiece",
    name: "8\" Pure White Roses & Carnations Table Centerpiece Arrangement",
    price: 795,
    category: "table-decor",
    categoryLabel: "Table Decor",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647428/occasions/products/table-decor/table-decor-8-795.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647433/occasions/products/table-decor/table-decor-side-view-elegant-white-floral-dome-bouquet.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647432/occasions/products/table-decor/table-decor-side-view-elegant-white-and-green-floral-dome.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647432/occasions/products/table-decor/table-decor-side-view-elegant-white-and-cream-floral-bouquet.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647429/occasions/products/table-decor/table-decor-side-view-back-view-of-a-lush-white-bouquet.png",
    ],
    rating: 4.9,
    reviewsCount: 29,
    description: "Elegant 8-inch circular floral table centerpiece dome arrangement handcrafted with pristine white roses, ruffled white carnations, white button chrysanthemums, delicate gypsophila baby's breath, and fresh green foliage. Set in a compact moisture-retaining base, it provides an exquisite floral touch for dining tables, intimate gatherings, and celebration setups.",
    deliveryInfo: "Fresh morning delivery within 3 hours across Calicut.",
    offers: ["Flat 10% off with code OCCASIONS10", "Complimentary heartfelt note card"],
    includes: [
      "8-Inch Compact Table Oasis Base",
      "Fresh White Dutch Roses",
      "Ruffled Pure White Carnations",
      "White Button Chrysanthemums",
      "Delicate Gypsophila Baby's Breath",
      "Lush Emerald Foliage & Salal Leaves",
    ],
    badge: "8\" Centerpiece",
  },
  {
    id: "table-10-inch-peach-white-roses-centerpiece",
    slug: "10-inch-peach-white-roses-table-centerpiece-arrangement",
    name: "10\" Peach & White Roses Table Centerpiece Arrangement",
    price: 695,
    category: "table-decor",
    categoryLabel: "Table Decor",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647425/occasions/products/table-decor/table-decor-10-695.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647433/occasions/products/table-decor/table-decor-side-view-ivory-and-peach-floral-centrepiece.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647430/occasions/products/table-decor/table-decor-side-view-elegant-peach-and-ivory-floral-centerpiece.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647430/occasions/products/table-decor/table-decor-side-view-elegant-peach-and-cream-floral-centerpiece.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647438/occasions/products/table-decor/table-decor-side-view-pastel-rose-and-daisy-centerpiece.png",
    ],
    rating: 4.9,
    reviewsCount: 38,
    description: "Charming 10-inch low circular floral table centerpiece arrangement handcrafted with soft peach garden roses, pristine white roses, fresh white button chrysanthemums, delicate gypsophila baby's breath, and lush emerald foliage in a low oasis base. A lovely accent for dining tables, celebration banquets, and intimate gatherings.",
    deliveryInfo: "Fresh morning delivery within 3 hours across Calicut.",
    offers: ["Flat 10% off with code OCCASIONS10", "Complimentary heartfelt note card"],
    includes: [
      "10-Inch Low Oasis Arrangement Base",
      "Fresh Peach & Avalanche White Roses",
      "White Button Chrysanthemums",
      "Delicate Gypsophila Baby's Breath",
      "Lush Emerald Foliage & Salal Leaves",
    ],
    badge: "10\" Centerpiece",
  },
  {
    id: "table-10-inch-yellow-pink-roses-centerpiece",
    slug: "10-inch-yellow-pink-roses-table-centerpiece-arrangement",
    name: "10\" Yellow & Pink Roses Table Centerpiece Arrangement",
    price: 1200,
    category: "table-decor",
    categoryLabel: "Table Decor",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647425/occasions/products/table-decor/table-decor-10-1200.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647443/occasions/products/table-decor/table-decor-side-view-symmetrical-rose-and-chrysanthemum-centrepiece.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647429/occasions/products/table-decor/table-decor-side-view-colourful-rose-and-chrysanthemum-centrepiece.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647434/occasions/products/table-decor/table-decor-side-view-lush-pastel-rose-and-chrysanthemum-centerpiece.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647441/occasions/products/table-decor/table-decor-side-view-rear-view-pastel-rose-floral-mound.png",
    ],
    rating: 4.9,
    reviewsCount: 31,
    description: "Vibrant 10-inch low circular floral table centerpiece arrangement handcrafted with radiant sunny yellow roses, blushing pink roses, soft cream roses, white button chrysanthemums, and lush emerald green foliage. Set in a low moisture-retaining base, it brings warmth, energy, and joy to dining tables, celebratory banquets, and family gatherings.",
    deliveryInfo: "Fresh morning delivery within 3 hours across Calicut.",
    offers: ["Flat 10% off with code OCCASIONS10", "Complimentary heartfelt note card"],
    includes: [
      "10-Inch Circular Table Oasis Base",
      "Fresh Sunny Yellow Roses",
      "Blushing Pink & Cream Roses",
      "White Button Chrysanthemums",
      "Lush Emerald Foliage & Salal Leaves",
    ],
    badge: "10\" Centerpiece",
  },
  {
    id: "table-12-inch-pink-carnations-white-roses",
    slug: "12-inch-pink-carnations-white-roses-table-arrangement",
    name: "12\" Pink Carnations & White Roses Table Arrangement",
    price: 900,
    category: "table-decor",
    categoryLabel: "Table Decor",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647426/occasions/products/table-decor/table-decor-12-900.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647436/occasions/products/table-decor/table-decor-side-view-pastel-floral-centerpiece-on-white.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647431/occasions/products/table-decor/table-decor-side-view-elegant-pink-and-white-floral-centerpiece.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647431/occasions/products/table-decor/table-decor-side-view-elegant-pink-and-white-floral-centrepiece.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647441/occasions/products/table-decor/table-decor-side-view-rear-view-pastel-flower-arrangement.png",
    ],
    rating: 4.9,
    reviewsCount: 33,
    description: "Charming 12-inch low elongated floral table centerpiece arrangement handcrafted with fluffy blush pink carnations, pristine white roses, fresh white button chrysanthemums, and starry gypsophila baby's breath nestled in deep green foliage. A graceful, low-profile accent tailored for intimate dining tables and banquet runners.",
    deliveryInfo: "Fresh morning delivery within 3 hours across Calicut.",
    offers: ["Flat 10% off with code OCCASIONS10", "Complimentary heartfelt note card"],
    includes: [
      "12-Inch Elongated Table Oasis Base",
      "Fresh Blush Pink Carnations",
      "Pristine White Dutch Roses",
      "White Button Chrysanthemums",
      "Delicate Gypsophila Baby's Breath",
      "Lush Emerald Foliage & Salal Leaves",
    ],
    badge: "12\" Table Centerpiece",
  },
  {
    id: "table-15-inch-oval-pink-roses-centerpiece",
    slug: "15-inch-oval-pink-roses-table-centerpiece-arrangement",
    name: "15\" Oval Shape Pink Roses Table Centerpiece Arrangement",
    price: 1800,
    category: "table-decor",
    categoryLabel: "Table Decor",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647426/occasions/products/table-decor/table-decor-15-oval-shape-1800.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647435/occasions/products/table-decor/table-decor-side-view-lush-pink-rose-and-daisy-bouquet.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647439/occasions/products/table-decor/table-decor-side-view-pink-rose-and-white-daisy-bouquet.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647440/occasions/products/table-decor/table-decor-side-view-pink-roses-and-white-chrysanthemum-bouquet.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647441/occasions/products/table-decor/table-decor-side-view-rear-view-pink-rose-and-white-mum-bouquet.png",
    ],
    rating: 5.0,
    reviewsCount: 42,
    description: "Stunning 15-inch oval-shaped floral table centerpiece arrangement handcrafted with romantic pink garden roses, fresh white button chrysanthemums, delicate gypsophila baby's breath, and lush emerald green foliage. Artfully shaped in an elegant oval dome on a water-retaining oasis base, making it a captivating focal point for dining banquets, reception tables, and festive gatherings.",
    deliveryInfo: "Fresh morning delivery within 3 hours across Calicut.",
    offers: ["Flat 10% off with code OCCASIONS10", "Complimentary heartfelt note card"],
    includes: [
      "15-Inch Oval Table Oasis Base",
      "Fresh Pink Garden Roses",
      "White Button Chrysanthemums",
      "Delicate Gypsophila Baby's Breath",
      "Lush Emerald Foliage & Salal Leaves",
    ],
    badge: "15\" Oval Centerpiece",
  },
  {
    id: "table-18-inch-mixed-roses-lilies-runner",
    slug: "18-inch-mixed-roses-lilies-carnations-table-arrangement",
    name: "18\" Mixed Roses, Lilies & Carnations Low Table Arrangement",
    price: 1800,
    category: "table-decor",
    categoryLabel: "Table Decor",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647426/occasions/products/table-decor/table-decor-18-1800.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647442/occasions/products/table-decor/table-decor-side-view-romantic-mixed-floral-centrepiece-arrangement.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647431/occasions/products/table-decor/table-decor-side-view-elegant-pink-and-white-floral-centerpiece-copy.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647430/occasions/products/table-decor/table-decor-side-view-elegant-pastel-rose-and-lily-bouquet.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647439/occasions/products/table-decor/table-decor-side-view-pink-and-white-floral-mound-arrangement.png",
    ],
    rating: 4.9,
    reviewsCount: 35,
    description: "Artisanal 18-inch low elongated floral table centerpiece arrangement handcrafted with blushing pink roses, vibrant red Dutch roses, pristine white roses, ruffled pink carnations, elegant green lily buds, delicate gypsophila baby's breath, and lush emerald greenery. Designed to sit comfortably on dining tables, banquet runners, and celebratory feasts.",
    deliveryInfo: "Fresh morning delivery within 3 hours across Calicut.",
    offers: ["Flat 10% off with code OCCASIONS10", "Complimentary heartfelt note card"],
    includes: [
      "18-Inch Low Table Oasis Base",
      "Fresh Blushing Pink, Red & White Roses",
      "Ruffled Pink Carnations",
      "Fresh Green Lily Buds",
      "Delicate Gypsophila Baby's Breath",
      "Lush Emerald Foliage & Salal Leaves",
    ],
    badge: "18\" Table Runner",
  },
  {
    id: "table-18-inch-pink-roses-chrysanthemums-runner",
    slug: "18-inch-pink-roses-chrysanthemums-table-runner-arrangement",
    name: "18\" Pink Roses & Chrysanthemums Low Table Arrangement",
    price: 2000,
    category: "table-decor",
    categoryLabel: "Table Decor",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647426/occasions/products/table-decor/table-decor-18-2000.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647443/occasions/products/table-decor/table-decor-side-view-symmetrical-pink-and-white-floral-centrepiece.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647435/occasions/products/table-decor/table-decor-side-view-lush-pink-and-white-floral-centerpiece.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647435/occasions/products/table-decor/table-decor-side-view-lush-pink-and-white-floral-centrepiece.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647440/occasions/products/table-decor/table-decor-side-view-rear-view-of-lush-pink-floral-arrangement.png",
    ],
    rating: 5.0,
    reviewsCount: 39,
    description: "Magnificent 18-inch low elongated floral table centerpiece arrangement handcrafted with radiant pink garden roses, lavender and lilac chrysanthemums, white button pom-poms, emerald green santini poms, and airy gypsophila baby's breath. A vibrant, conversation-friendly floral runner for celebratory banquet tables and family dining.",
    deliveryInfo: "Fresh morning delivery within 3 hours across Calicut.",
    offers: ["Flat 10% off with code OCCASIONS10", "Complimentary heartfelt note card"],
    includes: [
      "18-Inch Low Table Oasis Base",
      "Fresh Pink Dutch Garden Roses",
      "Lilac & White Button Chrysanthemums",
      "Emerald Green Santini Button Poms",
      "Delicate Gypsophila Baby's Breath",
      "Lush Emerald Foliage & Salal Leaves",
    ],
    badge: "18\" Table Runner",
  },
  {
    id: "table-24-inch-pink-white-carnations-runner",
    slug: "24-inch-pink-white-carnations-table-runner-arrangement",
    name: "24\" Pink & White Carnations Low Long Table Arrangement",
    price: 2000,
    category: "table-decor",
    categoryLabel: "Table Decor",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647426/occasions/products/table-decor/table-decor-24-2000.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647436/occasions/products/table-decor/table-decor-side-view-pastel-dome-floral-centerpiece.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647437/occasions/products/table-decor/table-decor-side-view-pastel-pink-and-white-floral-arrangement.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647438/occasions/products/table-decor/table-decor-side-view-pastel-pink-and-white-floral-mound.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647431/occasions/products/table-decor/table-decor-side-view-elegant-pink-and-white-floral-mound.png",
    ],
    rating: 4.9,
    reviewsCount: 37,
    description: "Handcrafted 24-inch low and long elongated floral table runner arrangement featuring ruffled pink carnations, pristine white carnations, starry white button chrysanthemums, delicate gypsophila baby's breath, and lush emerald green foliage. An elegant, low-profile banquet centerpiece tailored for festive dining tables, wedding receptions, and family banquets.",
    deliveryInfo: "Fresh morning delivery within 3 hours across Calicut.",
    offers: ["Flat 10% off with code OCCASIONS10", "Complimentary heartfelt note card"],
    includes: [
      "24-Inch Low Long Oasis Base",
      "Fresh Ruffled Pink Carnations",
      "Pristine White Carnations",
      "White Button Chrysanthemums",
      "Delicate Gypsophila Baby's Breath",
      "Lush Emerald Foliage & Salal Leaves",
    ],
    badge: "24\" Low Long Runner",
  },
  {
    id: "table-white-roses-chrysanthemums-centerpiece",
    slug: "white-roses-chrysanthemums-table-centerpiece-arrangement",
    name: "Pure White Roses & Chrysanthemums Table Centerpiece Arrangement",
    price: 2400,
    category: "table-decor",
    categoryLabel: "Table Decor",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647427/occasions/products/table-decor/table-decor-24-2400.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647434/occasions/products/table-decor/table-decor-side-view-ivory-rose-and-greenery-bouquet.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647429/occasions/products/table-decor/table-decor-side-view-elegant-cream-white-rose-floral-arrangement.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647433/occasions/products/table-decor/table-decor-side-view-ivory-rose-and-daisy-bouquet.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647442/occasions/products/table-decor/table-decor-side-view-rear-view-white-rose-floral-centrepiece.png",
    ],
    rating: 5.0,
    reviewsCount: 48,
    description: "Exquisite circular floral table centerpiece arrangement handcrafted with pristine Avalanche white roses, fresh white button chrysanthemums, ethereal gypsophila baby's breath, and lush emerald foliage in a low oasis base. A breathtaking focal point for elegant dining tables, wedding banquets, and celebration feasts.",
    deliveryInfo: "Fresh morning delivery within 3 hours across Calicut.",
    offers: ["Flat 10% off with code OCCASIONS10", "Complimentary heartfelt note card"],
    includes: [
      "Fresh Avalanche White Roses",
      "White Button Chrysanthemums",
      "Delicate Gypsophila Baby's Breath",
      "Lush Emerald Foliage & Salal Leaves",
      "Protective Moisture-Retaining Table Foam Base",
    ],
    badge: "Featured Centerpiece",
  },
  {
    id: "table-24-inch-pastel-roses-runner",
    slug: "24-inch-pastel-roses-luxury-low-long-table-runner-arrangement",
    name: "24\" Pastel Garden Roses Luxury Low Long Table Arrangement",
    price: 2800,
    category: "table-decor",
    categoryLabel: "Table Decor",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647427/occasions/products/table-decor/table-decor-24-2800.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647434/occasions/products/table-decor/table-decor-side-view-lush-pastel-rose-floral-centrepiece.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647438/occasions/products/table-decor/table-decor-side-view-pastel-rose-and-baby-s-breath-arrangement.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647438/occasions/products/table-decor/table-decor-side-view-pastel-rose-and-baby-s-breath-centerpiece.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647439/occasions/products/table-decor/table-decor-side-view-pastel-rose-bouquet-with-baby-s-breath.png",
    ],
    rating: 5.0,
    reviewsCount: 46,
    description: "Opulent 24-inch low and long elongated floral table runner arrangement overflowing with fresh pastel garden roses in delicate shades of peach, blush pink, ivory, and cream, beautifully woven with airy gypsophila baby's breath and lush emerald greenery. An exquisite, low-profile banquet centerpiece tailored for grand wedding dinners, celebration banquets, and celebratory feasts.",
    deliveryInfo: "Fresh morning delivery within 3 hours across Calicut.",
    offers: ["Flat 10% off with code OCCASIONS10", "Complimentary heartfelt note card"],
    includes: [
      "24-Inch Low Long Oasis Base",
      "Selected Pastel Roses (Peach, Blush Pink & Ivory)",
      "Delicate Gypsophila Baby's Breath",
      "Lush Emerald Foliage & Salal Leaves",
    ],
    badge: "24\" Low Long Runner",
  },
  {
    id: "table-24-inch-pastel-lilies-roses-runner",
    slug: "24-inch-pastel-lilies-roses-carnations-table-runner-arrangement",
    name: "24\" Pastel Lilies, Roses & Carnations Low Long Table Arrangement",
    price: 3000,
    category: "table-decor",
    categoryLabel: "Table Decor",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647427/occasions/products/table-decor/table-decor-24-3000.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647442/occasions/products/table-decor/table-decor-side-view-romantic-pink-and-white-floral-centrepiece.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647437/occasions/products/table-decor/table-decor-side-view-pastel-pink-and-white-floral-centerpiece.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647430/occasions/products/table-decor/table-decor-side-view-elegant-pink-and-white-floral-centerpiece-copy-2.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647436/occasions/products/table-decor/table-decor-side-view-pastel-floral-centerpiece-on-white-copy.png",
    ],
    rating: 5.0,
    reviewsCount: 45,
    description: "Magnificent 24-inch low and long elongated floral table runner arrangement featuring star-blooming pink Oriental lilies, delicate pink and ivory roses, ruffled carnations, crisp white button chrysanthemums, and airy gypsophila. Designed specifically as an opulent low banquet centerpiece so guests can converse freely across dining tables.",
    deliveryInfo: "Fresh morning delivery within 3 hours across Calicut.",
    offers: ["Flat 10% off with code OCCASIONS10", "Complimentary heartfelt note card"],
    includes: [
      "24-Inch Low Long Oasis Base",
      "Fresh Pink Oriental Lilies",
      "Selected Pink & White Garden Roses",
      "Ruffled Pink Carnations",
      "White Button Chrysanthemums & Asters",
      "Gypsophila Baby's Breath & Emerald Foliage",
    ],
    badge: "24\" Low Long Runner",
  },
  {
    id: "table-26-inch-hydrangea-oriental-lily",
    slug: "26-inch-premium-table-arrangements-hydrangea-pink-oriental-lilly",
    name: "26\" Premium table arrangements done featuring hydrangea, pink Oriental Lily, carnations, Tuberose",
    price: 2700,
    category: "table-decor",
    categoryLabel: "Table Decor",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647428/occasions/products/table-decor/table-decor-26-2700.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647437/occasions/products/table-decor/table-decor-side-view-pastel-floral-centrepiece-on-white.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647442/occasions/products/table-decor/table-decor-side-view-romantic-pink-and-white-floral-centerpiece.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647430/occasions/products/table-decor/table-decor-side-view-elegant-pastel-floral-centrepiece.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647436/occasions/products/table-decor/table-decor-side-view-pastel-floral-centerpiece-from-the-back.png",
    ],
    rating: 5.0,
    reviewsCount: 41,
    description: "Grand 26-inch elongated floral table runner arrangement featuring a lush white hydrangea focal center, blooming pink Oriental lilies, elegant tuberose floral stems, carnations, and soft pastel roses. Designed for dining banquets, long table runners, and wedding celebrations.",
    deliveryInfo: "Fresh morning delivery within 3 hours across Calicut.",
    offers: ["Flat 10% off with code OCCASIONS10", "Complimentary heartfelt note card"],
    includes: [
      "26-Inch Grand Botanical Table Base",
      "Pristine White Hydrangea Bloom",
      "Fresh Pink Oriental Lilies",
      "Fragrant Tuberose Stems & Foliage",
      "Delicate Pink & Peach Carnations",
      "White Chrysanthemums & Pastel Garden Roses",
    ],
    badge: "26\" Luxe Centerpiece",
  },
  {
    id: "table-premium-hydrangea-oriental-lily-centerpiece",
    slug: "premium-table-arrangements-hydrangea-pink-oriental-lilly",
    name: "Premium table arrangements done featuring hydrangea, pink Oriental Lily, carnations, Tuberose",
    price: 2200,
    category: "table-decor",
    categoryLabel: "Table Decor",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647428/occasions/products/table-decor/table-decor-hydrangea-lily-2200.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647443/occasions/products/table-decor/table-decor-side-view-symmetrical-pastel-garden-floral-centerpiece.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647435/occasions/products/table-decor/table-decor-side-view-lush-white-and-pink-floral-centerpiece.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647437/occasions/products/table-decor/table-decor-side-view-pastel-garden-bouquet-on-white.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647440/occasions/products/table-decor/table-decor-side-view-rear-view-of-a-lush-floral-arrangement.png",
    ],
    rating: 5.0,
    reviewsCount: 38,
    description: "Exquisite circular dome floral table centerpiece arrangement handcrafted with a pristine white hydrangea bloom at the crown, blush pink Oriental lilies, fragrant tuberose floral stems, ruffled pink carnations, pastel peach roses, and lush greenery. Perfectly designed in a low moisture-retaining base for dining tables, intimate gatherings, and celebration setups.",
    deliveryInfo: "Fresh morning delivery within 3 hours across Calicut.",
    offers: ["Flat 10% off with code OCCASIONS10", "Complimentary heartfelt note card"],
    includes: [
      "Circular Table Oasis Foam Base",
      "Pristine White Hydrangea Focal Bloom",
      "Fresh Pink Oriental Lilies",
      "Fragrant Tuberose Stems & Buds",
      "Ruffled Pink & Peach Carnations",
      "Pastel Peach Roses & White Chrysanthemums",
      "Lush Emerald Foliage & Salal Leaves",
    ],
    badge: "Premium Centerpiece",
  },
  {
    id: "table-26-inch-pastel-roses-low-long",
    slug: "26-inch-pastel-shades-roses-low-long",
    name: "26\" Pastel shades roses low long table arrangement",
    price: 2600,
    category: "table-decor",
    categoryLabel: "Table Decor",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647427/occasions/products/table-decor/table-decor-26-2600.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647438/occasions/products/table-decor/table-decor-side-view-pastel-rose-and-greenery-centerpiece.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647439/occasions/products/table-decor/table-decor-side-view-pastel-rose-and-greenery-floral-centrepiece.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647438/occasions/products/table-decor/table-decor-side-view-pastel-rose-and-baby-s-breath-centrepiece.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647439/occasions/products/table-decor/table-decor-side-view-pastel-rose-centrepiece-from-behind.png",
    ],
    rating: 5.0,
    reviewsCount: 38,
    description: "Handcrafted 26-inch low and long elongated floral table runner arrangement featuring luxurious pastel garden roses in blush pink, peach, cream, and pure white tones, delicately accented with white gypsophila and lush foliage. Designed specifically for low dining table centerpieces and banquet runners so guests can easily converse across the table.",
    deliveryInfo: "Fresh morning delivery within 3 hours across Calicut.",
    offers: ["Flat 10% off with code OCCASIONS10", "Complimentary heartfelt note card"],
    includes: [
      "26-Inch Low Long Oasis Arrangement Base",
      "Selected Pastel Garden Roses (Pink, Peach, Cream, White)",
      "Fresh Gypsophila Baby's Breath",
      "Lush Italian Ruscus & Foliage",
    ],
    badge: "26\" Low Long Runner",
  },
  {
    id: "table-26-inch-pink-carnations-chrysanthemums-runner",
    slug: "26-inch-pink-carnations-chrysanthemums-low-long-table-arrangement",
    name: "26\" Pink Carnations & Chrysanthemums Low Long Table Arrangement",
    price: 2000,
    category: "table-decor",
    categoryLabel: "Table Decor",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647427/occasions/products/table-decor/table-decor-26-2000.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647443/occasions/products/table-decor/table-decor-side-view-vibrant-pink-and-white-floral-centerpiece-copy.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647431/occasions/products/table-decor/table-decor-side-view-elegant-pink-and-white-floral-centerpiece-copy-3.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647432/occasions/products/table-decor/table-decor-side-view-elegant-white-and-pink-floral-centrepiece-copy.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647440/occasions/products/table-decor/table-decor-side-view-rear-view-floral-centerpiece-arrangement-copy.png",
    ],
    rating: 4.9,
    reviewsCount: 35,
    description: "Handcrafted 26-inch low and long elongated floral table runner arrangement featuring ruffled pink carnations, pristine white daisy chrysanthemums, lavender button poms, pure white carnations, and cloud-like gypsophila baby's breath. Designed with an elegant low silhouette to grace dining tables, celebration banquets, and family feasts without obstructing conversation.",
    deliveryInfo: "Fresh morning delivery within 3 hours across Calicut.",
    offers: ["Flat 10% off with code OCCASIONS10", "Complimentary heartfelt note card"],
    includes: [
      "26-Inch Elongated Low Oasis Base",
      "Fresh Ruffled Pink Carnations",
      "White Daisy Chrysanthemums",
      "Lavender & Purple Button Poms",
      "Pure White Carnations",
      "Delicate Gypsophila Baby's Breath",
      "Lush Emerald Foliage & Salal Leaves",
    ],
    badge: "26\" Low Long Runner",
  },
  {
    id: "table-red-roses-16-ferrero-heart",
    slug: "red-roses-16-ferrero-rocher-heart-arrangement",
    name: "Red roses / 16 Ferrero Rocher heart arrangement",
    price: 2100,
    category: "table-decor",
    categoryLabel: "Table Decor",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647428/occasions/products/table-decor/table-decor-red-roses-16-ferrero-rocher-heart-arrangement.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647442/occasions/products/table-decor/table-decor-side-view-red-rose-and-gold-chocolate-bouquet.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647433/occasions/products/table-decor/table-decor-side-view-heart-shaped-roses-and-gold-chocolates.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647435/occasions/products/table-decor/table-decor-side-view-luxury-red-rose-and-golden-chocolate-bouquet.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647433/occasions/products/table-decor/table-decor-side-view-half-roses-half-golden-chocolates-heart.png"
    ],
    rating: 5.0,
    reviewsCount: 56,
    description: "Magnificent romantic heart-shaped floral centerpiece artfully split in two halves: deep velvet red roses on one side and 16 golden Ferrero Rocher hazelnut chocolates on the other, framed with baby's breath and emerald salal leaves. An irresistible romantic focal point for candlelight dinners, anniversary tables, and Valentine celebrations.",
    deliveryInfo: "Express delivery within 2-3 hours across Calicut in temperature-controlled vans.",
    offers: ["Complimentary handwritten message card in wax seal", "Flat 10% off with code OCCASIONS10"],
    includes: [
      "Heart-Shaped Floral Oasis Display Box",
      "Fresh Red Velvet Dutch Roses",
      "16 Authentic Ferrero Rocher Chocolates",
      "Gypsophila & Foliage Accents",
    ],
    badge: "Heart Centerpiece",
  },
  {
    id: "table-30-inch-grand-floral-runner",
    slug: "30-inch-grand-floral-table-arrangement",
    name: "30\" Grand floral table arrangement featuring roses, carnations & chrysanthemums",
    price: 5500,
    category: "table-decor",
    categoryLabel: "Table Decor",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647428/occasions/products/table-decor/table-decor-30-5500.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647436/occasions/products/table-decor/table-decor-side-view-pastel-dome-shaped-floral-arrangement.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647434/occasions/products/table-decor/table-decor-side-view-lush-mixed-flower-arrangement-on-white.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647434/occasions/products/table-decor/table-decor-side-view-lush-pastel-floral-mound-centerpiece.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647441/occasions/products/table-decor/table-decor-side-view-rear-view-pink-and-peach-floral-arrangement.png",
    ],
    rating: 5.0,
    reviewsCount: 62,
    description: "Massive 30-inch grand luxury floral table arrangement overflowing with dozens of pastel and peach roses, hot pink & blush carnations, lavender chrysanthemums, ruby hypericum berries, and fine gypsophila. A showstopping centerpiece engineered for grand wedding banquets, gala dinners, and prestigious presidential dining tables.",
    deliveryInfo: "Hand-delivered and placed on banquet tables by Occasions florists.",
    offers: ["Includes complimentary candle votives", "Flat 10% off with code OCCASIONS10"],
    includes: [
      "30-Inch Heavy-Duty Table Base",
      "Dozens of Fresh Roses (Blush, Peach & Cream)",
      "Dual-Tone Carnations & Purple Mums",
      "Ruby Hypericum Berries & Foliage",
    ],
    badge: "30\" Grand Centerpiece",
  },
  {
    id: "table-24-inch-red-white-roses",
    slug: "24-inch-red-and-white-roses-table-arrangement",
    name: "24\" Red & White Roses Floral Table Arrangement",
    price: 1800,
    category: "table-decor",
    categoryLabel: "Table Decor",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647426/occasions/products/table-decor/table-decor-24-1800.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647432/occasions/products/table-decor/table-decor-side-view-elegant-red-and-white-floral-centerpiece.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647432/occasions/products/table-decor/table-decor-side-view-elegant-red-rose-and-daisy-floral-centerpiece.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647442/occasions/products/table-decor/table-decor-side-view-romantic-mixed-flower-bouquet-arrangement.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647435/occasions/products/table-decor/table-decor-side-view-lush-red-white-and-pink-floral-mound.png",
    ],
    rating: 4.9,
    reviewsCount: 44,
    description: "Stately 24-inch low elongated floral table arrangement combining passionate red roses, pristine white roses, ruffled pink carnations, fresh white button chrysanthemums, delicate gypsophila baby's breath, and deep green foliage. Perfect for festive dining tables, banquet runners, and celebratory gatherings.",
    deliveryInfo: "Fresh morning delivery within 3 hours across Calicut.",
    offers: ["Flat 10% off with code OCCASIONS10", "Complimentary heartfelt note card"],
    includes: [
      "24-Inch Low Long Oasis Base",
      "Fresh Red Dutch & Avalanche White Roses",
      "Ruffled Pink Carnations",
      "White Button Chrysanthemums",
      "Gypsophila Sprays & Foliage",
    ],
    badge: "24\" Low Long Runner",
  },
  {
    id: "table-golden-sunshine-rose-centerpiece",
    slug: "golden-sunshine-rose-table-centerpiece",
    name: "Golden Sunshine Rose Table Centerpiece",
    price: 2200,
    category: "table-decor",
    categoryLabel: "Table Decor",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647428/occasions/products/table-decor/table-decor-golden-sunshine-rose-table-centerpiece.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647444/occasions/products/table-decor/table-decor-side-view-yellow-rose-and-greenery-centerpiece-1.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647444/occasions/products/table-decor/table-decor-side-view-yellow-rose-and-greenery-centerpiece.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647444/occasions/products/table-decor/table-decor-side-view-yellow-rose-cascading-floral-arrangement.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647429/occasions/products/table-decor/table-decor-side-view-back-view-of-yellow-rose-centerpiece.png",
    ],
    rating: 5.0,
    reviewsCount: 36,
    description: "Radiant elongated floral table centerpiece arrangement handcrafted with velvety golden sunshine yellow roses, delicate sprays of white gypsophila baby's breath, and lush emerald cedar foliage in a low oasis base. An uplifting and cheerful focal point designed to bring warmth and elegance to dining tables, celebratory banquets, and special family gatherings.",
    deliveryInfo: "Fresh morning delivery within 3 hours across Calicut.",
    offers: ["Flat 10% off with code OCCASIONS10", "Complimentary heartfelt note card"],
    includes: [
      "Low Elongated Oasis Foam Table Base",
      "Fresh Golden Sunshine Yellow Dutch Roses",
      "Delicate White Gypsophila Baby's Breath",
      "Lush Emerald Cedar & Salal Leaves",
      "Protective Moisture Barrier Lining",
    ],
    badge: "Sunshine Centerpiece",
  },
  // ==================== WREATHS PRODUCTS (/wreaths) ====================
  {
    id: "wreath-pink-white-floral",
    slug: "pink-and-white-floral-wreath",
    name: "Pink and White Floral Wreath",
    price: 6000,
    category: "wreaths",
    categoryLabel: "Wreaths",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647448/occasions/products/wreath/wreath-pink-and-white-floral-wreath.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647454/occasions/products/wreath/wreath-side-view-symmetrical-pink-and-white-floral-wreath.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647450/occasions/products/wreath/wreath-side-view-elegant-pink-and-white-floral-wreath.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647454/occasions/products/wreath/wreath-side-view-side-view-pink-and-white-floral-wreath.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647450/occasions/products/wreath/wreath-side-view-backside-of-a-lush-floral-wreath.png",
    ],
    rating: 5.0,
    reviewsCount: 46,
    description: "Graceful circular standing tribute wreath handcrafted with snowy white chrysanthemums, delicate pink garden roses, ethereal gypsophila baby's breath, and fresh green foliage. A tender and solemn expression of love, honor, and heartfelt remembrance.",
    deliveryInfo: "Dignified, respectful priority delivery directly to church, memorial hall, or residence in and around Calicut.",
    offers: ["Complimentary personalized memorial ribbon banner", "Free handwritten condolence card"],
    includes: [
      "28-Inch Circular Memorial Wreath Ring",
      "Fresh White Chrysanthemums & Pink Roses",
      "Delicate White Gypsophila Baby's Breath",
      "Lush Emerald Foliage & Moisture Base",
      "Standing Wooden Display Easel Option",
    ],
    badge: "Circular Ring Tribute",
  },
  {
    id: "wreath-white-floral-cross-matching-bouquets",
    slug: "white-floral-cross-with-matching-bouquets",
    name: "White Floral Cross with Matching Bouquets (3ft / 2ft)",
    price: 5500,
    category: "wreaths",
    categoryLabel: "Wreaths",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647455/occasions/products/wreath/wreath-white-floral-cross-with-matching-bouquets.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647454/occasions/products/wreath/wreath-side-view-white-floral-cross-wreath.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647453/occasions/products/wreath/wreath-side-view-side-profile-white-floral-cross.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647453/occasions/products/wreath/wreath-side-view-side-profile-white-floral-cross-1.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647449/occasions/products/wreath/wreath-side-view-back-view-of-a-white-floral-cross-wreath.png",
    ],
    rating: 5.0,
    reviewsCount: 39,
    description: "Solemn and majestic handcrafted 3ft / 2ft sacred standing floral cross paired with two matching circular tribute bouquets, densely woven with pristine white chrysanthemums, delicate white roses, ethereal gypsophila baby's breath, and subtle emerald leaves. A complete ceremonial tribute ensemble offering profound reverence and timeless grace.",
    deliveryInfo: "Dignified, punctual priority delivery and on-site easel positioning directly at church, memorial chapel, or residence in and around Calicut.",
    offers: ["Complimentary personalized gold-lettered tribute sash", "Free heartfelt sympathy note card"],
    includes: [
      "3ft x 2ft Handcrafted Solid Floral Cross",
      "2 Matching Circular Floral Tribute Bouquets",
      "Fresh White Chrysanthemums & Avalanche White Roses",
      "Delicate Gypsophila Baby's Breath Accents",
      "Sturdy Wooden Display Easel Stand",
    ],
    badge: "Sacred Cross & Bouquets",
  },
  {
    id: "wreath-red-rose-cross-white-flowers",
    slug: "red-rose-cross-among-white-flowers",
    name: "Red Rose Cross Among White Flowers",
    price: 5500,
    category: "wreaths",
    categoryLabel: "Wreaths",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647448/occasions/products/wreath/wreath-red-rose-cross-among-white-flowers.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647453/occasions/products/wreath/wreath-side-view-red-rose-cross-of-white-flowers.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647451/occasions/products/wreath/wreath-side-view-floral-cross-wreath-profile.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647453/occasions/products/wreath/wreath-side-view-side-profile-white-and-red-floral-cross.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647449/occasions/products/wreath/wreath-side-view-back-view-of-a-floral-cross-wreath.png",
    ],
    rating: 5.0,
    reviewsCount: 45,
    description: "Reverent and stately standing sacred floral cross handcrafted with a vibrant central crucifix of rich red roses embraced by a dense border of snowy white chrysanthemums, delicate gypsophila baby's breath, and subtle greenery. A poignant tribute symbolizing divine love, everlasting devotion, and eternal grace.",
    deliveryInfo: "Dignified, punctual priority delivery and on-site easel presentation directly to church, chapel, or residence in and around Calicut.",
    offers: ["Complimentary custom printed sympathy sash", "Free handwritten condolence note card"],
    includes: [
      "Handcrafted Sacred Floral Cross Wreath",
      "Center Red Velvet Rose Inlay",
      "Dense Snow-White Chrysanthemums Border",
      "Delicate Gypsophila Baby's Breath",
      "Solid Wooden Display Easel Stand",
    ],
    badge: "Sacred Cross Tribute",
  },
  {
    id: "wreath-white-chrysanthemum-peach-rose",
    slug: "white-chrysanthemum-and-peach-rose-bouquet",
    name: "White Chrysanthemum and Peach Rose Tribute Bouquet",
    price: 3500,
    category: "wreaths",
    categoryLabel: "Wreaths",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647455/occasions/products/wreath/wreath-white-chrysanthemum-and-peach-rose-bouquet.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647452/occasions/products/wreath/wreath-side-view-peach-and-white-floral-dome.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647453/occasions/products/wreath/wreath-side-view-peach-roses-and-white-mum-floral-wreath.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647452/occasions/products/wreath/wreath-side-view-peach-roses-and-white-chrysanthemum-dome.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647450/occasions/products/wreath/wreath-side-view-backside-of-a-lush-floral-wreath-copy.png",
    ],
    rating: 4.9,
    reviewsCount: 38,
    description: "Serene circular dome memorial tribute arrangement handcrafted with fresh snowy white chrysanthemums, velvety peach avalanche roses, and rich evergreen foliage. A graceful expression of sympathy, warmth, and enduring love.",
    deliveryInfo: "Respectful, punctual priority delivery directly to memorial service, chapel, or family home in and around Calicut.",
    offers: ["Complimentary printed condolence ribbon", "Free heartfelt memorial note card"],
    includes: [
      "Circular Dome Memorial Floral Tribute",
      "Fresh White Button & Daisy Chrysanthemums",
      "Pastel Peach Avalanche Roses",
      "Lush Evergreen Cedar & Foliage Base",
    ],
    badge: "Circular Tribute",
  },
  {
    id: "wreath-lush-pastel-floral-dome",
    slug: "lush-pastel-floral-dome-arrangement",
    name: "Lush Pastel Floral Dome Arrangement",
    price: 4000,
    category: "wreaths",
    categoryLabel: "Wreaths",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647447/occasions/products/wreath/wreath-lush-pastel-floral-dome-arrangement.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647454/occasions/products/wreath/wreath-side-view-vibrant-pink-and-purple-floral-wreath.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647451/occasions/products/wreath/wreath-side-view-lush-pink-and-purple-floral-wreath.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647451/occasions/products/wreath/wreath-side-view-lush-pink-rose-and-chrysanthemum-dome.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647449/occasions/products/wreath/wreath-side-view-back-view-of-a-lush-floral-wreath.png",

    ],
    rating: 5.0,
    reviewsCount: 52,
    description: "Magnificent grand luxury spherical dome memorial floral arrangement meticulously handcrafted with hundreds of premium pink roses, purple and lavender chrysanthemums, vibrant pink gerberas, delicate gypsophila baby's breath, and rich evergreen cedar foliage. An awe-inspiring tribute masterpiece offering the highest expression of honor, reverence, and enduring legacy.",
    deliveryInfo: "VIP white-glove priority delivery in dedicated vehicle with on-site memorial placement in and around Calicut.",
    offers: ["Complimentary luxury custom gold-embossed silk tribute ribbon", "Personalized archival condolence keepsake book"],
    includes: [
      "Grand Luxury Circular Dome Floral Tribute",
      "Dozens of Fresh Pink Garden Roses",
      "Vibrant Pink Gerberas & Purple Chrysanthemums",
      "Ethereal Gypsophila & Dense Evergreen Cedar Base",
      "Moisture-Preserving Display Base",
    ],
    badge: "Grand Luxury Tribute",
  },
  {
    id: "wreath-pastel-floral-blue-banner",
    slug: "pastel-floral-wreath-with-blue-banner",
    name: "Pastel Floral Wreath with Blue Banner",
    price: 4000,
    category: "wreaths",
    categoryLabel: "Wreaths",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647448/occasions/products/wreath/wreath-pastel-floral-wreath-with-blue-banner.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647452/occasions/products/wreath/wreath-side-view-pastel-floral-wreath-on-white.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647452/occasions/products/wreath/wreath-side-view-pastel-floral-wreath-with-blue-ribbon.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647452/occasions/products/wreath/wreath-side-view-pastel-floral-wreath-with-blue-ribbon-1.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647449/occasions/products/wreath/wreath-side-view-back-view-of-a-lush-floral-wreath-1.png",
    ],
    rating: 5.0,
    reviewsCount: 41,
    description: "Elegant circular memorial tribute wreath ring artfully hand-woven with soft lavender and white daisy chrysanthemums, blush pink and cream roses, airy gypsophila baby's breath, and a customizable sky-blue memorial tribute sash across the center. A dignified and comforting expression of sympathy, remembrance, and devotion.",
    deliveryInfo: "Dignified, punctual priority delivery directly to church, memorial service, or family home in and around Calicut.",
    offers: ["Complimentary customized printed memorial banner sash", "Free handwritten condolence card"],
    includes: [
      "26-Inch Circular Tribute Wreath Ring",
      "Fresh Lavender & White Chrysanthemums",
      "Blush Pink & Ivory Roses",
      "Customizable Sky-Blue Tribute Banner Sash",
      "Display Easel Stand Option",
    ],
    badge: "Banner Tribute Ring",
  },
  {
    id: "wreath-white-floral-memorial-tribute-ribbon",
    slug: "white-floral-memorial-wreath-with-tribute-ribbon",
    name: "White Floral Memorial Wreath with Tribute Ribbon",
    price: 3000,
    category: "wreaths",
    categoryLabel: "Wreaths",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647455/occasions/products/wreath/wreath-white-floral-memorial-wreath-with-tribute-ribbon.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647455/occasions/products/wreath/wreath-side-view-white-floral-wreath-with-blue-ribbon.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647454/occasions/products/wreath/wreath-side-view-white-floral-wreath-with-blue-ribbon-1.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647451/occasions/products/wreath/wreath-side-view-elegant-white-floral-wreath-with-blue-ribbon-1.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647449/occasions/products/wreath/wreath-side-view-back-view-of-lush-white-floral-wreath.png",
    ],
    rating: 5.0,
    reviewsCount: 58,
    description: "Prestigious grand circular memorial tribute wreath densely handcrafted with immaculate Avalanche white roses, snowy white chrysanthemums, delicate gypsophila baby's breath, and deep emerald foliage, highlighted by an official institutional tribute ribbon sash across the center. A distinguished floral tribute crafted for dignitaries, medical & academic institutions, and prominent memorial services.",
    deliveryInfo: "VIP white-glove priority delivery and on-site ceremonial easel placement directly at venue in and around Calicut.",
    offers: ["Complimentary customized institutional printed tribute ribbon", "Personalized gold-embossed condolence message card"],
    includes: [
      "30-Inch Grand Circular Memorial Tribute Wreath",
      "Dozens of Fresh Avalanche White Roses",
      "Dense Snow-White Button Chrysanthemums",
      "Custom Printed Official Tribute Ribbon Sash",
      "Heavy-Duty Wooden Display Easel Stand",
    ],
    badge: "VIP Memorial Tribute",
  },
  {
    id: "wreath-elegant-white-floral-blue-ribbon",
    slug: "elegant-white-floral-wreath-with-blue-ribbon",
    name: "Elegant White Floral Wreath with Blue Ribbon",
    price: 2500,
    category: "wreaths",
    categoryLabel: "Wreaths",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647447/occasions/products/wreath/wreath-elegant-white-floral-wreath-with-blue-ribbon.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647448/occasions/products/wreath/wreath-side-view-angled-white-floral-wreath-with-blue-ribbon.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647450/occasions/products/wreath/wreath-side-view-elegant-white-floral-wreath-on-white-background.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647455/occasions/products/wreath/wreath-side-view-white-floral-wreath-with-blue-ribbon-copy.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647450/occasions/products/wreath/wreath-side-view-back-view-of-white-floral-wreath.png",
    ],
    rating: 4.9,
    reviewsCount: 43,
    description: "Pristine circular tribute wreath ring artfully hand-woven with snowy white gerbera daisies, fresh white roses, button chrysanthemums, cloud-like gypsophila baby's breath, and a customizable sky-blue tribute ribbon banner across the center. A graceful, solemn offering of sympathy and heartfelt condolence.",
    deliveryInfo: "Dignified, punctual delivery directly to church, memorial hall, or residence in and around Calicut.",
    offers: ["Complimentary custom-printed memorial sash ribbon", "Free condolence message note card"],
    includes: [
      "24-Inch Circular Floral Tribute Wreath Ring",
      "Fresh White Gerbera Daisies & Dutch White Roses",
      "Snow-White Button Chrysanthemums",
      "Customizable Sky-Blue Tribute Ribbon Sash",
      "Display Easel Stand Option",
    ],
    badge: "Tribute Ring",
  },
  {
    id: "wreath-elegant-white-floral-tribute",
    slug: "elegant-white-floral-tribute-wreath",
    name: "Elegant White Floral Tribute Wreath",
    price: 2000,
    category: "wreaths",
    categoryLabel: "Wreaths",
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647446/occasions/products/wreath/wreath-elegant-white-floral-tribute-wreath.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647448/occasions/products/wreath/wreath-side-view-angled-white-floral-wreath-with-blue-ribbon-1.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647451/occasions/products/wreath/wreath-side-view-elegant-white-floral-wreath-with-blue-ribbon-1-copy.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647454/occasions/products/wreath/wreath-side-view-white-floral-wreath-with-blue-ribbon-1-copy.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647449/occasions/products/wreath/wreath-side-view-back-view-of-a-white-floral-wreath.png",
    ],
    rating: 4.9,
    reviewsCount: 37,
    description: "Dignified circular memorial tribute wreath ring crafted with pure white roses, daisy chrysanthemums, delicate white tulips, gypsophila baby's breath, and lush emerald leaves, highlighted by a customizable memorial name sash across the center. A graceful and timeless tribute to honor beloved memories.",
    deliveryInfo: "Dignified, punctual delivery directly to church, memorial hall, or residence in and around Calicut.",
    offers: ["Complimentary personalized memorial name ribbon banner", "Free heartfelt sympathy message card"],
    includes: [
      "22-Inch Circular Tribute Wreath Ring",
      "Fresh Avalanche White Roses & Lilies",
      "Snow-White Daisy & Button Chrysanthemums",
      "Custom Name Printed Ribbon Banner",
      "Display Easel Stand Option",
    ],
    badge: "Memorial Tribute Ring",
  },
];

export function getProductsByCategory(
  category: "flower" | "cakes" | "special-occasions" | "our-highlights" | "table-decor" | "wreaths" | "addons"
): Product[] {
  return CATALOG_PRODUCTS.filter((p) => p.category === category);
}

export function getTableDecorProducts(): Product[] {
  return CATALOG_PRODUCTS.filter((p) => p.category === "table-decor");
}

export function getWreathProducts(): Product[] {
  return CATALOG_PRODUCTS.filter((p) => p.category === "wreaths");
}


export const EXCLUDED_FROM_GENERAL_BOUQUETS = new Set([
  "flower-oriental-sunset-lily-bouquet",
  "sunset-oriental-lily-bouquet",
  "flower-gladiolus-pink-stately-bouquet",
  "stately-pink-gladiolus-bouquet",
  "flower-tropical-heliconia-cascade-bouquet",
  "tropical-heliconia-cascade-bouquet",
  "flower-rajnigandha-fragrant-bunch",
  "fragrant-rajnigandha-tuberose-bunch",
  "flower-30-white-roses",
  "30-white-roses-sheeve-bouquet",
  "bouquet-ivory-elegance",
  "ivory-elegance",
]);

export function getFlowerBaskets(): Product[] {
  return CATALOG_PRODUCTS.filter(
    (p) =>
      p.category === "flower" &&
      !EXCLUDED_FROM_GENERAL_BOUQUETS.has(p.id) &&
      !EXCLUDED_FROM_GENERAL_BOUQUETS.has(p.slug) &&
      (p.basketType !== undefined ||
        p.id === "flower-9" ||
        p.id === "flower-10" ||
        p.id.startsWith("flower-basket-") ||
        p.name.toLowerCase().includes("basket") ||
        p.slug.toLowerCase().includes("basket") ||
        p.name.toLowerCase().includes("container") ||
        p.slug.toLowerCase().includes("container"))
  );
}

export function getFlowerBouquets(): Product[] {
  return CATALOG_PRODUCTS.filter(
    (p) =>
      p.category === "flower" &&
      !EXCLUDED_FROM_GENERAL_BOUQUETS.has(p.id) &&
      !EXCLUDED_FROM_GENERAL_BOUQUETS.has(p.slug) &&
      p.basketType === undefined &&
      !p.name.toLowerCase().includes("basket") &&
      !p.slug.toLowerCase().includes("basket") &&
      !p.name.toLowerCase().includes("container") &&
      !p.slug.toLowerCase().includes("container") &&
      !p.name.toLowerCase().includes("box") &&
      (p.name.toLowerCase().includes("bouquet") ||
        p.description.toLowerCase().includes("bouquet") ||
        p.description.toLowerCase().includes("hand-tied") ||
        p.id.startsWith("bouquet-") ||
        p.id === "flower-lily-celestial-daisy" ||
        p.id === "bouquet-orchid-symphony")
  );
}

export function getProductsForFlower(flower: string): Product[] {
  const raw = flower.toLowerCase().trim();
  const flowerMap: Record<string, string> = {
    lilies: "lily",
    lily: "lily",
    lillies: "lily",
    lilly: "lily",
    roses: "rose",
    rose: "rose",
    orchids: "orchid",
    orchid: "orchid",
    sunflowers: "sunflower",
    sunflower: "sunflower",
    jasmine: "jasmine",
    jasmines: "jasmine",
    carnations: "carnation",
    carnation: "carnation",
    gerberas: "gerbera",
    gerbera: "gerbera",
    gladiolus: "gladiolus",
    gladioli: "gladiolus",
    rajnigandha: "rajnigandha",
    tuberose: "rajnigandha",
    heliconia: "heliconia",
    heliconias: "heliconia",
    chrysanthemums: "chrysanthemum",
    chrysanthemum: "chrysanthemum",
    tulips: "tulip",
    tulip: "tulip",
  };
  const norm = flowerMap[raw] || raw.replace(/s$/, "");

  const matched = CATALOG_PRODUCTS.filter((p) => {
    // Only flower category items
    if (p.category !== "flower") return false;

    const name = (p.name || "").toLowerCase();
    const slug = (p.slug || "").toLowerCase();
    const id = (p.id || "").toLowerCase();
    const includes = (p.includes || []).join(" ").toLowerCase();

    // Reject non-bouquet/basket items, cakes, add-ons, church arches, table runners, and wreaths
    if (name.includes("cake") || id.includes("cake") || id.startsWith("addon-") || id === "flower-11" || id === "flower-12") return false;
    if (name.includes("altar") || name.includes("arch") || name.includes("aisle") || name.includes("pew")) return false;
    if (name.includes("wreath") || name.includes("cross") || name.includes("runner") || name.includes("centerpiece")) return false;

    if (norm === "sunflower") {
      return (
        name.includes("sunflower") ||
        slug.includes("sunflower") ||
        id === "bouquet-sunshine-pink-charm" ||
        id === "bouquet-golden-bloom-luxury" ||
        id === "bouquet-sunflower-serenade" ||
        id === "bouquet-sunshine-orchids" ||
        id === "bouquet-5"
      );
    }

    if (norm === "rose") {
      // Exclude tuberose/rajnigandha, lilies, pure orchid bouquets
      if (
        name.includes("rajnigandha") ||
        name.includes("tuberose") ||
        slug.includes("rajnigandha") ||
        slug.includes("tuberose") ||
        id === "bouquet-orchid-symphony" ||
        id === "bouquet-golden-blush" ||
        id === "bouquet-pink-roses-purple-orchids" ||
        id === "bouquet-orchid-fantasy" ||
        slug === "orchid-fantasy" ||
        id === "flower-rajnigandha-fragrant-bunch" ||
        id === "flower-lily-celestial-daisy" ||
        id === "flower-oriental-sunset-lily-bouquet" ||
        id === "bouquet-7" ||
        id === "bouquet-purple-lily-lavender"
      ) {
        return false;
      }
      return /\brose(s)?\b/i.test(name) || /\brose(s)?\b/i.test(slug);
    }

    if (norm === "lily") {
      return (
        /\b(lily|lilies|lilly|oriental lily|casablanca|stargazer)\b/i.test(name) ||
        /\b(lily|lilies|lilly|oriental-lily|casablanca|stargazer)\b/i.test(slug) ||
        id === "flower-oriental-sunset-lily-bouquet" ||
        id === "flower-lily-celestial-daisy" ||
        id === "bouquet-7" ||
        id === "bouquet-purple-lily-lavender"
      );
    }

    if (norm === "orchid") {
      return (
        name.includes("orchid") ||
        slug.includes("orchid") ||
        id.includes("orchid") ||
        id === "flower-13" ||
        id === "bouquet-golden-blush"
      );
    }

    if (norm === "jasmine") {
      return (
        name.includes("jasmine") ||
        slug.includes("jasmine") ||
        includes.includes("jasmine") ||
        id === "bouquet-2" ||
        id === "hl-1" ||
        id === "hl-3"
      );
    }

    if (norm === "tulip") return name.includes("tulip") || slug.includes("tulip");
    if (norm === "carnation") return name.includes("carnation") || slug.includes("carnation");
    if (norm === "chrysanthemum") return name.includes("chrysanthemum") || slug.includes("chrysanthemum");
    if (norm === "gerbera") return name.includes("gerbera") || slug.includes("gerbera");
    if (norm.startsWith("gladiol")) return name.includes("gladiol") || slug.includes("gladiol");
    if (norm === "rajnigandha") return name.includes("rajnigandha") || name.includes("tuberose") || slug.includes("rajnigandha") || slug.includes("tuberose");
    if (norm === "heliconia") return name.includes("heliconia") || slug.includes("heliconia");

    return name.includes(norm) || slug.includes(norm);
  });

  if (norm === "rose") {
    const isBasket = (p: Product) =>
      p.basketType !== undefined ||
      p.id.startsWith("flower-basket-") ||
      p.id === "flower-9" ||
      p.id === "flower-10" ||
      p.name.toLowerCase().includes("basket") ||
      p.slug.toLowerCase().includes("basket");

    const baskets = matched.filter((p) => isBasket(p));
    const nonBaskets = matched.filter(
      (p) => !isBasket(p) && p.id !== "flower-30-white-roses" && p.slug !== "30-white-roses-sheeve-bouquet"
    );

    return [...baskets, ...nonBaskets];
  }

  return matched;
}

export function getProductBySlug(
  category: string,
  slug: string
): Product | undefined {
  const normCat = category.toLowerCase().trim();
  const rawSlug = decodeURIComponent(slug).toLowerCase().trim();
  const hyphenSlug = rawSlug.replace(/\s+/g, "-");

  return CATALOG_PRODUCTS.find((p) => {
    if (p.category.toLowerCase().trim() !== normCat) return false;
    const pSlug = p.slug.toLowerCase().trim();
    const pHyphen = pSlug.replace(/\s+/g, "-");
    return (
      pSlug === rawSlug ||
      pHyphen === hyphenSlug ||
      decodeURIComponent(p.slug).toLowerCase().trim() === rawSlug
    );
  });
}

export function getAllProducts(): Product[] {
  return CATALOG_PRODUCTS;
}

export function isFlowerBouquet(product: {
  category?: string;
  categoryLabel?: string;
  name?: string;
  description?: string;
  id?: string;
}): boolean {
  if (!product) return false;
  const cat = (product.category || "").toLowerCase();
  const label = (product.categoryLabel || "").toLowerCase();
  const name = (product.name || "").toLowerCase();
  const desc = (product.description || "").toLowerCase();
  const id = (product.id || "").toLowerCase();

  if (
    cat === "cakes" ||
    cat === "table-decor" ||
    cat === "table-arrangements" ||
    cat === "wreaths" ||
    cat === "our-highlights"
  ) {
    return false;
  }
  if (
    label.includes("basket") ||
    name.includes("basket") ||
    name.includes("box") ||
    desc.includes("basket") ||
    desc.includes("hat box")
  ) {
    return false;
  }
  if (
    name.includes("cake") ||
    name.includes("wreath") ||
    name.includes("arch") ||
    name.includes("car decor") ||
    name.includes("garland")
  ) {
    return false;
  }

  return (
    cat === "flower-bouquet" ||
    cat === "flower-bouquets" ||
    cat === "bouquets" ||
    label.includes("bouquet") ||
    name.includes("bouquet") ||
    desc.includes("bouquet") ||
    desc.includes("hand-tied") ||
    id.startsWith("bouquet-") ||
    id === "flower-lily-celestial-daisy"
  );
}

export function getPricePerFlower(product: {
  name?: string;
  description?: string;
  price?: number;
}): number {
  const name = (product.name || "").toLowerCase();
  const desc = (product.description || "").toLowerCase();

  if (name.includes("chrysanthemum") || desc.includes("chrysanthemum")) return 100;
  if (name.includes("sonia") || desc.includes("sonia")) return 80;
  if (name.includes("orchid") || desc.includes("orchid")) return 80;
  if (
    name.includes("oriental") ||
    desc.includes("oriental") ||
    name.includes("stargazer") ||
    desc.includes("stargazer") ||
    name.includes("tiger lily") ||
    desc.includes("tiger lily") ||
    name.includes("green world") ||
    desc.includes("green world") ||
    name.includes("sunset lily") ||
    desc.includes("sunset lily")
  ) {
    return 300;
  }
  if (name.includes("asiatic") || desc.includes("asiatic")) return 200;
  if (name.includes("lily") || desc.includes("lily") || name.includes("lilium") || desc.includes("lilium")) return 300;
  if (name.includes("gladiolus") || desc.includes("gladiolus") || name.includes("gladiol") || desc.includes("gladiol")) return 50;
  if (name.includes("rajnigandha") || desc.includes("rajnigandha") || name.includes("tuberose") || desc.includes("tuberose")) return 90;
  if (name.includes("tulip") || desc.includes("tulip")) return 95;
  if (name.includes("rose") || desc.includes("rose")) return 60;
  if (name.includes("sunflower") || desc.includes("sunflower")) return 250;
  if (name.includes("carnation") || desc.includes("carnation")) return 60;

  if (product.price && product.price > 0) {
    return Math.max(50, Math.round(product.price / 16));
  }
  return 60;
}

