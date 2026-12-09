import { DELIVERY_ZONES, type DeliveryTierEval } from "@/lib/delivery/config";

export interface AboutImageContent {
  src: string;
  alt: string;
}

export interface AboutTextFeature {
  title: string;
  description: string;
}

export interface AboutPurposeContent {
  tabLabel: string;
  quote: string;
  description: string;
  points: string[];
  image: AboutImageContent;
}

export interface AboutPageContent {
  hero: {
    title: string;
  };
  story: {
    badge: string;
    headingLineOne: string;
    headingLineTwo: string;
    description: string;
    quote: string;
    rating: string;
    images: {
      workshop: AboutImageContent;
      florists: AboutImageContent;
    };
    features: AboutTextFeature[];
  };
  whyChoose: {
    heading: string;
    features: AboutTextFeature[];
  };
  missionVision: {
    heading: string;
    mission: AboutPurposeContent;
    vision: AboutPurposeContent;
  };
  deliveryCoverage: {
    heading: string;
    description: string;
    unavailableDistanceLabel: string;
    unavailablePriceLabel: string;
  };
}

export const DEFAULT_ABOUT_PAGE_CONTENT: AboutPageContent = {
  hero: {
    title: "Occasions Calicut",
  },
  story: {
    badge: "Our Story",
    headingLineOne: "Bringing Happiness, One Bloom & Bite",
    headingLineTwo: "at a Time",
    description:
      "Welcome to Occasions Calicut. As the premier flower shop in Kozhikode and trusted florist and event decorators Calicut, we believe life’s most cherished milestones deserve unmatched artistry. When people discover about Occasions, they find a heritage of passion, fresh blooms, and handcrafted cakes. Today, Occasions flower and cake shop Calicut brings together bespoke bouquets, luxury gifts, and enchanting event styling to make every celebration unforgettable.",
    quote: "Every bloom has a feeling. Every occasion has a story.",
    rating: "4.9/5",
    images: {
      workshop: {
        src: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647338/occasions/about/about-story-workshop.jpg",
        alt: "Occasions pastry chefs decorating celebration cakes",
      },
      florists: {
        src: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647339/occasions/about/about-story-florists.png",
        alt: "Occasions florists arranging fresh bouquets",
      },
    },
    features: [
      {
        title: "Made with Love",
        description: "Beautiful flowers and delicious cakes, made with care.",
      },
      {
        title: "Sustainably Sourced",
        description: "Partnering with local flower farms for a greener future",
      },
    ],
  },
  whyChoose: {
    heading: "Why Choose Occasions?",
    features: [
      {
        title: "Fresh and Beautiful Flowers",
        description: "Sourced with care and arranged to last.",
      },
      {
        title: "Unique Bouquet Designs",
        description: "Original styles you won't find elsewhere.",
      },
      {
        title: "Delicious Cakes",
        description: "Sweet treats to make every celebration extra special.",
      },
      {
        title: "Easy Online Ordering",
        description: "Pick, personalize, and pay in a few taps.",
      },
      {
        title: "Careful Packaging",
        description: "Blooms arrive protected, fresh, and gift-ready.",
      },
      {
        title: "Convenient Delivery",
        description: "Choose the day and we'll bring it to the door.",
      },
    ],
  },
  missionVision: {
    heading: "Making Every Moment More Meaningful.",
    mission: {
      tabLabel: "Our Mission",
      quote: "To bloom where love is planted and provide the most exquisite floral experiences.",
      description:
        "Our mission is to empower people to express their deepest feelings through the timeless beauty of nature. We strive to provide exceptional quality, unparalleled creativity, and a service that makes gifting as joyful as receiving.",
      points: [
        "Excellence in every petal",
        "Ethical and sustainable floral sourcing",
        "Customer-centric celebration approach",
      ],
      image: {
        src: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647340/occasions/about/about-mission-interior.png",
        alt: "Occasions Mission - Luxury boutique shop interior",
      },
    },
    vision: {
      tabLabel: "Our Vision",
      quote:
        "To be the most cherished destination for heartfelt celebrations, blooming across every memory.",
      description:
        "Our vision is to become the trusted destination for fresh floral artistry, gourmet cakes, and unforgettable celebrations across Calicut and beyond. We aim to bring communities closer by curating moments of pure joy, guided by craftsmanship, creativity, and sustainability.",
      points: [
        "Inspiring connections through floral artistry",
        "Eco-friendly and sustainable celebration practices",
        "Delivering joy and smiles across generations",
      ],
      image: {
        src: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647339/occasions/about/about-vission-interior.png",
        alt: "Occasions Vision - Floral boutique interior",
      },
    },
  },
  deliveryCoverage: {
    heading: "Our Delivery Coverage",
    description:
      "Occasions with Flowers provides prompt doorstep delivery of fresh bouquets, floral arrangements, and celebration gifts in and around Calicut.",
    unavailableDistanceLabel: "Beyond {max} km",
    unavailablePriceLabel: "Delivery Unavailable",
  },
};

export const DEFAULT_ABOUT_DELIVERY_TIERS: DeliveryTierEval[] =
  DELIVERY_ZONES[0].tiers.reduce<DeliveryTierEval[]>((tiers, tier) => {
    if (tier.maxKm === null) return tiers;
    tiers.push({
      min_km: tiers.length ? tiers[tiers.length - 1].max_km : 0,
      max_km: tier.maxKm,
      charge: tier.charge ?? 0,
      label: tier.label,
      active: 1,
    });
    return tiers;
  }, []);

