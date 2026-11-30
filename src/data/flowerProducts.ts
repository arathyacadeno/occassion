import { FlowerProduct, CategoryInfo } from "@/types";

export const CATEGORIES_DATA: Record<string, CategoryInfo> = {
  // BY TYPE
  roses: {
    slug: "roses",
    name: "Roses",
    type: "type",
    title: "Artisanal Rose Collection",
    headline: "Exquisite hand-tied rose bouquets sourced from premier Dutch and highland gardens.",
    description: "Discover velvety long-stem red roses, soft blush garden roses, and pristine white blossoms arranged with fragrant eucalyptus and bespoke ribbons. Handcrafted daily for delivery across Calicut.",
    heroImage: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647380/occasions/products/flower-bouquet/flower-bouquet-scarlet-bloom-elegance.jpg",
  },
  bouquets: {
    slug: "bouquets",
    name: "Bouquets",
    type: "type",
    title: "Signature Handcrafted Bouquets",
    headline: "Masterfully designed floral bouquets celebrating nature's most vivid seasonal blooms.",
    description: "From lush pastel garden arrangements to dramatic floral hampers and exotic orchid cascades, our signature bouquets are hand-tied with love and signature wrapping.",
    heroImage: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647376/occasions/products/flower-bouquet/flower-bouquet-golden-blush-orchid-rose.png",
  },
  tulips: {
    slug: "tulips",
    name: "Tulips",
    type: "type",
    title: "Fresh Dutch Tulips",
    headline: "Crisp, vibrant Holland tulips curated for modern elegance and timeless charm.",
    description: "Straight from Dutch floral farms, our pristine tulips feature graceful stems, silky petals, and luminous colors that open gracefully over days.",
    heroImage: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647361/occasions/categories/categories-flower-bouquet.jpg",
  },
  sunflowers: {
    slug: "sunflowers",
    name: "Sunflowers",
    type: "type",
    title: "Golden Sunshine Sunflowers",
    headline: "Radiant, uplifting sunflowers that bring warmth, happiness, and bright energy.",
    description: "Bold golden petals paired with delicate chamomile and fresh greenery. Hand-picked sunflowers known for their long-lasting vitality and cheerful presence.",
    heroImage: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647413/occasions/products/flower-bouquet/flower-bouquet-sunshine-orchids.png",
  },
  lilies: {
    slug: "lilies",
    name: "Lilies",
    type: "type",
    title: "Fragrant Oriental Lilies",
    headline: "Majestic Casablanca and Asiatic lilies celebrated for pure fragrance and sculptured blooms.",
    description: "Unmatched in aromatic luxury, our oriental lilies create a lavish statement in any room with dramatic star-shaped blooms and lush verdant foliage.",
    heroImage: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647384/occasions/products/flower-bouquet/flower-bouquet-white-casablanca-lilies.jpg",
  },
  orchids: {
    slug: "orchids",
    name: "Orchids",
    type: "type",
    title: "Exotic Orchid Collection",
    headline: "Stunning exotic purple and white orchids symbolizing beauty, luxury, and strength.",
    description: "Admire long-lasting premium orchid stems and bouquets, thoughtfully arranged for elegant home décor and memorable gifts across Calicut.",
    heroImage: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647421/occasions/products/general/orchid.jpg",
  },
  chrysanthemums: {
    slug: "chrysanthemums",
    name: "Chrysanthemums",
    type: "type",
    title: "Vibrant Chrysanthemum Collection",
    headline: "Cheerful, long-lasting chrysanthemum blooms full of warmth and vitality.",
    description: "Brighten any celebration with fresh pink, white, and golden chrysanthemums artfully arranged in hand-tied bouquets and artisanal baskets.",
    heroImage: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647361/occasions/categories/categories-flower-bouquet.jpg",
  },
  gerberas: {
    slug: "gerberas",
    name: "Gerberas",
    type: "type",
    title: "Vivid Gerbera Daisy Collection",
    headline: "Vibrant, cheerful gerberas radiating pure joy and celebration.",
    description: "Celebrate happy moments with colorful gerbera daisy bouquets and arrangements, handcrafted with fresh foliage and signature styling.",
    heroImage: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647416/occasions/products/general/gerbera.jpg",
  },
  carnations: {
    slug: "carnations",
    name: "Carnations",
    type: "type",
    title: "Classic Carnation Collection",
    headline: "Ruffled, delicately scented carnations symbolizing fascination, love, and distinction.",
    description: "Delight in rich crimson, blush pink, and pure white carnations combined with gypsophila and lush greenery for long-lasting freshness.",
    heroImage: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647361/occasions/products/general/carnations.jpg",
  },
  gladiolus: {
    slug: "gladiolus",
    name: "Gladiolus",
    type: "type",
    title: "Stately Gladiolus Collection",
    headline: "Tall, dramatic sword lilies symbolizing strength of character, honor, and elegance.",
    description: "Graceful, towering spikes adorned with vivid pink and white blooms, perfect for grand celebrations, centerpieces, and floral decor.",
    heroImage: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647417/occasions/products/general/gladiolus.jpg",
  },
  rajnigandha: {
    slug: "rajnigandha",
    name: "Rajnigandha",
    type: "type",
    title: "Fragrant Rajnigandha (Tuberose) Collection",
    headline: "Intoxicatingly fragrant tuberose spikes carrying rich floral tradition and purity.",
    description: "Pure white, night-blooming tuberose stems radiating an unforgettable sweet fragrance, cherished for poojas, weddings, and special events.",
    heroImage: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647422/occasions/products/general/rajnigandha.jpg",
  },
  heliconia: {
    slug: "heliconia",
    name: "Heliconia",
    type: "type",
    title: "Exotic Heliconia Collection",
    headline: "Spectacular tropical hanging lobster-claw blooms with dramatic colors.",
    description: "Architectural, lush tropical heliconia stems making bold and modern floral statements for celebrations and upscale arrangements.",
    heroImage: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647418/occasions/branding/heliconia.png",
  },
  jasmine: {
    slug: "jasmine",
    name: "Jasmine",
    type: "type",
    title: "Fragrant Jasmine Collection",
    headline: "Traditional, sweetly scented Madurai jasmine blooms and celebratory floral creations.",
    description: "Cherished for weddings, festive moments, and sacred celebrations in Calicut and surrounding areas, our fragrant jasmine creations bring timeless elegance and enchanting aroma.",
    heroImage: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647361/occasions/categories/categories-flower-bouquet.jpg",
  },
  jasmines: {
    slug: "jasmine",
    name: "Jasmine",
    type: "type",
    title: "Fragrant Jasmine Collection",
    headline: "Traditional, sweetly scented Madurai jasmine blooms and celebratory floral creations.",
    description: "Cherished for weddings, festive moments, and sacred celebrations in Calicut and surrounding areas, our fragrant jasmine creations bring timeless elegance and enchanting aroma.",
    heroImage: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647361/occasions/categories/categories-flower-bouquet.jpg",
  },
  lily: {
    slug: "lilies",
    name: "Lilies",
    type: "type",
    title: "Fragrant Oriental Lilies",
    headline: "Majestic Casablanca and Asiatic lilies celebrated for pure fragrance and sculptured blooms.",
    description: "Unmatched in aromatic luxury, our oriental lilies create a lavish statement in any room with dramatic star-shaped blooms and lush verdant foliage.",
    heroImage: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647384/occasions/products/flower-bouquet/flower-bouquet-white-casablanca-lilies.jpg",
  },
  rose: {
    slug: "roses",
    name: "Roses",
    type: "type",
    title: "Artisanal Rose Collection",
    headline: "Exquisite hand-tied rose bouquets sourced from premier Dutch and highland gardens.",
    description: "Discover velvety long-stem red roses, soft blush garden roses, and pristine white blossoms arranged with fragrant eucalyptus and bespoke ribbons. Handcrafted daily for delivery across Calicut.",
    heroImage: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647380/occasions/products/flower-bouquet/flower-bouquet-scarlet-bloom-elegance.jpg",
  },
  orchid: {
    slug: "orchids",
    name: "Orchids",
    type: "type",
    title: "Exotic Orchid Collection",
    headline: "Stunning exotic purple and white orchids symbolizing beauty, luxury, and strength.",
    description: "Admire long-lasting premium orchid stems and bouquets, thoughtfully arranged for elegant home décor and memorable gifts across Calicut.",
    heroImage: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647421/occasions/products/general/orchid.jpg",
  },
  sunflower: {
    slug: "sunflowers",
    name: "Sunflowers",
    type: "type",
    title: "Golden Sunshine Sunflowers",
    headline: "Radiant, uplifting sunflowers that bring warmth, happiness, and bright energy.",
    description: "Bold golden petals paired with delicate chamomile and fresh greenery. Hand-picked sunflowers known for their long-lasting vitality and cheerful presence.",
    heroImage: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647413/occasions/products/flower-bouquet/flower-bouquet-sunshine-orchids.png",
  },
  carnation: {
    slug: "carnations",
    name: "Carnations",
    type: "type",
    title: "Classic Carnation Collection",
    headline: "Ruffled, delicately scented carnations symbolizing fascination, love, and distinction.",
    description: "Delight in rich crimson, blush pink, and pure white carnations combined with gypsophila and lush greenery for long-lasting freshness.",
    heroImage: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647361/occasions/products/general/carnations.jpg",
  },
  gerbera: {
    slug: "gerberas",
    name: "Gerberas",
    type: "type",
    title: "Vivid Gerbera Daisy Collection",
    headline: "Vibrant, cheerful gerberas radiating pure joy and celebration.",
    description: "Celebrate happy moments with colorful gerbera daisy bouquets and arrangements, handcrafted with fresh foliage and signature styling.",
    heroImage: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647416/occasions/products/general/gerbera.jpg",
  },
  chrysanthemum: {
    slug: "chrysanthemums",
    name: "Chrysanthemums",
    type: "type",
    title: "Vibrant Chrysanthemum Collection",
    headline: "Cheerful, long-lasting chrysanthemum blooms full of warmth and vitality.",
    description: "Brighten any celebration with fresh pink, white, and golden chrysanthemums artfully arranged in hand-tied bouquets and artisanal baskets.",
    heroImage: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647361/occasions/categories/categories-flower-bouquet.jpg",
  },

  // BY OCCASION
  anniversary: {
    slug: "anniversary",
    name: "Anniversary Flowers",
    type: "occasion",
    title: "Anniversary Romance Collection",
    headline: "Express timeless devotion with romantic red roses and intoxicating luxury bouquets.",
    description: "Celebrate milestones and enduring love with curated floral expressions, fine chocolates, and delicate fragrant petals designed for unforgettable anniversary surprises.",
    heroImage: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647380/occasions/products/flower-bouquet/flower-bouquet-scarlet-bloom-elegance.jpg",
  },
  birthday: {
    slug: "birthday",
    name: "Birthday Flowers",
    type: "occasion",
    title: "Celebration Birthday Blooms",
    headline: "Bright, festive flower bouquets and cake hampers to spark birthday smiles.",
    description: "Make birthdays truly special with vibrant multi-colored blooms, delicious gourmet cakes, and cheerful hand-tied arrangements delivered on their special day.",
    heroImage: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647376/occasions/products/flower-bouquet/flower-bouquet-golden-blush-orchid-rose.png",
  },
  wedding: {
    slug: "wedding",
    name: "Wedding Flowers",
    type: "occasion",
    title: "Boutique Wedding Florals",
    headline: "Bespoke bridal bouquets, wedding stage flowers, and car decor for your dream day.",
    description: "Handcrafted bridal roses, imported orchids, and cascading garlands tailored for grand wedding celebrations in Calicut and surrounding areas.",
    heroImage: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647361/occasions/categories/categories-flower-bouquet.jpg",
  },
  "mothers-day": {
    slug: "mothers-day",
    name: "Mother's Day Flowers",
    type: "occasion",
    title: "Mother's Day Floral Tributes",
    headline: "Gentle pinks, delicate carnations, and soft garden roses honoring maternal love.",
    description: "Show gratitude and adoration with soft pastel blooms and comforting scents created specifically to make every mother feel uniquely cherished.",
    heroImage: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647378/occasions/products/flower-bouquet/flower-bouquet-pink-blush-roses.png",
  },
  congratulations: {
    slug: "congratulations",
    name: "Congratulations Flowers",
    type: "occasion",
    title: "Celebration & Congratulations",
    headline: "Triumphant floral bouquets honoring achievements, milestones, and new chapters.",
    description: "Celebrate promotions, graduations, and joyful new beginnings with bold, uplifting blooms that radiate optimism and prestige.",
    heroImage: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647421/occasions/branding/occasion-congratulations.png",
  },
  "get-well-soon": {
    slug: "get-well-soon",
    name: "Get Well Soon Flowers",
    type: "occasion",
    title: "Healing & Recovery Flowers",
    headline: "Uplifting fresh blooms and soothing arrangements to bring comfort and vitality.",
    description: "Brighten someone's recovery with vibrant sunflowers, cheerful daisies, and fragrant seasonal blooms hand-arranged for hospital and home delivery in Calicut.",
    heroImage: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647421/occasions/branding/occasion-get-well-soon.jpg",
  },
  condolences: {
    slug: "condolences",
    name: "Condolence & Sympathy Flowers",
    type: "occasion",
    title: "Sympathy & Condolence Tributes",
    headline: "Dignified white lilies, carnations, and serene wreaths expressing heartfelt condolences.",
    description: "Express your deepest sympathies with elegant white floral arrangements, standing tributes, and wreaths handcrafted with care for delivery in Calicut.",
    heroImage: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647420/occasions/branding/occasion-condolences.jpg",
  },
  "best-wishes": {
    slug: "best-wishes",
    name: "Best Wishes Flowers",
    type: "occasion",
    title: "Best Wishes & Blessings",
    headline: "Radiant floral bouquets sharing warm wishes, optimism, and bright beginnings.",
    description: "Send warm wishes and encouragement with vibrant orchids, fresh roses, and artisanal arrangements created for memorable life milestones.",
    heroImage: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647420/occasions/branding/occasion-best-wishes.jpg",
  },
  "thank-you": {
    slug: "thank-you",
    name: "Thank You Flowers",
    type: "occasion",
    title: "Gratitude & Appreciation Blooms",
    headline: "Heartfelt floral bouquets expressing warmth and sincere gratitude.",
    description: "Show meaningful appreciation with curated pastel roses, fragrant carnations, and elegant mixed bouquets delivered across Calicut.",
    heroImage: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647421/occasions/branding/occasion-thank-you.jpg",
  },

  // BY COLOR
  "pink-flowers": {
    slug: "pink-flowers",
    name: "Pink Flowers",
    type: "color",
    title: "Blush & Pink Bloom Collection",
    headline: "Feminine, graceful pink roses, tulips, and peonies in tender pastel shades.",
    description: "Symbolizing affection, sweetness, and admiration, our pink flower selection brings tenderness and contemporary romance to any gifting moment.",
    heroImage: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647378/occasions/products/flower-bouquet/flower-bouquet-pink-blush-roses.png",
  },
  "white-flowers": {
    slug: "white-flowers",
    name: "White Flowers",
    type: "color",
    title: "Pristine White & Ivory Florals",
    headline: "Pure white lilies, ivory garden roses, and snow-white tulips for minimalist serenity.",
    description: "Understated elegance at its finest. Crisp white petals evoke peace, purity, and refined sophistication for modern interiors and solemn occasions.",
    heroImage: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647384/occasions/products/flower-bouquet/flower-bouquet-white-cloud-perfection.png",
  },
  "red-flowers": {
    slug: "red-flowers",
    name: "Red Flowers",
    type: "color",
    title: "Passionate Red Blooms",
    headline: "Deep ruby red Dutch roses and passionate crimson bouquets crafted with intensity.",
    description: "The definitive symbol of profound love and admiration. Saturated velvet reds that command attention and convey timeless romance.",
    heroImage: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647380/occasions/products/flower-bouquet/flower-bouquet-scarlet-bloom-elegance.jpg",
  },
  "purple-flowers": {
    slug: "purple-flowers",
    name: "Purple Flowers",
    type: "color",
    title: "Royal Purple & Lavender Botanicals",
    headline: "Regal Dendrobium orchids, violet tulips, and lavender blossoms of enchanting beauty.",
    description: "Evoking royalty and creative luxury, our purple floral collection provides deep jewel tones and captivating exotic accents.",
    heroImage: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647380/occasions/products/flower-bouquet/flower-bouquet-rose-garden-bliss.png",
  },
  "yellow-flowers": {
    slug: "yellow-flowers",
    name: "Yellow Flowers",
    type: "color",
    title: "Warm Yellow & Gold Sunshine",
    headline: "Cheerful sunflowers, golden tulips, and warm yellow Asiatic lilies full of optimism.",
    description: "Infuse every space with golden radiance and warmth. Perfect for wishing wellness, celebrating friendship, or brightening someone's day.",
    heroImage: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647383/occasions/products/flower-bouquet/flower-bouquet-sunshine-and-peach-orchids.jpg",
  },
  all: {
    slug: "all",
    name: "All Flowers",
    type: "type",
    title: "The Complete Occasions Floral Collection",
    headline: "Explore our complete gallery of farm-fresh roses, tulips, lilies, and signature bouquets.",
    description: "Browse every handcrafted floral arrangement available for same-day and scheduled delivery throughout Calicut and surrounding areas.",
    heroImage: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647376/occasions/products/flower-bouquet/flower-bouquet-golden-blush-orchid-rose.png",
  },
};

