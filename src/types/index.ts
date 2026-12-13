import type { CustomOptionMeta } from "@/lib/customOptions";

export interface Bouquet {
  id: string;
  slug?: string;
  category?: string;
  href?: string;
  name: string;
  subtitle: string;
  price: number;
  originalPrice?: number;
  image: string;
  occasion: 'romantic' | 'celebration' | 'sympathy' | 'wedding' | 'curated';
  rating: number;
  reviewsCount: number;
  stems: string[];
  description: string;
  instructions?: string;
  deliveryInfo?: string;
  flowerCount: string;
  scent: 'Subtle & Sweet' | 'Heirloom Rose' | 'Fresh & Green' | 'Exotic Musk';
  badge?: string;
  dimensions: string;
  basketType?: 'cane' | 'bamboo' | 'container';
  deliveryDate?: string;
  minQuantity?: number;
  customMeta?: CustomOptionMeta;
}

export interface FlowerProduct extends Bouquet {
  slug: string;
  category: string;
  images?: string[];
  colors?: string[];
  colorTag?: 'pink' | 'white' | 'red' | 'purple' | 'yellow';
  occasionsList?: string[];
  details?: string[];
  variants?: {
    id: string;
    name: string;
    price: number;
    originalPrice?: number;
    image: string;
  }[];
  ratingsCount?: number;
}

export interface CategoryInfo {
  slug: string;
  name: string;
  type: 'type' | 'occasion' | 'color';
  title: string;
  headline: string;
  description: string;
  heroImage?: string;
}

export * from "./customization";
import { ItemCustomization } from "./customization";

export interface CartItem {
  bouquet: Bouquet;
  quantity: number;
  itemRole?: 'main' | 'addon';
  selectedSize: 'Petite' | 'Signature' | 'Grand Deluxe';
  customNote?: string;
  vaseOption: boolean;
  deliveryDate?: string;
  customization?: ItemCustomization;
  deliveryPin?: string;
  deliveryArea?: string;
}