function asRecord(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function stringValue(value: unknown, fallback: string): string {
  return typeof value === "string" ? value : fallback;
}

function imageValue(value: unknown, fallback: AboutImageContent): AboutImageContent {
  const image = asRecord(value);
  return {
    src: stringValue(image.src, fallback.src),
    alt: stringValue(image.alt, fallback.alt),
  };
}

function featureValues(value: unknown, fallback: AboutTextFeature[]): AboutTextFeature[] {
  if (!Array.isArray(value)) return fallback;
  const parsed = value.map((item, index) => {
    const feature = asRecord(item);
    const defaultFeature = fallback[index] ?? { title: "", description: "" };
    return {
      title: stringValue(feature.title, defaultFeature.title),
      description: stringValue(feature.description, defaultFeature.description),
    };
  });
  return [
    ...parsed,
    ...fallback.slice(parsed.length),
  ];
}

function purposeValue(value: unknown, fallback: AboutPurposeContent): AboutPurposeContent {
  const purpose = asRecord(value);
  return {
    tabLabel: stringValue(purpose.tabLabel, fallback.tabLabel),
    quote: stringValue(purpose.quote, fallback.quote),
    description: stringValue(purpose.description, fallback.description),
    points: Array.isArray(purpose.points)
      ? [
          ...purpose.points.map((point, index) =>
            stringValue(point, fallback.points[index] ?? "")
          ),
          ...fallback.points.slice(purpose.points.length),
        ]
      : fallback.points,
    image: imageValue(purpose.image, fallback.image),
  };
}

export function parseAboutPageContent(value: unknown): AboutPageContent {
  let parsedValue = value;
  if (typeof value === "string") {
    try {
      parsedValue = JSON.parse(value);
    } catch (error) {
      console.warn("Could not parse saved About Us page content:", error);
      return DEFAULT_ABOUT_PAGE_CONTENT;
    }
  }

  const content = asRecord(parsedValue);
  const hero = asRecord(content.hero);
  const story = asRecord(content.story);
  const storyImages = asRecord(story.images);
  const whyChoose = asRecord(content.whyChoose);
  const missionVision = asRecord(content.missionVision);
  const deliveryCoverage = asRecord(content.deliveryCoverage);

  return {
    hero: {
      title: stringValue(hero.title, DEFAULT_ABOUT_PAGE_CONTENT.hero.title),
    },
    story: {
      badge: stringValue(story.badge, DEFAULT_ABOUT_PAGE_CONTENT.story.badge),
      headingLineOne: stringValue(
        story.headingLineOne,
        DEFAULT_ABOUT_PAGE_CONTENT.story.headingLineOne
      ),
      headingLineTwo: stringValue(
        story.headingLineTwo,
        DEFAULT_ABOUT_PAGE_CONTENT.story.headingLineTwo
      ),
      description: stringValue(
        story.description,
        DEFAULT_ABOUT_PAGE_CONTENT.story.description
      ),
      quote: stringValue(story.quote, DEFAULT_ABOUT_PAGE_CONTENT.story.quote),
      rating: stringValue(story.rating, DEFAULT_ABOUT_PAGE_CONTENT.story.rating),
      images: {
        workshop: imageValue(
          storyImages.workshop,
          DEFAULT_ABOUT_PAGE_CONTENT.story.images.workshop
        ),
        florists: imageValue(
          storyImages.florists,
          DEFAULT_ABOUT_PAGE_CONTENT.story.images.florists
        ),
      },
      features: featureValues(story.features, DEFAULT_ABOUT_PAGE_CONTENT.story.features),
    },
    whyChoose: {
      heading: stringValue(whyChoose.heading, DEFAULT_ABOUT_PAGE_CONTENT.whyChoose.heading),
      features: featureValues(
        whyChoose.features,
        DEFAULT_ABOUT_PAGE_CONTENT.whyChoose.features
      ),
    },
    missionVision: {
      heading: stringValue(
        missionVision.heading,
        DEFAULT_ABOUT_PAGE_CONTENT.missionVision.heading
      ),
      mission: purposeValue(
        missionVision.mission,
        DEFAULT_ABOUT_PAGE_CONTENT.missionVision.mission
      ),
      vision: purposeValue(
        missionVision.vision,
        DEFAULT_ABOUT_PAGE_CONTENT.missionVision.vision
      ),
    },
    deliveryCoverage: {
      heading: stringValue(
        deliveryCoverage.heading,
        DEFAULT_ABOUT_PAGE_CONTENT.deliveryCoverage.heading
      ),
      description: stringValue(
        deliveryCoverage.description,
        DEFAULT_ABOUT_PAGE_CONTENT.deliveryCoverage.description
      ),
      unavailableDistanceLabel: stringValue(
        deliveryCoverage.unavailableDistanceLabel,
        DEFAULT_ABOUT_PAGE_CONTENT.deliveryCoverage.unavailableDistanceLabel
      ),
      unavailablePriceLabel: stringValue(
        deliveryCoverage.unavailablePriceLabel,
        DEFAULT_ABOUT_PAGE_CONTENT.deliveryCoverage.unavailablePriceLabel
      ),
    },
  };
}