export const FLOWER_PRODUCTS: FlowerProduct[] = [
  // ==================== ROSES ====================
  {
    id: "roses-white-rose-bouquet",
    slug: "white-rose-bouquet",
    category: "roses",
    name: "White Rose Bouquet",
    subtitle: "Pristine Polar Star White Roses in Crisp Wrapping",
    price: 2199,
    rating: 4.9,
    reviewsCount: 47,
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647384/occasions/products/flower-bouquet/flower-bouquet-white-cloud-perfection.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647384/occasions/products/flower-bouquet/flower-bouquet-white-cloud-perfection.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647378/occasions/products/flower-bouquet/flower-bouquet-pink-blush-roses.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647380/occasions/products/flower-bouquet/flower-bouquet-scarlet-bloom-elegance.jpg",
    ],
    occasion: "wedding",
    colorTag: "white",
    occasionsList: ["wedding", "anniversary", "congratulations"],
    stems: [
      "22 Polar Star White Roses",
      "Fragrant Waxflowers",
      "Italian Ruscus Greenery",
      "Monochrome White & Slate Wrap",
      "Pearl White Satin Ribbon",
    ],
    description:
      "A testament to timeless sophistication. Twenty-two pristine white garden roses radiating pure grace and calmness. Ideal for elegant weddings, congratulations, and peace-filled occasions.",
    flowerCount: "22 Pure White Stems",
    scent: "Fresh & Green",
    badge: "Minimalist Luxe",
    dimensions: "48cm H × 36cm W",
    colors: ["Pure Ivory", "Blush Pink", "Classic Crimson"],
    details: [
      "Long-lasting white petals that unfurl gently over 7-10 days",
      "Comes in recyclable eco-luxe floral packaging",
      "Temperature-controlled local delivery in Calicut",
    ],
  },
  {
    id: "roses-premium-red-roses",
    slug: "premium-red-roses",
    category: "roses",
    name: "Premium Red Roses",
    subtitle: "36 Grand Stems in Heavy Embossed Gift Box",
    price: 3299,
    rating: 5.0,
    reviewsCount: 93,
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647380/occasions/products/flower-bouquet/flower-bouquet-scarlet-bloom-elegance.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647380/occasions/products/flower-bouquet/flower-bouquet-scarlet-bloom-elegance.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647378/occasions/products/flower-bouquet/flower-bouquet-pink-blush-roses.png",
    ],
    occasion: "romantic",
    colorTag: "red",
    occasionsList: ["anniversary", "romantic"],
    stems: [
      "36 Extra-Large Grand Red Roses",
      "Lush Salal Leaves",
      "Signature Occasions Round Gift Box",
      "Golden Grosgrain Ribbon",
    ],
    description:
      "For moments requiring nothing short of breathtaking grandeur. Thirty-six hand-selected extra large Dutch red roses presented in our signature embossed luxury hatbox. The ultimate grand gesture.",
    flowerCount: "36 Deluxe Stems",
    scent: "Heirloom Rose",
    badge: "Signature Collection",
    dimensions: "55cm H × 42cm W",
    colors: ["Velvet Red", "Soft Blush", "Royal Mixed"],
    details: [
      "Presented in reusable premium velvet-touch hatbox",
      "Floral foam sponge keeps flowers hydrated for days without vase",
      "Includes complimentary box of artisanal chocolates",
    ],
  },
  {
    id: "roses-mixed-rose-bouquet",
    slug: "mixed-rose-bouquet",
    category: "roses",
    name: "Mixed Rose Bouquet",
    subtitle: "Harmony of Crimson, Blush, Cream & Peach Roses",
    price: 2499,
    rating: 4.8,
    reviewsCount: 39,
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647380/occasions/products/flower-bouquet/flower-bouquet-rose-garden-bliss.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647380/occasions/products/flower-bouquet/flower-bouquet-rose-garden-bliss.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647378/occasions/products/flower-bouquet/flower-bouquet-pink-blush-roses.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647380/occasions/products/flower-bouquet/flower-bouquet-scarlet-bloom-elegance.jpg",
    ],
    occasion: "celebration",
    colorTag: "pink",
    occasionsList: ["birthday", "anniversary", "congratulations"],
    stems: [
      "Red, Pink, Peach & White Roses",
      "Chamomile Flowers",
      "Hypericum Berries",
      "Eucalyptus Sprays",
    ],
    description:
      "A rich visual tapestry of harmonizing pastel and vibrant roses. Blending crimson passion, delicate blush, warm peach, and cream in a celebratory joyful composition.",
    flowerCount: "25 Harmonious Stems",
    scent: "Heirloom Rose",
    badge: "Florist Choice",
    dimensions: "46cm H × 38cm W",
    colors: ["Pastel Medley", "Sunset Warmth", "Blush Trio"],
    details: [
      "Artisan-assembled for optimal color contrast and depth",
      "Wrapped in double-layer Korean floral paper",
      "Guaranteed fresh delivery with 7-day vase life",
    ],
  },
  {
    id: "roses-long-stem-roses",
    slug: "long-stem-roses",
    category: "roses",
    name: "Long Stem Roses",
    subtitle: "60cm Tall Ecuadorian Single-Origin Red Roses",
    price: 2799,
    rating: 5.0,
    reviewsCount: 51,
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647380/occasions/products/flower-bouquet/flower-bouquet-scarlet-bloom-elegance.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647380/occasions/products/flower-bouquet/flower-bouquet-scarlet-bloom-elegance.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647384/occasions/products/flower-bouquet/flower-bouquet-white-cloud-perfection.png",
    ],
    occasion: "romantic",
    colorTag: "red",
    occasionsList: ["anniversary", "romantic", "wedding"],
    stems: [
      "18 Long-Stem (60cm) Red Roses",
      "Smilax Foliage",
      "French Kraft Paper Wrap",
      "Satin Drawstring Bow",
    ],
    description:
      "Unmatched length and theatrical stature. These 60cm extra-long stems feature immense velvet blooms that stand proud in high-profile glass vases. Pure luxury.",
    flowerCount: "18 Tall Ecuadorian Stems",
    scent: "Heirloom Rose",
    badge: "Extra Tall",
    dimensions: "60cm H × 32cm W",
    colors: ["Crimson Red", "Ivory White"],
    details: [
      "Hand-trimmed stems conditioned for immediate vase display",
      "Includes care guide for maximizing vase longevity",
    ],
  },

  // ==================== BOUQUETS ====================
  {
    id: "bouquets-celebration-floral-cake-hamper",
    slug: "celebration-floral-and-cake-hamper",
    category: "bouquets",
    name: "Celebration Floral & Cake Hamper",
    subtitle: "Fresh Blooms with Gourmet Birthday Cake",
    price: 1799,
    rating: 4.9,
    reviewsCount: 82,
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647376/occasions/products/flower-bouquet/flower-bouquet-golden-blush-orchid-rose.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647376/occasions/products/flower-bouquet/flower-bouquet-golden-blush-orchid-rose.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647420/occasions/branding/occasion-birthday.jpg",
    ],
    occasion: "celebration",
    colorTag: "yellow",
    occasionsList: ["birthday", "congratulations"],
    stems: [
      "Bright Gerberas & Carnations",
      "Yellow Asiatic Lilies",
      "Chamomile Blooms",
      "500g Fresh Cream Truffle Cake",
      "Personalized Calicut Greeting Card",
    ],
    description:
      "Our signature online combo delivered anywhere in Kozhikode city. A vibrant fresh flower bouquet paired with a delectable, carefully selected chocolate truffle cake.",
    flowerCount: "20 stems + 1/2 kg Cake",
    scent: "Fresh & Green",
    badge: "Bestseller Combo",
    dimensions: "40cm H × 35cm W",
    colors: ["Vibrant Medley", "Pastel Sun"],
    details: [
      "Delivered simultaneously by specialized delivery executive",
      "Cake carefully arranged and chilled for delivery",
    ],
  },
  {
    id: "bouquets-exotic-orchid-cascade",
    slug: "exotic-orchid-cascade",
    category: "bouquets",
    name: "Exotic Orchid Cascade",
    subtitle: "Dendrobium Purple Orchids & Anthuriums",
    price: 1599,
    rating: 5.0,
    reviewsCount: 41,
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647380/occasions/products/flower-bouquet/flower-bouquet-rose-garden-bliss.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647380/occasions/products/flower-bouquet/flower-bouquet-rose-garden-bliss.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647383/occasions/products/flower-bouquet/flower-bouquet-sunshine-orchids.png",
    ],
    occasion: "curated",
    colorTag: "purple",
    occasionsList: ["anniversary", "congratulations"],
    stems: [
      "Imported Purple Dendrobium Orchids",
      "Tropical Anthuriums",
      "Song of India Foliage",
      "Areca Palm Sprays",
    ],
    description:
      "Long-lasting exotic orchids with deep jewel tones. Perfect for anniversaries, stage gifts, and VIP presentations in Calicut.",
    flowerCount: "16-18 luxury stems",
    scent: "Exotic Musk",
    badge: "14+ Days Vase Life",
    dimensions: "50cm H × 40cm W",
    colors: ["Deep Purple", "Magenta Violet"],
    details: [
      "Known for outstanding longevity in Kerala's coastal climate",
      "Subtle tropical gloss with dramatic vertical architecture",
    ],
  },
  {
    id: "bouquets-luxury-pastel-blossom",
    slug: "luxury-pastel-blossom-bouquet",
    category: "bouquets",
    name: "Luxury Pastel Blossom Bouquet",
    subtitle: "Blush Peonies, Ranunculus & Garden Greens",
    price: 2699,
    rating: 4.9,
    reviewsCount: 68,
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647376/occasions/products/flower-bouquet/flower-bouquet-golden-blush-orchid-rose.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647376/occasions/products/flower-bouquet/flower-bouquet-golden-blush-orchid-rose.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647361/occasions/categories/categories-flower-bouquet.jpg",
    ],
    occasion: "curated",
    colorTag: "pink",
    occasionsList: ["mothers-day", "birthday", "anniversary"],
    stems: [
      "Pastel Peonies",
      "Blush Spray Roses",
      "Sweet Peas & Astilbe",
      "Feather Ferns",
    ],
    description:
      "A whimsical, dreamy cloud of delicate blossoms. Crafted for lovers of cottage garden charm with soft peach, powder pink, and cream tones.",
    flowerCount: "28 Delicate Blooms",
    scent: "Subtle & Sweet",
    badge: "Trending",
    dimensions: "44cm H × 36cm W",
    colors: ["Pastel Blossom", "Blush Cream"],
    details: [
      "Soft texture contrast with fluffy peony layers",
      "Tied with hand-torn raw-edge chiffon ribbon",
    ],
  },

  // ==================== TULIPS ====================
  {
    id: "tulips-crisp-white-royal-tulips",
    slug: "crisp-white-royal-tulips",
    category: "tulips",
    name: "Crisp White Royal Tulips",
    subtitle: "Minimalist Pure White Tulips in Clean Kraft Wrap",
    price: 2299,
    rating: 4.8,
    reviewsCount: 36,
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647361/occasions/categories/categories-flower-bouquet.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647361/occasions/categories/categories-flower-bouquet.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647361/occasions/categories/categories-flower-bouquet.jpg",
    ],
    occasion: "curated",
    colorTag: "white",
    occasionsList: ["congratulations", "wedding"],
    stems: [
      "15 White Royal Dutch Tulips",
      "Broad Tulip Foliage",
      "Neutral Scandinavian Paper Wrap",
    ],
    description:
      "Minimalism redefined. Pristine ivory white tulips celebrating clean lines, organic geometry, and quiet luxury. The favored pick for modern architectural interiors.",
    flowerCount: "15 Pure Stems",
    scent: "Fresh & Green",
    badge: "Nordic Style",
    dimensions: "40cm H × 28cm W",
    colors: ["Snow White", "Dutch Pink"],
    details: [
      "Architectural elegance suited for clear cylinder vases",
      "Arrives closed in bud to guarantee longest home vase life",
    ],
  },
  {
    id: "tulips-sunset-orange-dutch-tulips",
    slug: "sunset-orange-dutch-tulips",
    category: "tulips",
    name: "Sunset Orange Dutch Tulips",
    subtitle: "Glowing Amber and Tangerine Dutch Tulips",
    price: 2399,
    rating: 5.0,
    reviewsCount: 29,
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647361/occasions/categories/categories-flower-bouquet.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647361/occasions/categories/categories-flower-bouquet.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647361/occasions/categories/categories-flower-bouquet.jpg",
    ],
    occasion: "celebration",
    colorTag: "yellow",
    occasionsList: ["birthday", "congratulations"],
    stems: [
      "18 Sunset Amber & Orange Tulips",
      "Fresh Green Accents",
      "Warm Sand Ribbon",
    ],
    description:
      "Bursting with incandescent vitality, these orange tulips replicate the warm golden glow of a Kerala beach sunset. Energetic, optimistic, and deeply memorable.",
    flowerCount: "18 Sunset Stems",
    scent: "Fresh & Green",
    badge: "Seasonal Pick",
    dimensions: "42cm H × 30cm W",
    colors: ["Sunset Orange", "Sunshine Yellow"],
    details: [
      "Rich color saturation that brightens living and dining spaces",
      "Comes with cold gel pack packaging",
    ],
  },
  {
    id: "tulips-purple-velvet-emperor-tulips",
    slug: "purple-velvet-emperor-tulips",
    category: "tulips",
    name: "Purple Velvet Emperor Tulips",
    subtitle: "Deep Regal Violet Tulips with Silky Petals",
    price: 2599,
    rating: 4.9,
    reviewsCount: 31,
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647361/occasions/categories/categories-flower-bouquet.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647361/occasions/categories/categories-flower-bouquet.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647361/occasions/categories/categories-flower-bouquet.jpg",
    ],
    occasion: "curated",
    colorTag: "purple",
    occasionsList: ["anniversary", "birthday"],
    stems: [
      "16 Royal Purple Emperor Tulips",
      "Silvery Leaves",
      "Luxe Eggplant Purple Ribbon",
    ],
    description:
      "Rare deep violet tulips with an iridescent sheen. An opulent, dramatic floral statement fit for connoisseurs of distinctive botanicals.",
    flowerCount: "16 Regal Stems",
    scent: "Fresh & Green",
    badge: "Rare Variety",
    dimensions: "40cm H × 28cm W",
    colors: ["Regal Violet", "Dutch Pink"],
    details: [
      "Sourced exclusively from specialized Dutch bulb growers",
      "Delivered in protective bespoke cone wrapping",
    ],
  },

  // ==================== SUNFLOWERS ====================


  {
    id: "bouquet-sunshine-pink-charm",
    slug: "sunshine-pink-charm-bouquet",
    category: "sunflowers",
    name: "Sunshine & Pink Charm Bouquet",
    subtitle: "Golden Sunflowers, Vibrant Pink Gerberas & Gypsophila Wrap",
    price: 1350,
    rating: 4.9,
    reviewsCount: 19,
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647413/occasions/products/flower-bouquet/flower-bouquet-sunshine-pink-charm-bouquet.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647413/occasions/products/flower-bouquet/flower-bouquet-sunshine-pink-charm-bouquet.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647407/occasions/products/flower-bouquet/flower-bouquet-side-view-49-whatsapp-image-2026-10-26-at-12-06-14-pm.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647406/occasions/products/flower-bouquet/flower-bouquet-side-view-49-whatsapp-image-2026-10-26-at-12-06-14-pm-1.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647406/occasions/products/flower-bouquet/flower-bouquet-side-view-49-whatsapp-image-2026-10-26-at-12-06-14-pm-2.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647407/occasions/products/flower-bouquet/flower-bouquet-side-view-49-whatsapp-image-2026-10-26-at-12-06-14-pm-3.jpg",
    ],
    occasion: "celebration",
    colorTag: "yellow",
    occasionsList: ["birthday", "congratulations", "cheer-up"],
    stems: [
      "Radiant Golden Sunflower Bloom",
      "Hot Pink Gerbera Daisies",
      "Purple Chrysanthemum Micro-Blooms",
      "Delicate White Gypsophila Fillers",
      "Gold-Trimmed White Korean Floral Wrap",
      "Golden Satin Ribbon Bow",
    ],
    description:
      "A joyful celebration bouquet blending a striking golden sunflower, bright pink gerberas, and purple micro-blooms cushioned in airy clouds of white gypsophila, presented in gold-edged designer wrapping.",
    flowerCount: "Mixed Cheerful Meadow Bouquet",
    scent: "Fresh & Green",
    badge: "Popular",
    dimensions: "50cm H × 35cm W",
    colors: ["Sunny Yellow", "Hot Pink", "Purple", "Crisp White"],
    details: [
      "Vibrant contrast of warm sunflower and cheerful pink gerberas",
      "Airy baby's breath fillers adding soft texture and volume",
      "Deluxe gold-rimmed presentation wrap with double-fold satin ribbon",
    ],
  },
  {
    id: "bouquet-golden-bloom-luxury",
    slug: "golden-bloom-luxury-bouquet",
    category: "sunflowers",
    name: "Golden Bloom Luxury Bouquet",
    subtitle: "Grand Sunflowers & Purple Statice Premium Presentation",
    price: 2000,
    rating: 4.9,
    reviewsCount: 28,
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647406/occasions/products/flower-bouquet/flower-bouquet-side-view-48-04_front_angle.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647406/occasions/products/flower-bouquet/flower-bouquet-side-view-48-04_front_angle.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647405/occasions/products/flower-bouquet/flower-bouquet-side-view-48-01_side_angle.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647406/occasions/products/flower-bouquet/flower-bouquet-side-view-48-02_side_view.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647406/occasions/products/flower-bouquet/flower-bouquet-side-view-48-03_close_up.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647375/occasions/products/flower-bouquet/flower-bouquet-golden-bloom-luxury-bouquet.jpg",
    ],
    occasion: "celebration",
    colorTag: "yellow",
    occasionsList: ["congratulations", "birthday", "anniversary"],
    stems: [
      "10+ Premium Open-Faced Sunflowers",
      "Vibrant Purple Statice Accents",
      "Lush Emerald Fern & Ruscus Greens",
      "Deluxe Gold-Trimmed Multi-Fold Wrap",
      "Silky Golden Ribbon Bow",
    ],
    description:
      "A grand, opulent arrangement of blooming golden sunflowers complemented by exotic purple floral accents and fresh emerald greenery. Beautifully styled in crisp gold-edged designer wrapping and finished with a lavish satin bow.",
    flowerCount: "Grand Luxury Sunflower Bouquet",
    scent: "Fresh & Green",
    badge: "Luxury Choice",
    dimensions: "55cm H × 45cm W",
    colors: ["Golden Yellow", "Royal Purple", "Emerald Green"],
    details: [
      "Abundant display of fresh, open-faced golden sunflowers",
      "Contrasting purple micro-blooms and structured foliage",
      "Signature deluxe presentation wrapping with matching satin ribbon",
    ],
  },
  {
    id: "bouquet-sunflower-serenade",
    slug: "sunflower-serenade",
    category: "sunflowers",
    name: "Sunflower Serenade",
    subtitle: "Radiant Sunflowers with Satin Ribbon & Gift Tag",
    price: 800,
    rating: 4.9,
    reviewsCount: 22,
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647413/occasions/products/flower-bouquet/flower-bouquet-sunflower-bouquet-with-ribbon-tag.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647413/occasions/products/flower-bouquet/flower-bouquet-sunflower-bouquet-with-ribbon-tag.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647408/occasions/products/flower-bouquet/flower-bouquet-side-view-50-sunflower_bouquet_front_view.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647408/occasions/products/flower-bouquet/flower-bouquet-side-view-50-sunflower_bouquet_three_quarter_view.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647408/occasions/products/flower-bouquet/flower-bouquet-side-view-50-sunflower_bouquet_side_view.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647408/occasions/products/flower-bouquet/flower-bouquet-side-view-50-sunflower_bouquet_back_view.png",
    ],
    occasion: "celebration",
    colorTag: "yellow",
    occasionsList: ["congratulations", "birthday", "just-because"],
    stems: [
      "Large Blooming Golden Sunflowers",
      "Lush Emerald Ruscus Leaves",
      "Layered Crisp Paper Wrapping",
      "Silky Yellow Ribbon with 'Especially For You' Keepsake Tag",
    ],
    description:
      "A radiant sunflower bouquet showcasing bold golden blooms and lush greenery, enveloped in layered ivory wrap with a flowing yellow satin ribbon and keepsake gift tag.",
    flowerCount: "Handcrafted Sunflower Bouquet",
    scent: "Fresh & Green",
    badge: "Bestseller",
    dimensions: "45cm H × 30cm W",
    colors: ["Golden Yellow", "Emerald Green"],
    details: [
      "Large premium sunflowers with deep dark centers",
      "Multi-layered presentation wrap with delicate satin ribbon",
      "Comes with personalized 'Especially For You' message tag",
    ],
  },
  {
    id: "bouquet-sunshine-orchids",
    slug: "sunshine-orchids",
    category: "sunflowers",
    name: "Sunshine & Orchids",
    subtitle: "Sunflowers, Purple Orchids & Gypsophila Wrap",
    price: 1450,
    rating: 4.9,
    reviewsCount: 14,
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647413/occasions/products/flower-bouquet/flower-bouquet-sunshine-orchids.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647413/occasions/products/flower-bouquet/flower-bouquet-sunshine-orchids.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647392/occasions/products/flower-bouquet/flower-bouquet-side-view-28-01_front_view.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647392/occasions/products/flower-bouquet/flower-bouquet-side-view-28-02_side_angle.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647393/occasions/products/flower-bouquet/flower-bouquet-side-view-28-04_back_view.png",
    ],
    occasion: "celebration",
    colorTag: "yellow",
    occasionsList: ["congratulations"],
    stems: [
      "Bright Sunflowers",
      "Striking Purple Orchids",
      "Delicate Gypsophila Fillers",
      "Pastel Pink & White Paper Wrapping",
    ],
    description:
      "A vibrant arrangement featuring bright sunflowers, striking purple orchids, and delicate gypsophila, beautifully wrapped in white and soft pink paper with a matching ribbon.",
    flowerCount: "Mixed Exotic Bouquet",
    scent: "Fresh & Green",
    badge: "New",
    dimensions: "45cm H × 35cm W",
    colors: ["Gold & Purple"],
    details: [
      "Contrasting yellow sunflowers and exotic purple orchids",
      "Signature ribbon and premium wrap included",
    ],
  },

  // ==================== LILIES ====================
  {
    id: "lilies-lily-and-the-celestial-daisy",
    slug: "lily-and-the-celestial-daisy",
    category: "lilies",
    name: "Lily and the Celestial Daisy",
    subtitle: "Pink Oriental Lilies & Celestial Daisy Vase Arrangement",
    price: 1800,
    rating: 4.9,
    ratingsCount: 35,
    reviewsCount: 34,
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647384/occasions/products/flower-bouquet/flower-bouquet-white-casablanca-lilies.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647384/occasions/products/flower-bouquet/flower-bouquet-white-casablanca-lilies.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647384/occasions/products/flower-bouquet/flower-bouquet-white-casablanca-lilies.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647384/occasions/products/flower-bouquet/flower-bouquet-white-casablanca-lilies.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647384/occasions/products/flower-bouquet/flower-bouquet-white-casablanca-lilies.jpg",
    ],
    occasion: "romantic",
    colorTag: "pink",
    occasionsList: ["anniversary", "birthday", "mothers-day", "congratulations"],
    stems: [
      "Pink Oriental Lilies",
      "Celestial Daisy Sprays",
      "Eucalyptus & Broad Ruscus Foliage",
      "Keepsake Glass Vase",
      "Sheer Organza Ribbon Bow",
    ],
    description:
      "A radiant ensemble of multi-bloom Stargazer and Oriental pink lilies intertwined with delicate celestial daisies and verdant greenery. Presented in an elegant glass vase with sheer organza bow.",
    flowerCount: "6 Stems / 12 Stems / Custom Stems",
    scent: "Subtle & Sweet",
    badge: "Trending Gift",
    dimensions: "52cm H × 38cm W",
    colors: ["Blush Pink", "Celestial Daisy"],
    details: [
      "Artisanal glass vase with freshwater reservoir",
      "Buds open continuously for up to 12 days",
    ],
    variants: [
      {
        id: "6-stems",
        name: "6 Stems",
        price: 1800,
        image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647384/occasions/products/flower-bouquet/flower-bouquet-white-casablanca-lilies.jpg",
      },
      {
        id: "12-stems",
        name: "12 Stems",
        price: 3600,
        image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647384/occasions/products/flower-bouquet/flower-bouquet-white-casablanca-lilies.jpg",
      },
      {
        id: "custom",
        name: "Custom",
        price: 1800,
        image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647384/occasions/products/flower-bouquet/flower-bouquet-white-casablanca-lilies.jpg",
      },
    ],
  },
  {
    id: "lilies-pure-white-oriental-lilies",
    slug: "pure-white-oriental-lilies",
    category: "lilies",
    name: "Pure White Oriental Lilies",
    subtitle: "Massive Casablanca Lily Sprays with Intoxicating Scent",
    price: 1800,
    rating: 5.0,
    reviewsCount: 58,
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647384/occasions/products/flower-bouquet/flower-bouquet-white-casablanca-lilies.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647384/occasions/products/flower-bouquet/flower-bouquet-white-casablanca-lilies.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647362/occasions/categories/categories-table-decor.jpg",
    ],
    occasion: "curated",
    colorTag: "white",
    occasionsList: ["wedding", "anniversary", "congratulations"],
    stems: [
      "6 Multi-Bloom Casablanca Lily Stems (18+ Flowers)",
      "Broad Palm Foliage",
      "Eucalyptus Accents",
      "Silver Matte Designer Paper",
    ],
    description:
      "The queen of aromatic flowers. Each heavy stem boasts 3-4 huge trumpet-shaped flowers that perfume the entire home with exquisite natural fragrance. Pristine white petals with delicate ruffled edges.",
    flowerCount: "6 Stems / 12 Stems / Custom Stems",
    scent: "Subtle & Sweet",
    badge: "Aromatic Marvel",
    dimensions: "60cm H × 42cm W",
    colors: ["Pure White", "Stargazer Pink"],
    details: [
      "Anthers carefully de-pollened by our team to avoid staining linens",
      "Buds open sequentially over 10-14 days for lasting enjoyment",
    ],
    variants: [
      {
        id: "6-stems",
        name: "6 Stems",
        price: 1800,
        image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647384/occasions/products/flower-bouquet/flower-bouquet-white-casablanca-lilies.jpg",
      },
      {
        id: "12-stems",
        name: "12 Stems",
        price: 3600,
        image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647362/occasions/categories/categories-table-decor.jpg",
      },
      {
        id: "custom",
        name: "Custom",
        price: 1800,
        image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647384/occasions/products/flower-bouquet/flower-bouquet-white-casablanca-lilies.jpg",
      },
    ],
  },
  {
    id: "lilies-stargazer-pink-lily-bouquet",
    slug: "stargazer-pink-lily-bouquet",
    category: "lilies",
    name: "Stargazer Pink Lily Bouquet",
    subtitle: "Vivid Magenta Spotted Oriental Lilies & White Roses",
    price: 1800,
    rating: 4.9,
    reviewsCount: 46,
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647361/occasions/categories/categories-flower-bouquet.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647361/occasions/categories/categories-flower-bouquet.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647384/occasions/products/flower-bouquet/flower-bouquet-white-casablanca-lilies.jpg",
    ],
    occasion: "romantic",
    colorTag: "pink",
    occasionsList: ["anniversary", "birthday", "mothers-day"],
    stems: [
      "5 Multi-Bloom Stargazer Lilies",
      "8 Avalanche White Roses",
      "Baby's Breath",
      "Glossy Aralia Leaves",
    ],
    description:
      "Dramatic deep magenta petals bordered in snow-white and freckled with crimson specks. Paired with velvety white garden roses for a spellbinding visual and olfactory feast.",
    flowerCount: "6 Stems / 12 Stems / Custom Stems",
    scent: "Subtle & Sweet",
    badge: "Ultra Fragrant",
    dimensions: "55cm H × 40cm W",
    colors: ["Stargazer Pink", "Pure White"],
    details: [
      "Known worldwide for its deep, rich sweet fragrance",
      "Hand-tied with double-faced satin ribbon",
    ],
    variants: [
      {
        id: "6-stems",
        name: "6 Stems",
        price: 1800,
        image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647361/occasions/categories/categories-flower-bouquet.jpg",
      },
      {
        id: "12-stems",
        name: "12 Stems",
        price: 3600,
        image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647384/occasions/products/flower-bouquet/flower-bouquet-white-casablanca-lilies.jpg",
      },
      {
        id: "custom",
        name: "Custom",
        price: 1800,
        image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647361/occasions/categories/categories-flower-bouquet.jpg",
      },
    ],
  },
  {
    id: "lilies-serene-lily-carnation-sympathy",
    slug: "serene-lily-carnation-sympathy",
    category: "lilies",
    name: "Serene Lily & Carnation Sympathy",
    subtitle: "Pristine Casablanca Lilies & Snow Carnations",
    price: 1800,
    rating: 5.0,
    reviewsCount: 37,
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647380/occasions/products/flower-bouquet/flower-bouquet-rose-garden-bliss.png",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647380/occasions/products/flower-bouquet/flower-bouquet-rose-garden-bliss.png",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647384/occasions/products/flower-bouquet/flower-bouquet-white-casablanca-lilies.jpg",
    ],
    occasion: "sympathy",
    colorTag: "white",
    occasionsList: ["sympathy", "congratulations"],
    stems: [
      "White Casablanca Lilies",
      "Pristine White Carnations",
      "Leatherleaf Ferns",
      "White Satin Ribbon",
    ],
    description:
      "A dignified and serene tribute offering quiet solace. Crisp white lilies and carnations arranged with gentle grace for heartfelt condolences and respectful honors.",
    flowerCount: "6 Stems / 12 Stems / Custom Stems",
    scent: "Subtle & Sweet",
    badge: "Serenity",
    dimensions: "50cm H × 36cm W",
    colors: ["Pure White"],
    details: [
      "Includes condolence card handwritten with utmost respect",
      "Direct venue or residence delivery available in and around Calicut",
    ],
    variants: [
      {
        id: "6-stems",
        name: "6 Stems",
        price: 1800,
        image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647380/occasions/products/flower-bouquet/flower-bouquet-rose-garden-bliss.png",
      },
      {
        id: "12-stems",
        name: "12 Stems",
        price: 3600,
        image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647384/occasions/products/flower-bouquet/flower-bouquet-white-casablanca-lilies.jpg",
      },
      {
        id: "custom",
        name: "Custom",
        price: 1800,
        image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647380/occasions/products/flower-bouquet/flower-bouquet-rose-garden-bliss.png",
      },
    ],
  },
  {
    id: "gladiolus-stately-pink-gladiolus-bouquet",
    slug: "stately-pink-gladiolus-bouquet",
    category: "gladiolus",
    name: "Stately Pink Gladiolus Bouquet",
    subtitle: "Majestic Pink & White Gladiolus Floral Stems",
    price: 500,
    rating: 4.9,
    reviewsCount: 28,
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647417/occasions/products/general/gladiolus.jpg",
    images: ["https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647417/occasions/products/general/gladiolus.jpg"],
    occasion: "celebration",
    colorTag: "pink",
    occasionsList: ["anniversary", "birthday", "congratulations", "wedding"],
    stems: [
      "10 Fresh Stately Gladiolus Stems",
      "Lush Emerald Sword Foliage",
      "Signature Eco Kraft Paper / Satin Ribbon",
    ],
    description:
      "Towering spikes of exquisite blush pink and creamy white gladiolus blossoms symbolizing strength, honor, and grace. Hand-cut and curated at ₹50 per stem for memorable celebrations.",
    flowerCount: "6 Stems / 10 Stems / 12 Stems / Custom Stems",
    scent: "Fresh & Green",
    badge: "New Arrival",
    dimensions: "70cm H × 30cm W",
    colors: ["Pink", "White"],
    details: [
      "Buds bloom sequentially upward along each stem for 8-10 days",
      "Fresh daily harvest from premium botanical growers",
    ],
    variants: [
      {
        id: "6-stems",
        name: "6 Stems",
        price: 300,
        image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647417/occasions/products/general/gladiolus.jpg",
      },
      {
        id: "10-stems",
        name: "10 Stems",
        price: 500,
        image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647417/occasions/products/general/gladiolus.jpg",
      },
      {
        id: "12-stems",
        name: "12 Stems",
        price: 600,
        image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647417/occasions/products/general/gladiolus.jpg",
      },
      {
        id: "custom",
        name: "Custom",
        price: 500,
        image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647417/occasions/products/general/gladiolus.jpg",
      },
    ],
  },
  {
    id: "rajnigandha-fragrant-tuberose-bunch",
    slug: "fragrant-rajnigandha-tuberose-bunch",
    category: "rajnigandha",
    name: "Fragrant Rajnigandha (Tuberose) Bunch",
    subtitle: "Pure White Night-Blooming Tuberose Spikes",
    price: 900,
    rating: 5.0,
    reviewsCount: 34,
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647422/occasions/products/general/rajnigandha.jpg",
    images: ["https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647422/occasions/products/general/rajnigandha.jpg"],
    occasion: "celebration",
    colorTag: "white",
    occasionsList: ["anniversary", "birthday", "wedding", "congratulations"],
    stems: [
      "10 Fresh Fragrant Rajnigandha Stems",
      "Fresh Sword Leaves & Foliage",
      "Traditional Eco-friendly Wrap & Ribbon",
    ],
    description:
      "Heavenly fragrant white Rajnigandha (tuberose) flower spikes tied with natural green foliage. Celebrated for poojas, auspicious occasions, and traditional floral gifting at ₹90 per stem.",
    flowerCount: "6 Stems / 10 Stems / 12 Stems / Custom Stems",
    scent: "Subtle & Sweet",
    badge: "Most Fragrant",
    dimensions: "65cm H × 28cm W",
    colors: ["Pure White"],
    details: [
      "Naturally intoxicating sweet aroma that intensifies in the evening",
      "Buds open progressively along the spike over 7-10 days",
    ],
    variants: [
      {
        id: "6-stems",
        name: "6 Stems",
        price: 540,
        image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647422/occasions/products/general/rajnigandha.jpg",
      },
      {
        id: "10-stems",
        name: "10 Stems",
        price: 900,
        image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647422/occasions/products/general/rajnigandha.jpg",
      },
      {
        id: "12-stems",
        name: "12 Stems",
        price: 1080,
        image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647422/occasions/products/general/rajnigandha.jpg",
      },
      {
        id: "custom",
        name: "Custom",
        price: 900,
        image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647422/occasions/products/general/rajnigandha.jpg",
      },
    ],
  },  {
    id: "lilies-sunset-oriental-lily-bouquet",
    slug: "sunset-oriental-lily-bouquet",
    category: "lilies",
    name: "Sunset Oriental Lily Bouquet",
    subtitle: "Multi-Bloom Magenta & Orange Oriental Lily Sprays",
    price: 1800,
    rating: 5.0,
    reviewsCount: 38,
    image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647421/occasions/products/general/oriental-lily.jpg",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647421/occasions/products/general/oriental-lily.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647417/occasions/products/general/green-world-lily.jpg",
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647384/occasions/products/flower-bouquet/flower-bouquet-white-casablanca-lilies.jpg",
    ],
    occasion: "celebration",
    colorTag: "pink",
    occasionsList: ["anniversary", "birthday", "congratulations", "wedding"],
    stems: [
      "6 Multi-Bloom Sunset Oriental Lily Stems (18+ Flowers)",
      "Broad Emerald Foliage",
      "Signature Designer Wrap & Gold Satin Ribbon",
    ],
    description:
      "Magnificent multi-bloom Stargazer Sunset Oriental lilies displaying striking deep magenta and golden-orange trumpet petals with heady, luxurious perfume. Hand-tied at ₹300 per stem.",
    flowerCount: "4 Stems / 6 Stems / 10 Stems / 12 Stems / Custom Stems",
    scent: "Subtle & Sweet",
    badge: "Bestseller",
    dimensions: "65cm H × 45cm W",
    colors: ["Sunset Orange", "Magenta Pink"],
    details: [
      "Each stem features 3-5 massive fragrant flower heads that open over 10-14 days",
      "Pollen anthers delicately groomed by our floral masters",
    ],
    variants: [
      {
        id: "4-stems",
        name: "4 Stems",
        price: 1200,
        image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647421/occasions/products/general/oriental-lily.jpg",
      },
      {
        id: "6-stems",
        name: "6 Stems",
        price: 1800,
        image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647421/occasions/products/general/oriental-lily.jpg",
      },
      {
        id: "10-stems",
        name: "10 Stems",
        price: 3000,
        image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647421/occasions/products/general/oriental-lily.jpg",
      },
      {
        id: "12-stems",
        name: "12 Stems",
        price: 3600,
        image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647421/occasions/products/general/oriental-lily.jpg",
      },
      {
        id: "custom",
        name: "Custom",
        price: 1800,
        image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647421/occasions/products/general/oriental-lily.jpg",
      },
    ],
  },

];

// Helper functions for dynamic fetching and filtering
export function getCategoryInfo(slug: string): CategoryInfo {
  const normalized = slug.toLowerCase().trim();
  const singularToPluralMap: Record<string, string> = {
    lily: "lilies",
    rose: "roses",
    orchid: "orchids",
    sunflower: "sunflowers",
    carnation: "carnations",
    gerbera: "gerberas",
    chrysanthemum: "chrysanthemums",
    tulip: "tulips",
    jasmines: "jasmine",
    peony: "peonies",
  };
  const targetKey = singularToPluralMap[normalized] || normalized;
  if (CATEGORIES_DATA[targetKey]) {
    return CATEGORIES_DATA[targetKey];
  }
  if (CATEGORIES_DATA[normalized]) {
    return CATEGORIES_DATA[normalized];
  }
  // Fallback
  return {
    slug: normalized,
    name: normalized.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
    type: "type",
    title: `${normalized.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())} Flowers`,
    headline: "Exquisite hand-tied blooms curated for life's special occasions.",
    description: "Browse our farm-fresh flower arrangements crafted with artistry and care for same-day delivery in Calicut.",
    heroImage: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647380/occasions/products/flower-bouquet/flower-bouquet-scarlet-bloom-elegance.jpg",
  };
}

export function getProductsByCategory(categorySlug: string): FlowerProduct[] {
  const slug = categorySlug.toLowerCase().trim();

  // "all" returns all products
  if (slug === "all") {
    return FLOWER_PRODUCTS;
  }

  // 1. Direct category match (e.g. "roses", "tulips", "sunflowers", "lilies", "bouquets")
  const byCategory = FLOWER_PRODUCTS.filter((p) => p.category.toLowerCase() === slug);
  if (byCategory.length > 0) {
    return byCategory;
  }

  // 2. Occasion match (e.g. "anniversary", "birthday", "wedding", "mothers-day", "congratulations")
  const byOccasion = FLOWER_PRODUCTS.filter(
    (p) =>
      p.occasionsList?.includes(slug) ||
      p.occasion?.toLowerCase() === slug ||
      (slug === "anniversary" && p.occasion === "romantic") ||
      (slug === "birthday" && p.occasion === "celebration")
  );
  if (byOccasion.length > 0) {
    return byOccasion;
  }

  // 3. Color match (e.g. "pink-flowers", "white-flowers", "red-flowers", "purple-flowers", "yellow-flowers")
  const colorKey = slug.replace("-flowers", "").replace("flowers", "").trim();
  const byColor = FLOWER_PRODUCTS.filter(
    (p) => p.colorTag?.toLowerCase() === colorKey || p.colors?.some((c) => c.toLowerCase().includes(colorKey))
  );
  if (byColor.length > 0) {
    return byColor;
  }

  // Default fallback: return all products
  return FLOWER_PRODUCTS;
}

export function getProductBySlug(productSlug: string): FlowerProduct | undefined {
  const normSlug = productSlug.toLowerCase().trim();
  return FLOWER_PRODUCTS.find(
    (p) => p.slug.toLowerCase() === normSlug || p.id.toLowerCase() === normSlug
  );
}

export function getRelatedProducts(
  currentProductSlug: string,
  category: string,
  limit: number = 4
): FlowerProduct[] {
  const normSlug = currentProductSlug.toLowerCase().trim();
  const sameCategory = FLOWER_PRODUCTS.filter(
    (p) => p.slug.toLowerCase() !== normSlug && p.category.toLowerCase() === category.toLowerCase()
  );

  if (sameCategory.length >= limit) {
    return sameCategory.slice(0, limit);
  }

  const otherProducts = FLOWER_PRODUCTS.filter(
    (p) => p.slug.toLowerCase() !== normSlug && p.category.toLowerCase() !== category.toLowerCase()
  );

  return [...sameCategory, ...otherProducts].slice(0, limit);
}
