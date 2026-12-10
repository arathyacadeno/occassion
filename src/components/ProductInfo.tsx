"use client";

import React, { useState, useEffect, useCallback, useRef, useMemo } from "react";
import {
  Star,
  ChevronDown,
  ChevronUp,
  MapPin,
  X,
  Check,
  CheckCircle2,
  Minus,
  Plus,
  AlertTriangle,
  Info,
} from "lucide-react";
import { Product, isFlowerBouquet } from "@/data/catalog";
import {
  AllCustomOptionsConfig,
  CustomOptionMeta,
  MIN_CUSTOMIZE_FLOWERS,
  calculateTableDecorHeightPrice,
  formatHeightFeet,
  matchDefaultFlowerOption,
  normalizeHeightValue,
  resolveEffectiveCakeWeights,
  resolveEffectiveFlowerOptions,
  resolveEffectiveTableDecorConfig,
  resolveTableDecorHeightConfig,
} from "@/lib/customOptions";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useCheckout, CheckoutItem } from "@/context/CheckoutContext";
import { useAuth } from "@/context/AuthContext";
import { useAddons } from "@/context/AddonsContext";
import { ADDON_PRODUCTS } from "@/components/RecommendedAddons";
import AddonModal from "@/components/AddonModal";
import styles from "./ProductInfo.module.css";

interface ProductVariant {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
}

interface ProductInfoProps {
  product: Product;
  onVariantChange?: (variant: ProductVariant) => void;
  selectedAddons?: Record<string, number>;
  onAddonChange?: (addons: Record<string, number>) => void;
}

type LocationSuggestion = {
  pinCode: string;
  area: string;
  district: string;
  state: string;
};

const EMPTY_DELIVERY_STATUS = {
  loading: false,
  serviceable: null as boolean | null,
  distance_km: null as number | null,
  delivery_charge: null as number | null,
  area: null as string | null,
  district: null as string | null,
  state: null as string | null,
  message: null as string | null,
  tier_label: null as string | null,
};

const CAKE_SERVINGS_BY_KEY: Record<string, string> = {
  "500g": "Serves 4 – 6 people",
  "500gm": "Serves 4 – 6 people",
  "1kg": "Serves 8 – 12 people",
  "1-5kg": "Serves 12 – 16 people",
  "1.5kg": "Serves 12 – 16 people",
  "2kg": "Serves 18 – 22 people",
  "2-5kg": "Serves 24 – 28 people",
  "2.5kg": "Serves 24 – 28 people",
  "3kg": "Serves 28 – 34 people",
};

function getCakeServingEstimate(weightLabel: string): string {
  const normalized = weightLabel.toLowerCase().replace(/\s+/g, "");
  if (CAKE_SERVINGS_BY_KEY[normalized]) {
    return CAKE_SERVINGS_BY_KEY[normalized];
  }
  const kgMatch = normalized.match(/^([\d.]+)kg$/);
  if (kgMatch) {
    const grams = parseFloat(kgMatch[1]) * 1000;
    if (!isNaN(grams) && grams > 0) {
      return `Serves ${Math.max(2, Math.round(grams / 125))} – ${Math.max(4, Math.round(grams / 85))} people`;
    }
  }
  const gmMatch = normalized.match(/^([\d.]+)g(?:m|ms)?$/);
  if (gmMatch) {
    const grams = parseFloat(gmMatch[1]);
    if (!isNaN(grams) && grams > 0) {
      return `Serves ${Math.max(2, Math.round(grams / 125))} – ${Math.max(4, Math.round(grams / 85))} people`;
    }
  }
  return "Standard bakery portioning";
}

export default function ProductInfo({
  product,
  onVariantChange,
  selectedAddons = {},
  onAddonChange,
}: ProductInfoProps) {
  const { addItem } = useCart();
  const { startBuyNow } = useCheckout();
  const { isAuthenticated } = useAuth();
  const { getAddonById } = useAddons();

  const isLily =
    (product.category as string) === "lilies" ||
    (product.category as string) === "lily" ||
    product.name.toLowerCase().includes("lily") ||
    product.name.toLowerCase().includes("lilies") ||
    product.name.toLowerCase().includes("lilium");

  const isOrchid =
    (product.category as string) === "orchids" ||
    product.name.toLowerCase().includes("orchid") ||
    product.name.toLowerCase().includes("orchids");

  const isChrysanthemum =
    (product.category as string) === "chrysanthemums" ||
    (product.category as string) === "chrysanthemum" ||
    product.name.toLowerCase().includes("chrysanthemum") ||
    product.name.toLowerCase().includes("chrysanthemums");

  const isSunflower =
    (product.category as string) === "sunflowers" ||
    (product.category as string) === "sunflower" ||
    product.name.toLowerCase().includes("sunflower") ||
    product.name.toLowerCase().includes("sunflowers");

  const isRose =
    (product.category as string) === "roses" ||
    (product.category as string) === "rose" ||
    product.name.toLowerCase().includes("rose") ||
    product.name.toLowerCase().includes("roses");

  const isCarnation =
    (product.category as string) === "carnations" ||
    (product.category as string) === "carnation" ||
    product.name.toLowerCase().includes("carnation") ||
    product.name.toLowerCase().includes("carnations");

  const isGladiolus =
    (product.category as string) === "gladiolus" ||
    (product.category as string) === "gladioli" ||
    product.name.toLowerCase().includes("gladiol") ||
    (product.description && product.description.toLowerCase().includes("gladiol"));

  const isRajnigandha =
    (product.category as string) === "rajnigandha" ||
    (product.category as string) === "tuberose" ||
    product.name.toLowerCase().includes("rajnigandha") ||
    product.name.toLowerCase().includes("tuberose") ||
    (product.description && (product.description.toLowerCase().includes("rajnigandha") || product.description.toLowerCase().includes("tuberose")));

  const isCake = product.category === "cakes" || product.id.startsWith("cake-") || Boolean(product.slug?.includes("cake"));
  const isBasket =
    product.basketType !== undefined ||
    product.id.startsWith("flower-basket-") ||
    product.id.startsWith("addon-basket-") ||
    product.id === "flower-9" ||
    product.id === "flower-10" ||
    Boolean(product.categoryLabel?.toLowerCase().includes("basket")) ||
    Boolean(product.slug?.toLowerCase().includes("basket")) ||
    Boolean(product.name?.toLowerCase().includes("basket")) ||
    Boolean(product.slug?.toLowerCase().includes("container")) ||
    Boolean(product.name?.toLowerCase().includes("container"));

  const isWreath =
    product.category === "wreaths" ||
    product.id.includes("wreath") ||
    product.slug?.includes("wreath") ||
    product.name.toLowerCase().includes("wreath");

  const isTableDecor =
    product.category === "table-decor" ||
    (product.category as string) === "table-arrangements" ||
    product.id.startsWith("table-") ||
    Boolean(product.categoryLabel?.toLowerCase().includes("table")) ||
    Boolean(product.slug?.includes("table-decor")) ||
    product.name.toLowerCase().includes("table decor") ||
    product.name.toLowerCase().includes("table arrangement") ||
    product.name.toLowerCase().includes("centerpiece");

  const isBouquet = isFlowerBouquet(product) && !isBasket && !isWreath && !isCake && !isTableDecor;
  const isFlower = (product.category === "flower" || isBouquet || isBasket) && !isTableDecor;

  const isStemBased =
    !isBasket &&
    !isWreath &&
    !isCake &&
    isBouquet &&
    (isOrchid || isChrysanthemum || isSunflower || isRose || isCarnation || isLily || isGladiolus || isRajnigandha);

  const [dynamicCustomConfig, setDynamicCustomConfig] = useState<AllCustomOptionsConfig | null>(null);
  const [selectedFlowerId, setSelectedFlowerId] = useState<string | null>(null);
  const [isCustomMode, setIsCustomMode] = useState<boolean>(false);
  const [customFlowerQty, setCustomFlowerQty] = useState<number>(MIN_CUSTOMIZE_FLOWERS);
  const [customQtyDraft, setCustomQtyDraft] = useState<string | null>(null);

  const loadDynamicCustomOptions = useCallback(() => {
    fetch(`/api/custom-options?_t=${Date.now()}`, {
      cache: "no-store",
      headers: { "Cache-Control": "no-cache" },
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.success && data.options) {
          setDynamicCustomConfig(data.options);
        }
      })
      .catch(() => null);
  }, []);

  useEffect(() => {
    loadDynamicCustomOptions();
    if (typeof window === "undefined") return;
    const onUpdated = () => loadDynamicCustomOptions();
    window.addEventListener("occasions:custom-options-updated", onUpdated);
    return () => {
      window.removeEventListener("occasions:custom-options-updated", onUpdated);
    };
  }, [loadDynamicCustomOptions]);

  const flowerCatKey = isBasket ? "flower-basket" : "flower-bouquet";
  const effectiveFlowers = useMemo(
    () =>
      isBouquet || isBasket
        ? resolveEffectiveFlowerOptions(product, dynamicCustomConfig?.[flowerCatKey], false)
        : [],
    [isBouquet, isBasket, product, dynamicCustomConfig, flowerCatKey]
  );

  useEffect(() => {
    if (effectiveFlowers.length === 0) return;
    const stillValid = selectedFlowerId
      ? effectiveFlowers.some((f) => f.id === selectedFlowerId)
      : false;
    if (!stillValid) {
      const matched = matchDefaultFlowerOption(product, effectiveFlowers);
      const chosen = matched || effectiveFlowers[0];
      if (chosen) {
        setSelectedFlowerId(chosen.id);
        const minFlw = Math.max(MIN_CUSTOMIZE_FLOWERS, chosen.minQty);
        setCustomFlowerQty((prev) =>
          Math.max(minFlw, Math.min(chosen.maxQty, prev || minFlw))
        );
      }
    }
  }, [effectiveFlowers, selectedFlowerId, product]);

  const activeFlowerOption = useMemo(
    () =>
      effectiveFlowers.find((f) => f.id === selectedFlowerId) ||
      effectiveFlowers[0] ||
      null,
    [effectiveFlowers, selectedFlowerId]
  );

  const flowerMinQty = Math.max(
    MIN_CUSTOMIZE_FLOWERS,
    activeFlowerOption?.minQty ??
      dynamicCustomConfig?.[flowerCatKey]?.defaultMinQty ??
      MIN_CUSTOMIZE_FLOWERS
  );
  const flowerMaxQty =
    activeFlowerOption?.maxQty ??
    dynamicCustomConfig?.[flowerCatKey]?.defaultMaxQty ??
    100;
  const pricePerFlower = activeFlowerOption?.pricePerFlower ?? 0;
  const allowFlowerCustom =
    product.customOptions?.allowCustom !== false && effectiveFlowers.length > 0;

  const tableDecorHeightCfg = useMemo(
    () =>
      isTableDecor
        ? resolveTableDecorHeightConfig(product)
        : {
            enabled: false,
            defaultHeight: 0,
            pricePerFoot: 0,
            minHeight: 1,
            maxHeight: 50,
            hasExplicitMinHeight: false,
            hasExplicitMaxHeight: false,
          },
    [isTableDecor, product]
  );

  const isTableDecorHeight = Boolean(isTableDecor && tableDecorHeightCfg.enabled);
  const [selectedHeight, setSelectedHeight] = useState<number>(() =>
    tableDecorHeightCfg.enabled ? tableDecorHeightCfg.defaultHeight : 2
  );
  const [heightDraft, setHeightDraft] = useState<string | null>(null);

  useEffect(() => {
    if (isTableDecorHeight) {
      setSelectedHeight(tableDecorHeightCfg.defaultHeight);
      setHeightDraft(null);
    }
  }, [isTableDecorHeight, product.id, tableDecorHeightCfg.defaultHeight]);

  const tableDecorCfg = useMemo(
    () =>
      resolveEffectiveTableDecorConfig(
        product,
        dynamicCustomConfig?.["table-decor"]
      ),
    [product, dynamicCustomConfig]
  );

  const effectiveCakeWeights = useMemo(
    () =>
      isCake
        ? resolveEffectiveCakeWeights(product, dynamicCustomConfig?.cakes, false)
        : [],
    [isCake, product, dynamicCustomConfig]
  );

  // Auto-activate customize mode if URL has ?customize=true
  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("customize") === "true" && (isBouquet || isBasket) && allowFlowerCustom) {
        setIsCustomMode(true);
        setCustomFlowerQty(Math.max(MIN_CUSTOMIZE_FLOWERS, flowerMinQty));
      }
    }
  }, [isBouquet, isBasket, allowFlowerCustom]);

  const [customStems, setCustomStems] = useState<number>(8);

  // Resolve variants dynamically from DB custom options or product variants
  const variants: ProductVariant[] | null = useMemo(() => {
    if (product.variants && product.variants.length > 0) {
      return product.variants;
    }
    if (isCake) {
      if (effectiveCakeWeights.length > 0) {
        return effectiveCakeWeights.map((w) => ({
          id: w.id,
          name: w.label,
          price: w.price,
          image: (w as { image?: string }).image || product.image,
        }));
      }
      return [
        {
          id: "1kg",
          name: "1 kg",
          price: product.price,
          image: product.image,
        },
      ];
    }
    if (!isBasket && !isWreath && isBouquet) {
      if (!allowFlowerCustom) return null;
      return [
        {
          id: "classic",
          name: "Classic",
          price: product.price,
          originalPrice: product.originalPrice,
          image: product.images?.[0] || product.image,
        },
        {
          id: "custom",
          name: "Customize",
          price: pricePerFlower * customFlowerQty,
          image: product.images?.[0] || product.image,
        },
      ];
    }
    if (isBasket) {
      if (!allowFlowerCustom) return null;
      return [
        {
          id: "standard",
          name: "Standard",
          price: product.price,
          originalPrice: product.originalPrice,
          image: product.images?.[0] || product.image,
        },
        {
          id: "custom",
          name: "Customize",
          price: pricePerFlower * customFlowerQty,
          image: product.images?.[0] || product.image,
        },
      ];
    }
    if (isTableDecor) {
      if (tableDecorHeightCfg.enabled) {
        return null;
      }
      const list: ProductVariant[] = [
        {
          id: "standard",
          name: "Standard",
          price: product.price,
          originalPrice: product.originalPrice,
          image: product.images?.[0] || product.image,
        },
      ];
      if (tableDecorCfg.active) {
        list.push({
          id: "custom",
          name: "Custom",
          price: tableDecorCfg.customPricePerUnit * tableDecorCfg.minQty,
          originalPrice: product.originalPrice
            ? product.originalPrice * tableDecorCfg.minQty
            : undefined,
          image: product.images?.[0] || product.image,
        });
      }
      return list;
    }
    return null;
  }, [
    product,
    isCake,
    effectiveCakeWeights,
    isBasket,
    isWreath,
    isBouquet,
    isStemBased,
    pricePerFlower,
    allowFlowerCustom,
    customFlowerQty,
    isTableDecor,
    tableDecorCfg,
  ]);

  const isExplicitCustomName = isTableDecor && product.name.toLowerCase().includes("custom");
  const defaultVariant = useMemo(() => {
    if (!variants || variants.length === 0) return null;
    if (isCake) {
      const defWeight = effectiveCakeWeights.find((w) => w.isDefault);
      if (defWeight) {
        const match = variants.find((v) => v.id === defWeight.id);
        if (match) return match;
      }
      return variants.find((v) => v.id === "1kg") || variants[0];
    }
    if (isExplicitCustomName && tableDecorCfg.active) {
      return variants.find((v) => v.id === "custom") || variants[0];
    }
    return variants[0];
  }, [variants, isCake, effectiveCakeWeights, isExplicitCustomName, tableDecorCfg.active]);

  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(defaultVariant);

  // Sync selectedVariant cleanly when dynamic options load/change
  useEffect(() => {
    if (!variants || variants.length === 0) {
      setSelectedVariant(null);
      return;
    }
    setSelectedVariant((prev) => {
      if (prev) {
        const refreshed = variants.find((v) => v.id === prev.id);
        if (refreshed) return refreshed;
      }
      return defaultVariant || variants[0];
    });
  }, [variants, defaultVariant]);

  const isCustomTableDecor = Boolean(
    isTableDecor &&
      !isTableDecorHeight &&
      tableDecorCfg.active &&
      (selectedVariant?.id === "custom" ||
        selectedVariant?.name?.toLowerCase() === "custom" ||
        (variants === null && product.name.toLowerCase().includes("custom")))
  );
  const minQuantity = isCustomTableDecor ? tableDecorCfg.minQty : 1;
  const maxQuantity = isCustomTableDecor ? tableDecorCfg.maxQty : 999;
  const [quantity, setQuantity] = useState(
    isCustomTableDecor ? tableDecorCfg.minQty : 1
  );

  const handleSelectVariant = (v: ProductVariant) => {
    setSelectedVariant(v);
    setCustomQtyDraft(null);
    if (isTableDecor) {
      setIsCustomMode(false);
      if (v.id === "custom" || v.name.toLowerCase() === "custom") {
        setQuantity(tableDecorCfg.minQty);
      } else {
        setQuantity(1);
        setValidationErrors((prev) => ({ ...prev, quantity: undefined }));
      }
    } else if (v.id === "custom") {
      setIsCustomMode(true);
      setCustomFlowerQty(Math.max(MIN_CUSTOMIZE_FLOWERS, flowerMinQty));
    } else {
      setIsCustomMode(false);
    }
    onVariantChange?.(v);
  };

  const tableDecorUnitPrice = tableDecorCfg.customPricePerUnit;
  const customBouquetPrice = pricePerFlower * customFlowerQty;
  const customTableDecorTotal = tableDecorUnitPrice * quantity;
  const heightCalculatedPrice = isTableDecorHeight
    ? calculateTableDecorHeightPrice(selectedHeight, tableDecorHeightCfg.pricePerFoot)
    : 0;
  const isCustomPanelVisible =
    isTableDecorHeight || isCustomTableDecor || (isCustomMode && !isWreath && !isCake && allowFlowerCustom);

  const activePrice = isTableDecorHeight
    ? heightCalculatedPrice
    : isCustomTableDecor
    ? customTableDecorTotal
    : isCustomMode && (isBouquet || isBasket)
    ? customBouquetPrice
    : selectedVariant
    ? selectedVariant.price
    : product.price;

  const activeOriginalPrice = isTableDecorHeight
    ? undefined
    : isCustomTableDecor
    ? product.originalPrice
      ? product.originalPrice * quantity
      : undefined
    : isCustomMode && (isBouquet || isBasket)
    ? Math.round(customBouquetPrice * 1.15)
    : selectedVariant
    ? selectedVariant.originalPrice
    : product.originalPrice;

  const discountPercent =
    activeOriginalPrice && activeOriginalPrice > activePrice
      ? Math.round(((activeOriginalPrice - activePrice) / activeOriginalPrice) * 100)
      : 0;

  const [pinCode, setPinCode] = useState("");
  const [cakeMessage, setCakeMessage] = useState("");
  const [cardMessage, setCardMessage] = useState("");

  // Normalized lists for "About the Product" accordions
  const productIncludesList: string[] = useMemo(() => {
    const raw: any = product.includes;
    if (Array.isArray(raw)) return raw.filter(Boolean);
    if (typeof raw === "string" && raw.trim()) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.filter(Boolean);
      } catch {
        return raw.split("\n").map((s: string) => s.trim().replace(/^[-*•]\s*/, "")).filter(Boolean);
      }
    }
    return [];
  }, [product.includes]);

  const productInstructionsList: string[] = useMemo(() => {
    const raw: any = product.instructions;
    if (Array.isArray(raw)) {
      return raw.map((s: any) => String(s || "").trim()).filter(Boolean);
    }
    if (typeof raw === "string" && raw.trim()) {
      const trimmed = raw.trim();
      if (trimmed.startsWith("[")) {
        try {
          const parsed = JSON.parse(trimmed);
          if (Array.isArray(parsed)) {
            return parsed.map((s: any) => String(s || "").trim()).filter(Boolean);
          }
        } catch {
          // fall back to newline splitting
        }
      }
      return trimmed.split("\n").map((s: string) => s.trim().replace(/^[-*•]\s*/, "")).filter(Boolean);
    }
    return [];
  }, [product.instructions]);

  const productCareQuality: string = useMemo(() => {
    return typeof product.careQuality === "string" ? product.careQuality.trim() : "";
  }, [product.careQuality]);

  const productDeliveryList: string[] = useMemo(() => {
    const raw: any = product.deliveryInfo ?? product.deliveryText;
    if (Array.isArray(raw)) {
      return raw.map((s: any) => String(s || "").trim()).filter(Boolean);
    }
    if (typeof raw === "string" && raw.trim()) {
      const trimmed = raw.trim();
      if (trimmed.startsWith("[")) {
        try {
          const parsed = JSON.parse(trimmed);
          if (Array.isArray(parsed)) {
            return parsed.map((s: any) => String(s || "").trim()).filter(Boolean);
          }
        } catch {
          // fall back to newline splitting
        }
      }
      return trimmed.split("\n").map((s: string) => s.trim().replace(/^[-*•]\s*/, "")).filter(Boolean);
    }
    return [];
  }, [product.deliveryInfo, product.deliveryText]);

  const hasInstructions = productInstructionsList.length > 0;
  const hasCareQuality = productCareQuality.length > 0;
  const showInstructionsAccordion = hasInstructions || hasCareQuality;
  const showDeliveryAccordion = productDeliveryList.length > 0;
  const [validationErrors, setValidationErrors] = useState<{
    location?: string;
    quantity?: string;
  }>({});
  const [addedFeedback, setAddedFeedback] = useState(false);

  // Respect ?custom=true / ?variant=custom query param for Table Decor & ensure dynamic min/max units
  useEffect(() => {
    if (typeof window !== "undefined" && isTableDecor && variants) {
      const params = new URLSearchParams(window.location.search);
      const vParam = (params.get("variant") || "").toLowerCase();
      if (params.get("custom") === "true" || vParam === "custom") {
        const customVar = variants.find((v) => v.id === "custom");
        if (customVar) {
          setSelectedVariant(customVar);
          setQuantity((q) => Math.max(tableDecorCfg.minQty, q < tableDecorCfg.minQty ? tableDecorCfg.minQty : q));
        }
      }
    }
  }, [isTableDecor, tableDecorCfg.minQty, variants]);

  useEffect(() => {
    if (isCustomTableDecor) {
      if (quantity < tableDecorCfg.minQty) {
        setQuantity(tableDecorCfg.minQty);
      } else if (quantity > tableDecorCfg.maxQty) {
        setQuantity(tableDecorCfg.maxQty);
      }
    }
  }, [isCustomTableDecor, quantity, tableDecorCfg.minQty, tableDecorCfg.maxQty]);

  // Delivery check state
  const [deliveryStatus, setDeliveryStatus] = useState(EMPTY_DELIVERY_STATUS);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const checkDelivery = useCallback((queryOrPin: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    const q = queryOrPin.trim();

    if (!q) {
      setDeliveryStatus(EMPTY_DELIVERY_STATUS);
      return;
    }

    setDeliveryStatus((prev) => ({ ...prev, loading: true }));

    debounceRef.current = setTimeout(async () => {
      try {
        const pinMatch = q.match(/\b([1-9]\d{5})\b/);
        const cleanDigits = q.replace(/\D/g, "");
        const extractedPin = pinMatch ? pinMatch[1] : (/^[1-9]\d{5}$/.test(cleanDigits) ? cleanDigits : null);
        const bodyPayload = extractedPin ? { pinCode: extractedPin, query: q } : { query: q };
        const res = await fetch("/api/delivery/check", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(bodyPayload),
        });
        const data = await res.json();
        if (data.pinCode) {
          setPinCode(data.pinCode);
          if (data.serviceable && typeof window !== "undefined") {
            try {
              localStorage.setItem("occassions_delivery_pincode", data.pinCode);
              if (data.area) {
                localStorage.setItem("occassions_delivery_area", data.area);
              }
            } catch {}
          }
        }
        if (data.serviceable) {
          setValidationErrors((prev) => ({ ...prev, location: undefined }));
        }
        setDeliveryStatus({
          loading: false,
          serviceable: data.serviceable,
          distance_km: data.distance_km,
          delivery_charge: data.delivery_charge,
          area: data.area,
          district: data.district,
          state: data.state,
          message: data.message,
          tier_label: data.tier_label,
        });
      } catch {
        setDeliveryStatus({
          ...EMPTY_DELIVERY_STATUS,
          serviceable: false,
          message: "Unable to check delivery. Please try again.",
        });
      }
    }, 350);
  }, []);

  const [isPinFocused, setIsPinFocused] = useState(false);
  const [typedInput, setTypedInput] = useState("");
  const [suggestions, setSuggestions] = useState<LocationSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchAbortRef = useRef<AbortController | null>(null);
  const suggestionsListRef = useRef<HTMLDivElement>(null);
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const countryDropdownRef = useRef<HTMLDivElement>(null);
  const [showServingInfo, setShowServingInfo] = useState(false);
  const servingInfoRef = useRef<HTMLDivElement>(null);
  const deliveryWrapperRef = useRef<HTMLDivElement>(null);
  const pinInputRef = useRef<HTMLInputElement>(null);

  // Close serving info popup on outside click or Escape
  useEffect(() => {
    if (!showServingInfo) return;
    const handlePointer = (e: MouseEvent) => {
      if (servingInfoRef.current && !servingInfoRef.current.contains(e.target as Node)) {
        setShowServingInfo(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowServingInfo(false);
    };
    document.addEventListener("mousedown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [showServingInfo]);

  // Close country dropdown on outside click
  useEffect(() => {
    if (!showCountryDropdown) return;
    const handler = (e: MouseEvent) => {
      if (countryDropdownRef.current && !countryDropdownRef.current.contains(e.target as Node)) {
        setShowCountryDropdown(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [showCountryDropdown]);

  // Close location suggestions on outside click
  useEffect(() => {
    if (!showSuggestions) return;
    const handler = (e: MouseEvent | TouchEvent) => {
      if (deliveryWrapperRef.current && !deliveryWrapperRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
        setIsPinFocused(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener("mousedown", handler);
    document.addEventListener("touchstart", handler);
    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("touchstart", handler);
    };
  }, [showSuggestions]);

  // Reset highlight whenever a new list arrives
  useEffect(() => {
    setActiveIndex(-1);
  }, [suggestions]);

  // Keep highlighted item visible while using arrow keys
  useEffect(() => {
    if (activeIndex < 0 || !suggestionsListRef.current) return;
    const el = suggestionsListRef.current.querySelector<HTMLElement>(
      `[data-index="${activeIndex}"]`
    );
    el?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  const searchLocationQuery = useCallback((query: string) => {
    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    searchAbortRef.current?.abort();

    const q = query.trim();
    if (q.length < 1) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    searchDebounceRef.current = setTimeout(async () => {
      const controller = new AbortController();
      searchAbortRef.current = controller;
      try {
        const res = await fetch(
          `/api/delivery/check?q=${encodeURIComponent(q)}`,
          { signal: controller.signal, cache: "no-store" }
        );
        if (!res.ok) throw new Error("Bad response");
        const data = await res.json();
        const list: LocationSuggestion[] = Array.isArray(data.suggestions)
          ? data.suggestions
          : [];
        setSuggestions(list);
        setShowSuggestions(list.length > 0);
        if (list.length === 0 && q.length >= 2) {
          checkDelivery(q);
        }
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        setSuggestions([]);
        setShowSuggestions(false);
        if (q.length >= 2) {
          checkDelivery(q);
        }
      }
    }, 150);
  }, [checkDelivery]);

  const handleSelectLocation = (item: LocationSuggestion) => {
    // Cancel any pending search so it can't reopen the dropdown
    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    searchAbortRef.current?.abort();

    setPinCode(item.pinCode);
    const formatted = `${item.pinCode}, ${item.area}, ${item.district || item.state || "Kerala"}, India`;
    setTypedInput(formatted);
    setValidationErrors((prev) => ({ ...prev, location: undefined }));
    setShowSuggestions(false);
    setIsPinFocused(false);
    setActiveIndex(-1);
    setDeliveryStatus((prev) => ({
      ...prev,
      loading: true,
      area: item.area,
      district: item.district,
      state: item.state,
    }));

    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("occassions_delivery_pincode", item.pinCode);
        if (item.area) {
          localStorage.setItem("occassions_delivery_area", item.area);
        }
        localStorage.setItem("occassions_delivery_location_text", formatted);
        window.dispatchEvent(
          new CustomEvent("occasions:delivery-pin-updated", {
            detail: { pinCode: item.pinCode, area: item.area },
          })
        );
      } catch {}
    }

    checkDelivery(item.pinCode);
  };

  // Restore saved delivery PIN on mount and sync across navigations (never populate shop default PIN 673001)
  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const storedPin = localStorage.getItem("occassions_delivery_pincode");
        if (storedPin && /^\d{6}$/.test(storedPin) && storedPin !== "673001") {
          setPinCode(storedPin);
          const storedText = localStorage.getItem("occassions_delivery_location_text");
          if (storedText) {
            setTypedInput(storedText);
          }
          checkDelivery(storedPin);
        } else if (storedPin === "673001") {
          // Purge shop's registered default pincode so product detail pages always start empty
          localStorage.removeItem("occassions_delivery_pincode");
          localStorage.removeItem("occassions_delivery_area");
          localStorage.removeItem("occassions_delivery_location_text");
          setPinCode("");
          setTypedInput("");
          setDeliveryStatus(EMPTY_DELIVERY_STATUS);
        }
      } catch {}

      const handlePinUpdated = (e: any) => {
        const newPin = e?.detail?.pinCode || (typeof window !== "undefined" ? localStorage.getItem("occassions_delivery_pincode") : null);
        if (newPin && /^\d{6}$/.test(newPin) && newPin !== "673001") {
          setPinCode(newPin);
          const storedText = localStorage.getItem("occassions_delivery_location_text");
          if (storedText) {
            setTypedInput(storedText);
          }
          checkDelivery(newPin);
        }
      };

      window.addEventListener("occasions:delivery-pin-updated", handlePinUpdated);
      return () => {
        window.removeEventListener("occasions:delivery-pin-updated", handlePinUpdated);
      };
    }
  }, [checkDelivery]);

  const { isInWishlist, toggleItem } = useWishlist();
  const isWishlisted = isInWishlist(product.id);

  const handleToggleWishlist = () => {
    toggleItem(product);
  };

  // 3 independent accordion states (default closed matching design)
  const [openAccordions, setOpenAccordions] = useState<{
    description: boolean;
    instructions: boolean;
    delivery: boolean;
  }>({
    description: false,
    instructions: false,
    delivery: false,
  });

  const toggleAccordion = (key: "description" | "instructions" | "delivery") => {
    setOpenAccordions((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const validateForm = () => {
    const errors: { location?: string; quantity?: string } = {};
    let isValid = true;

    if (isTableDecorHeight) {
      const h = normalizeHeightValue(selectedHeight);
      if (
        !h ||
        h < tableDecorHeightCfg.minHeight ||
        h > tableDecorHeightCfg.maxHeight
      ) {
        errors.quantity = `Please select a height between ${formatHeightFeet(tableDecorHeightCfg.minHeight)} and ${formatHeightFeet(tableDecorHeightCfg.maxHeight)}.`;
        isValid = false;
      }
    }

    if (isCustomTableDecor && (quantity < tableDecorCfg.minQty || quantity > tableDecorCfg.maxQty)) {
      errors.quantity =
        quantity < tableDecorCfg.minQty
          ? `Custom Table Décor orders start from a minimum of ${tableDecorCfg.minQty} units.`
          : `Custom Table Décor orders cannot exceed ${tableDecorCfg.maxQty} units.`;
      isValid = false;
    }

    if (isCustomMode && (isBouquet || isBasket) && (customFlowerQty < flowerMinQty || customFlowerQty > flowerMaxQty)) {
      errors.quantity =
        customFlowerQty < flowerMinQty
          ? `Customized flower selections start from a minimum of ${flowerMinQty} flowers.`
          : `Customized flower selections cannot exceed ${flowerMaxQty} flowers.`;
      isValid = false;
    }

    if (!pinCode) {
      errors.location = "Please enter a valid Delivery Location pincode before proceeding.";
      isValid = false;
    } else if (deliveryStatus.loading) {
      errors.location = "Please wait while we verify delivery serviceability for your location.";
      isValid = false;
    } else if (
      deliveryStatus.serviceable === false ||
      (deliveryStatus.distance_km !== null && deliveryStatus.distance_km > 50)
    ) {
      errors.location =
        deliveryStatus.distance_km !== null && deliveryStatus.distance_km > 50
          ? "Sorry! Delivery is currently available only within 50 km of Calicut."
          : deliveryStatus.message || "Sorry! Delivery is currently available only within 50 km of Calicut.";
      isValid = false;
    }

    if (product.stock !== undefined && product.stock <= 0) {
      errors.location = "Sorry, this item is currently out of stock.";
      isValid = false;
    }

    setValidationErrors(errors);
    return isValid;
  };

  const handleAddToCart = () => {
    if (!validateForm()) return;

    if (isCustomMode && (isBouquet || isBasket) && activeFlowerOption) {
      const catKey = isBasket ? "flower-basket" : "flower-bouquet";
      const unitLbl = isStemBased ? "stem" : "flower";
      const customMeta: CustomOptionMeta = {
        categoryKey: catKey,
        productId: product.id,
        optionType: isBasket ? "custom-basket" : "custom-flower",
        flowerId: activeFlowerOption.id,
        flowerName: activeFlowerOption.name,
        unitPrice: pricePerFlower,
        flowerQty: customFlowerQty,
        minQuantity: flowerMinQty,
        maxQuantity: flowerMaxQty,
      };
      addItem(
        {
          id: `${product.id}-${isBasket ? "basket-" : ""}custom-${activeFlowerOption.slug}-${customFlowerQty}`,
          slug: product.slug,
          category: product.category,
          name: `${product.name} (${customFlowerQty}× ${activeFlowerOption.name})`,
          subtitle: `${customFlowerQty} ${activeFlowerOption.name} @ ₹${pricePerFlower}/${unitLbl}`,
          price: activePrice,
          image: product.image,
          occasion: "celebration",
          rating: product.rating,
          reviewsCount: product.reviewsCount,
          stems: [`${customFlowerQty} Hand-Picked Fresh ${activeFlowerOption.name}`],
          description: `Customized ${isBasket ? "basket" : "bouquet"} with ${customFlowerQty} ${activeFlowerOption.name}. (Price: ₹${pricePerFlower}/${unitLbl} × ${customFlowerQty} = ₹${activePrice})`,
          flowerCount: `${customFlowerQty} ${activeFlowerOption.name}`,
          scent: "Fresh & Green",
          badge: isBasket ? "Custom Basket" : "Custom Bouquet",
          dimensions: "45cm H × 35cm W",
          customMeta,
        },
        "Signature",
        false,
        cardMessage ? `Message on Card: ${cardMessage}` : undefined,
        quantity,
        undefined,
        pinCode,
        deliveryStatus.area || undefined
      );
    } else if (isTableDecorHeight) {
      const cleanH = normalizeHeightValue(selectedHeight) || tableDecorHeightCfg.defaultHeight;
      const heightLabel = formatHeightFeet(cleanH);
      const calcUnitPrice = calculateTableDecorHeightPrice(cleanH, tableDecorHeightCfg.pricePerFoot);
      const heightMeta: CustomOptionMeta = {
        categoryKey: "table-decor",
        productId: product.id,
        optionType: "table-decor-height",
        selectedHeight: cleanH,
        defaultHeight: tableDecorHeightCfg.defaultHeight,
        pricePerFoot: tableDecorHeightCfg.pricePerFoot,
        minHeight: tableDecorHeightCfg.minHeight,
        maxHeight: tableDecorHeightCfg.maxHeight,
        unitPrice: calcUnitPrice,
      };
      addItem(
        {
          id: `${product.id}-h-${cleanH}`,
          slug: product.slug,
          category: product.category,
          name: `${product.name} (${heightLabel})`,
          subtitle: `Height: ${heightLabel} (₹${tableDecorHeightCfg.pricePerFoot.toLocaleString("en-IN")}/ft • Default: ${formatHeightFeet(tableDecorHeightCfg.defaultHeight)})`,
          price: calcUnitPrice,
          image: product.image,
          occasion: "celebration",
          rating: product.rating,
          reviewsCount: product.reviewsCount,
          stems: product.includes || [],
          description: product.description,
          flowerCount: heightLabel,
          scent: "Fresh & Green",
          badge: product.badge,
          dimensions: heightLabel,
          customMeta: heightMeta,
        },
        "Signature",
        false,
        undefined,
        quantity,
        undefined,
        pinCode,
        deliveryStatus.area || undefined
      );
    } else {
      const customMeta: CustomOptionMeta | undefined = isCustomTableDecor
        ? {
            categoryKey: "table-decor",
            productId: product.id,
            optionType: "custom-table-decor",
            unitPrice: tableDecorUnitPrice,
            minQuantity: tableDecorCfg.minQty,
            maxQuantity: tableDecorCfg.maxQty,
          }
        : isCake && selectedVariant
        ? {
            categoryKey: "cakes",
            productId: product.id,
            optionType: "cake-weight",
            weightId: selectedVariant.id,
            weightLabel: selectedVariant.name,
            unitPrice: selectedVariant.price,
          }
        : isBouquet && selectedVariant && (selectedVariant.id === "6-stems" || selectedVariant.id === "12-stems") && activeFlowerOption
        ? {
            categoryKey: "flower-bouquet",
            productId: product.id,
            optionType: "custom-flower",
            flowerId: activeFlowerOption.id,
            flowerName: activeFlowerOption.name,
            unitPrice: pricePerFlower,
            flowerQty: selectedVariant.id === "6-stems" ? 6 : 12,
          }
        : undefined;

      addItem(
        {
          id: isCustomTableDecor
            ? `${product.id}-custom-table-decor`
            : isCake && selectedVariant
            ? `${product.id}-w-${selectedVariant.id}`
            : selectedVariant && selectedVariant.id !== "standard" && selectedVariant.id !== "classic"
            ? `${product.id}-${selectedVariant.id}`
            : product.id,
          slug: product.slug,
          category: product.category,
          name: isCake && selectedVariant ? `${product.name} (${selectedVariant.name})` : product.name,
          subtitle: isCustomTableDecor
            ? `Custom Table Décor (₹${tableDecorUnitPrice}/unit • Min. ${tableDecorCfg.minQty} units)`
            : isCake && selectedVariant
            ? `Weight: ${selectedVariant.name}`
            : selectedVariant
            ? selectedVariant.id === "custom"
              ? `${customStems} Stems (Custom Arrangement)`
              : `${selectedVariant.name} Arrangement`
            : product.categoryLabel,
          price: isCustomTableDecor ? tableDecorUnitPrice : activePrice,
          image: selectedVariant ? selectedVariant.image : product.image,
          occasion: "celebration",
          rating: product.rating,
          reviewsCount: product.reviewsCount,
          stems: product.includes || [],
          description: product.description,
          flowerCount: selectedVariant
            ? selectedVariant.id === "custom"
              ? isCustomTableDecor
                ? "Custom Table Décor"
                : `${customStems} Stems`
              : `${selectedVariant.name}`
            : `${product.includes?.length || 12} items`,
          scent: "Fresh & Green",
          badge: product.badge,
          dimensions: "45cm H × 35cm W",
          minQuantity: isCustomTableDecor ? tableDecorCfg.minQty : undefined,
          customMeta,
        },
        "Signature",
        false,
        isCake && cakeMessage ? `Message on Cake: ${cakeMessage}` : (isFlower && cardMessage ? `Message on Card: ${cardMessage}` : undefined),
        quantity,
        undefined,
        pinCode,
        deliveryStatus.area || undefined
      );
    }

    if (typeof window !== "undefined" && pinCode) {
      try {
        localStorage.setItem("occassions_delivery_pincode", pinCode);
        if (deliveryStatus.area) {
          localStorage.setItem("occassions_delivery_area", deliveryStatus.area);
        }
      } catch {}
    }

    // Add selected addons
    if (selectedAddons) {
      Object.entries(selectedAddons).forEach(([addonId, qty]) => {
        if (qty > 0) {
          const addon = getAddonById(addonId) || ADDON_PRODUCTS.find((p) => p.id === addonId);
          if (addon) {
            addItem(
              {
                id: addon.id,
                name: addon.name,
                subtitle: "Recommended Addon",
                price: addon.price,
                image: addon.image,
                occasion: "celebration",
                rating: 5.0,
                reviewsCount: 42,
                stems: [],
                flowerCount: "1 item",
                description: addon.name,
                scent: "Fresh & Green",
                dimensions: "Standard",
              },
              "Signature",
              false,
              undefined,
              qty
            );
          }
        }
      });
      if (onAddonChange) {
        onAddonChange({});
      }
    }

    setAddedFeedback(true);
    setTimeout(() => {
      setAddedFeedback(false);
    }, 2200);
  };

  const [isBuyNowAddonOpen, setIsBuyNowAddonOpen] = useState(false);

  const handleBuyNow = () => {
    if (!validateForm()) return;
    if (isWreath) {
      proceedToCheckout({});
      return;
    }
    setIsBuyNowAddonOpen(true);
  };

  const proceedToCheckout = (customAddons?: Record<string, number>) => {
    setIsBuyNowAddonOpen(false);

    const activeAddonsMap = customAddons !== undefined ? customAddons : (selectedAddons || {});

    const heightClean = isTableDecorHeight
      ? normalizeHeightValue(selectedHeight) || tableDecorHeightCfg.defaultHeight
      : 0;
    const heightLabel = isTableDecorHeight ? formatHeightFeet(heightClean) : "";
    const heightCheckoutPrice = isTableDecorHeight
      ? calculateTableDecorHeightPrice(heightClean, tableDecorHeightCfg.pricePerFoot)
      : 0;

    const checkoutCustomMeta: CustomOptionMeta | undefined =
      isCustomMode && (isBouquet || isBasket) && activeFlowerOption
        ? {
            categoryKey: isBasket ? "flower-basket" : "flower-bouquet",
            productId: product.id,
            optionType: isBasket ? "custom-basket" : "custom-flower",
            flowerId: activeFlowerOption.id,
            flowerName: activeFlowerOption.name,
            unitPrice: pricePerFlower,
            flowerQty: customFlowerQty,
            minQuantity: flowerMinQty,
            maxQuantity: flowerMaxQty,
          }
        : isTableDecorHeight
        ? {
            categoryKey: "table-decor",
            productId: product.id,
            optionType: "table-decor-height",
            selectedHeight: heightClean,
            defaultHeight: tableDecorHeightCfg.defaultHeight,
            pricePerFoot: tableDecorHeightCfg.pricePerFoot,
            minHeight: tableDecorHeightCfg.minHeight,
            maxHeight: tableDecorHeightCfg.maxHeight,
            unitPrice: heightCheckoutPrice,
          }
        : isCustomTableDecor
        ? {
            categoryKey: "table-decor",
            productId: product.id,
            optionType: "custom-table-decor",
            unitPrice: tableDecorUnitPrice,
            minQuantity: tableDecorCfg.minQty,
            maxQuantity: tableDecorCfg.maxQty,
          }
        : isCake && selectedVariant
        ? {
            categoryKey: "cakes",
            productId: product.id,
            optionType: "cake-weight",
            weightId: selectedVariant.id,
            weightLabel: selectedVariant.name,
            unitPrice: selectedVariant.price,
          }
        : isBouquet && selectedVariant && (selectedVariant.id === "6-stems" || selectedVariant.id === "12-stems") && activeFlowerOption
        ? {
            categoryKey: "flower-bouquet",
            productId: product.id,
            optionType: "custom-flower",
            flowerId: activeFlowerOption.id,
            flowerName: activeFlowerOption.name,
            unitPrice: pricePerFlower,
            flowerQty: selectedVariant.id === "6-stems" ? 6 : 12,
          }
        : undefined;

    const mainItem: CheckoutItem = {
      id: isCustomMode && (isBouquet || isBasket) && activeFlowerOption
        ? `${product.id}-${isBasket ? "basket-" : ""}custom-${activeFlowerOption.slug}-${customFlowerQty}`
        : isTableDecorHeight
        ? `${product.id}-h-${heightClean}`
        : isCustomTableDecor
        ? `${product.id}-custom-table-decor`
        : isCake && selectedVariant
        ? `${product.id}-w-${selectedVariant.id}`
        : product.id,
      slug: product.slug,
      name: isCustomMode && (isBouquet || isBasket) && activeFlowerOption
        ? `${product.name} (${customFlowerQty}× ${activeFlowerOption.name})`
        : isTableDecorHeight
        ? `${product.name} (${heightLabel})`
        : isCake && selectedVariant
        ? `${product.name} (${selectedVariant.name})`
        : product.name,
      category: product.category,
      price: isTableDecorHeight
        ? heightCheckoutPrice
        : isCustomTableDecor
        ? tableDecorUnitPrice
        : activePrice,
      image: selectedVariant ? selectedVariant.image : product.image,
      quantity: quantity,
      minQuantity: isCustomTableDecor ? tableDecorCfg.minQty : undefined,
      subtitle: isCake && selectedVariant
        ? cakeMessage
          ? `Weight: ${selectedVariant.name} • Message: ${cakeMessage}`
          : `Weight: ${selectedVariant.name}`
        : isCustomMode && (isBouquet || isBasket) && activeFlowerOption
        ? `${customFlowerQty}× ${activeFlowerOption.name} @ ₹${pricePerFlower}`
        : isFlower && cardMessage
        ? `Message on Card: ${cardMessage}`
        : isTableDecorHeight
        ? `Height: ${heightLabel} (₹${tableDecorHeightCfg.pricePerFoot.toLocaleString("en-IN")}/ft • Default: ${formatHeightFeet(tableDecorHeightCfg.defaultHeight)})`
        : isCustomTableDecor
        ? `Custom Table Décor (₹${tableDecorUnitPrice}/unit • Min. ${tableDecorCfg.minQty} units)`
        : undefined,
      deliveryPin: pinCode,
      deliveryArea: deliveryStatus.area || undefined,
      customNote: isCake ? cakeMessage : isFlower ? cardMessage : undefined,
      customMeta: checkoutCustomMeta,
    };

    if (typeof window !== "undefined" && pinCode) {
      try {
        localStorage.setItem("occassions_delivery_pincode", pinCode);
        if (deliveryStatus.area) {
          localStorage.setItem("occassions_delivery_area", deliveryStatus.area);
        }
      } catch {}
    }

    const addonItems: CheckoutItem[] = [];
    Object.entries(activeAddonsMap).forEach(([addonId, qty]) => {
      if (qty > 0) {
        const addon = getAddonById(addonId) || ADDON_PRODUCTS.find((p) => p.id === addonId);
        if (addon) {
          addonItems.push({
            id: addon.id,
            slug: addon.id,
            name: addon.name,
            category: addon.category,
            price: addon.price,
            image: addon.image,
            quantity: qty,
            subtitle: "Recommended Addon",
          });
        }
      }
    });

    startBuyNow(mainItem, addonItems);
  };

  return (
    <div className={styles.infoWrapper}>
      {/* Title (22-24px, weight 500) */}
      <h1 className={styles.productName}>{product.name}</h1>

      {/* Rating Badge */}
      <div className={styles.ratingDeliveryRow}>
        <div className={styles.greenRatingBadge}>
          <Star size={9} fill="#ffffff" color="#ffffff" strokeWidth={0} />
          <span>{Number(product.rating || 4.4).toFixed(1)}</span>
        </div>
      </div>

      {/* Price: ₹549 in bold with old price struck through in grey beside it */}
      <div className={styles.pricingRow}>
          <span className={styles.currentPrice}>
            ₹{activePrice.toLocaleString("en-IN")}
          </span>
        </div>

      {/* Weight selection for Cakes / Variant cards for Gifts & Flowers */}
      {variants && variants.length > 0 && (
        <div className={styles.giftExtraSection}>
          {isCake ? (
            <>
              <div className={styles.cakeWeightHeader}>
                <h3 className={styles.giftExtraTitle}>Weight</h3>
                <div className={styles.servingInfoWrapper} ref={servingInfoRef}>
                  <button
                    type="button"
                    className={styles.servingInfoBtn}
                    onClick={() => setShowServingInfo((prev) => !prev)}
                    aria-expanded={showServingInfo}
                    aria-controls="cake-serving-info-popover"
                  >
                    <Info size={14} className={styles.servingInfoIcon} />
                    <span>Serving Info</span>
                  </button>
                  {showServingInfo && (
                    <div
                      id="cake-serving-info-popover"
                      role="dialog"
                      aria-label="Cake serving information"
                      className={styles.servingInfoPopover}
                    >
                      <div className={styles.servingInfoPopoverHeader}>
                        <span className={styles.servingInfoPopoverTitle}>
                          Serving Guide
                        </span>
                        <button
                          type="button"
                          className={styles.servingInfoCloseBtn}
                          onClick={() => setShowServingInfo(false)}
                          aria-label="Close serving info"
                        >
                          <X size={14} />
                        </button>
                      </div>
                      <ul className={styles.servingInfoList}>
                        {variants.map((w) => {
                          const isCurrent = selectedVariant?.id === w.id;
                          return (
                            <li
                              key={w.id}
                              className={`${styles.servingInfoRow} ${
                                isCurrent ? styles.servingInfoRowActive : ""
                              }`}
                            >
                              <span className={styles.servingInfoWeightLabel}>
                                {w.name}
                              </span>
                              <span>{getCakeServingEstimate(w.name)}</span>
                            </li>
                          );
                        })}
                      </ul>
                      <p className={styles.servingInfoNote}>
                        Approximate portions (~100g per serving); may vary slightly with cake design.
                      </p>
                    </div>
                  )}
                </div>
              </div>
              <div className={styles.cakeWeightGrid} role="group" aria-label="Cake weight options">
                {variants.map((v) => {
                  const isSelected = selectedVariant?.id === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => handleSelectVariant(v)}
                      className={`${styles.cakeWeightBtn} ${
                        isSelected ? styles.cakeWeightBtnSelected : ""
                      }`}
                      aria-pressed={isSelected}
                    >
                      {v.name}
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              <h3 className={styles.giftExtraTitle}>
                Make this gift extra special
              </h3>
              <div className={styles.giftVariantCards}>
                {variants.map((v) => {
                  const isSelected = selectedVariant?.id === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => handleSelectVariant(v)}
                      className={`${styles.giftVariantCard} ${
                        isSelected ? styles.giftVariantCardSelected : ""
                      }`}
                      aria-pressed={isSelected}
                    >
                      <div className={styles.giftCardThumbWrap}>
                        <img
                          src={v.image || product.image}
                          alt={v.name}
                          className={styles.giftCardThumbImg}
                        />
                      </div>
                      <div className={styles.giftCardInfo}>
                        <span className={styles.giftCardName}>{v.name}</span>
                        <span className={styles.giftCardPrice}>
                          ₹{(
                            v.id === "custom" && isCustomTableDecor
                              ? customTableDecorTotal
                              : v.id === "custom" && isCustomMode
                              ? customBouquetPrice
                              : v.price
                          ).toLocaleString("en-IN")}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}

      {/* Dynamic customization panel reused for Flower Bouquets, Flower Baskets, Table Décor Height, and Custom Table Décor */}
      {isCustomPanelVisible && (
        <div className={styles.customBouquetSection}>
          <div className={styles.customPanel}>
            {isTableDecorHeight ? (
              <>
                <div className={styles.customInfoRow}>
                  <span className={styles.pricePerFlowerLabel}>
                    Default Height: <strong>{formatHeightFeet(tableDecorHeightCfg.defaultHeight)}</strong>
                  </span>
                  <span className={styles.pricePerFlowerValue}>
                    ₹{tableDecorHeightCfg.pricePerFoot.toLocaleString("en-IN")}{" "}
                    <span className={styles.perUnitText}>/ foot</span>
                  </span>
                </div>

                <div className={styles.stemStepperRow}>
                  <span className={styles.stepperLabel}>Select Height (Feet):</span>
                  <div className={styles.stepperControls}>
                    <button
                      type="button"
                      className={styles.stepperBtn}
                      onClick={() => {
                        setHeightDraft(null);
                        setSelectedHeight((prev) =>
                          Math.max(
                            tableDecorHeightCfg.minHeight,
                            normalizeHeightValue(prev - 1) || tableDecorHeightCfg.minHeight
                          )
                        );
                      }}
                      disabled={selectedHeight <= tableDecorHeightCfg.minHeight}
                      aria-label="Decrease height"
                    >
                      <Minus size={14} />
                    </button>
                    <input
                      type="number"
                      step="0.5"
                      min={tableDecorHeightCfg.minHeight}
                      max={tableDecorHeightCfg.maxHeight}
                      value={heightDraft ?? selectedHeight}
                      onChange={(e) => {
                        const raw = e.target.value;
                        setHeightDraft(raw);
                        const val = normalizeHeightValue(raw);
                        if (
                          val > 0 &&
                          val >= tableDecorHeightCfg.minHeight &&
                          val <= tableDecorHeightCfg.maxHeight
                        ) {
                          setSelectedHeight(val);
                        }
                      }}
                      onBlur={() => {
                        const parsed = normalizeHeightValue(heightDraft ?? selectedHeight);
                        setHeightDraft(null);
                        const clamped = parsed
                          ? Math.max(
                              tableDecorHeightCfg.minHeight,
                              Math.min(tableDecorHeightCfg.maxHeight, parsed)
                            )
                          : tableDecorHeightCfg.defaultHeight;
                        setSelectedHeight(clamped);
                      }}
                      className={styles.stepperInput}
                      aria-label="Selected height in feet"
                    />
                    <button
                      type="button"
                      className={styles.stepperBtn}
                      onClick={() => {
                        setHeightDraft(null);
                        setSelectedHeight((prev) =>
                          Math.min(
                            tableDecorHeightCfg.maxHeight,
                            normalizeHeightValue(prev + 1) || tableDecorHeightCfg.maxHeight
                          )
                        );
                      }}
                      disabled={selectedHeight >= tableDecorHeightCfg.maxHeight}
                      aria-label="Increase height"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 8,
                    paddingTop: 10,
                    marginTop: 4,
                    borderTop: "1px dashed #fbcfe8",
                    fontSize: "0.84rem",
                    color: "#831843",
                  }}
                >
                  <span>
                    Selected: <strong>{formatHeightFeet(selectedHeight)}</strong>
                    {(tableDecorHeightCfg.hasExplicitMinHeight || tableDecorHeightCfg.hasExplicitMaxHeight) && (
                      <span style={{ color: "#64748b", fontWeight: 400, marginLeft: 8, fontSize: "0.78rem" }}>
                        ({tableDecorHeightCfg.minHeight}–{tableDecorHeightCfg.maxHeight} ft)
                      </span>
                    )}
                  </span>
                  <span style={{ fontWeight: 700, color: "#be185d" }}>
                    Final Price: ₹{heightCalculatedPrice.toLocaleString("en-IN")}
                  </span>
                </div>
              </>
            ) : (
              <>
                <div className={styles.customInfoRow}>
                  <span className={styles.pricePerFlowerLabel}>
                    {isCustomTableDecor
                      ? "Price per Unit:"
                      : isStemBased
                      ? "Price per Stem:"
                      : "Flower Unit Price:"}
                  </span>
                  <span className={styles.pricePerFlowerValue}>
                    ₹ {(isCustomTableDecor ? tableDecorUnitPrice : pricePerFlower).toLocaleString("en-IN")}{" "}
                    <span className={styles.perUnitText}>
                      {isCustomTableDecor ? "/ unit" : isStemBased ? "/ stem" : "/ flower"}
                    </span>
                  </span>
                </div>

                <div className={styles.stemStepperRow}>
                  <span className={styles.stepperLabel}>
                    {isCustomTableDecor
                      ? "Select Number of Units:"
                      : isStemBased
                      ? "Select Number of Stems:"
                      : "Select Number of Flowers:"}
                  </span>
                  <div className={styles.stepperControls}>
                    {(() => {
                      const minCustom = isCustomTableDecor ? tableDecorCfg.minQty : flowerMinQty;
                      const maxCustom = isCustomTableDecor ? tableDecorCfg.maxQty : flowerMaxQty;
                      const currentVal = isCustomTableDecor ? quantity : customFlowerQty;
                      const applyCustomQty = (nextVal: number) => {
                        setCustomQtyDraft(null);
                        if (isCustomTableDecor) {
                          setQuantity(Math.max(minCustom, Math.min(maxCustom, nextVal)));
                        } else {
                          setCustomFlowerQty(Math.max(minCustom, Math.min(maxCustom, nextVal)));
                        }
                      };
                      return (
                        <>
                          <button
                            type="button"
                            className={styles.stepperBtn}
                            onClick={() => applyCustomQty(Math.max(minCustom, currentVal - 1))}
                            disabled={currentVal <= minCustom}
                            aria-label={isCustomTableDecor ? "Decrease unit quantity" : "Decrease flower quantity"}
                          >
                            <Minus size={14} />
                          </button>
                          <input
                            type="number"
                            min={minCustom}
                            max={maxCustom}
                            value={customQtyDraft ?? currentVal}
                            onChange={(e) => {
                              const raw = e.target.value;
                              setCustomQtyDraft(raw);
                              const val = parseInt(raw, 10);
                              if (!isNaN(val) && val >= minCustom) {
                                if (isCustomTableDecor) {
                                  setQuantity(Math.min(maxCustom, val));
                                } else {
                                  setCustomFlowerQty(Math.min(maxCustom, val));
                                }
                              }
                            }}
                            onBlur={() => {
                              const parsed = parseInt(customQtyDraft ?? "", 10);
                              setCustomQtyDraft(null);
                              if (isCustomTableDecor) {
                                setQuantity(
                                  !isNaN(parsed)
                                    ? Math.max(minCustom, Math.min(maxCustom, parsed))
                                    : Math.max(minCustom, Math.min(maxCustom, quantity))
                                );
                              } else {
                                setCustomFlowerQty(
                                  !isNaN(parsed)
                                    ? Math.max(minCustom, Math.min(maxCustom, parsed))
                                    : Math.max(minCustom, Math.min(maxCustom, customFlowerQty))
                                );
                              }
                            }}
                            className={styles.stepperInput}
                            aria-label={isCustomTableDecor ? "Number of units" : "Flower quantity"}
                          />
                          <button
                            type="button"
                            className={styles.stepperBtn}
                            onClick={() => applyCustomQty(Math.min(maxCustom, currentVal + 1))}
                            disabled={currentVal >= maxCustom}
                            aria-label={isCustomTableDecor ? "Increase unit quantity" : "Increase flower quantity"}
                          >
                            <Plus size={14} />
                          </button>
                        </>
                      );
                    })()}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Choose Delivery Preference */}
      <div className={styles.preferenceSection}>
        <h3 className={styles.sectionHeading}>Choose Delivery Preference</h3>

        <div className={styles.locationSubtitle}>
          <MapPin size={15} className={styles.pinIcon} />
          <span>Delivery Location</span>
        </div>

        {/* 1. Location Pill with Country Flag & Autocomplete for Location/PIN */}
        <div className={styles.deliveryPillWrapper} ref={deliveryWrapperRef}>
          <div
            className={`${styles.deliveryPill} ${
              deliveryStatus.serviceable === false ? styles.deliveryPillError : ""
            }`}
            onClick={(e) => {
              if (countryDropdownRef.current?.contains(e.target as Node)) return;
              pinInputRef.current?.focus();
            }}
          >
            {/* Country Selector with dropdown */}
            <div className={styles.countrySelectorWrapper} ref={countryDropdownRef}>
              <button
                type="button"
                className={styles.countrySelector}
                onClick={() => setShowCountryDropdown((v) => !v)}
                aria-label="Select delivery country"
                aria-expanded={showCountryDropdown}
              >
                <span className={styles.flagIcon}>
                  <svg width="20" height="14" viewBox="0 0 20 14" fill="none">
                    <rect width="20" height="4.67" fill="#FF9933" rx="1" />
                    <rect y="4.67" width="20" height="4.67" fill="#FFFFFF" />
                    <rect y="9.33" width="20" height="4.67" fill="#138808" rx="1" />
                    <circle cx="10" cy="7" r="1.8" stroke="#000080" strokeWidth="0.6" fill="none" />
                  </svg>
                </span>
                <span className={styles.countryCode}>IND</span>
                <ChevronDown
                  size={13}
                  className={`${styles.countryChevron} ${
                    showCountryDropdown ? styles.countryChevronOpen : ""
                  }`}
                />
              </button>

              {/* Country Dropdown Popover */}
              {showCountryDropdown && (
                <div className={styles.countryDropdown}>
                  <div className={styles.countryDropdownHeader}>Delivery Region</div>
                  <div className={styles.countryDropdownItem}>
                    <span className={styles.countryDropdownFlag}>
                      <svg width="22" height="15" viewBox="0 0 20 14" fill="none">
                        <rect width="20" height="4.67" fill="#FF9933" rx="1" />
                        <rect y="4.67" width="20" height="4.67" fill="#FFFFFF" />
                        <rect y="9.33" width="20" height="4.67" fill="#138808" rx="1" />
                        <circle cx="10" cy="7" r="1.8" stroke="#000080" strokeWidth="0.6" fill="none" />
                      </svg>
                    </span>
                    <div className={styles.countryDropdownInfo}>
                      <span className={styles.countryDropdownName}>India</span>
                      <span className={styles.countryDropdownSub}>Currently delivering across Kerala</span>
                    </div>
                    <span className={styles.countryDropdownActive}>✓</span>
                  </div>
                  <div className={styles.countryDropdownDivider} />
                  <div className={styles.countryDropdownFooter}>More regions coming soon</div>
                </div>
              )}
            </div>

            <span className={styles.pillDivider} />

            <input
              ref={pinInputRef}
              type="text"
              value={
                isPinFocused
                  ? typedInput
                  : pinCode && deliveryStatus.area
                  ? `${pinCode}, ${deliveryStatus.area}, ${
                      deliveryStatus.district || deliveryStatus.state || "Kerala"
                    }, India`
                  : typedInput || pinCode
              }
              onFocus={() => {
                setIsPinFocused(true);
                const q = typedInput || pinCode;
                if (q && q.length >= 1) {
                  searchLocationQuery(q);
                }
              }}
              onBlur={() => {
                setTimeout(() => {
                  setIsPinFocused(false);
                  setShowSuggestions(false);
                  const trimmed = typedInput.trim();
                  if (trimmed && trimmed.length >= 2 && !pinCode) {
                    checkDelivery(trimmed);
                  }
                }, 200);
              }}
              onChange={(e) => {
                let val = e.target.value;
                const cleanDigits = val.replace(/\D/g, "");

                // If editing a formatted string and digits changed, strip the old city text
                if (val.includes(",") && cleanDigits !== pinCode) {
                  val = cleanDigits;
                }

                setTypedInput(val);
                setValidationErrors((prev) => ({ ...prev, location: undefined }));

                if (!val.trim()) {
                  setDeliveryStatus(EMPTY_DELIVERY_STATUS);
                  setPinCode("");
                  setSuggestions([]);
                  setShowSuggestions(false);
                  if (typeof window !== "undefined") {
                    try {
                      localStorage.removeItem("occassions_delivery_pincode");
                      localStorage.removeItem("occassions_delivery_area");
                      localStorage.removeItem("occassions_delivery_location_text");
                    } catch {}
                  }
                  return;
                }

                searchLocationQuery(val);

                const pinMatch = val.match(/\b([1-9]\d{5})\b/);
                const detectedPin = pinMatch ? pinMatch[1] : (/^[1-9]\d{5}$/.test(cleanDigits) ? cleanDigits : null);

                if (detectedPin) {
                  setPinCode(detectedPin);
                  if (typeof window !== "undefined") {
                    try {
                      localStorage.setItem("occassions_delivery_pincode", detectedPin);
                      localStorage.setItem("occassions_delivery_location_text", val);
                      window.dispatchEvent(
                        new CustomEvent("occasions:delivery-pin-updated", {
                          detail: { pinCode: detectedPin },
                        })
                      );
                    } catch {}
                  }
                  checkDelivery(detectedPin);
                } else if (pinCode) {
                  setPinCode("");
                }
              }}
              onKeyDown={(e) => {
                const hasList = showSuggestions && suggestions.length > 0;

                if (e.key === "ArrowDown") {
                  if (suggestions.length === 0) return;
                  e.preventDefault();
                  if (!showSuggestions) {
                    setShowSuggestions(true);
                    setActiveIndex(0);
                    return;
                  }
                  setActiveIndex((i) => (i + 1) % suggestions.length);
                  return;
                }

                if (e.key === "ArrowUp") {
                  if (!hasList) return;
                  e.preventDefault();
                  setActiveIndex((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
                  return;
                }

                if (e.key === "Escape") {
                  setShowSuggestions(false);
                  setActiveIndex(-1);
                  return;
                }

                if (e.key === "Enter") {
                  e.preventDefault();
                  if (hasList) {
                    // Pick the highlighted one, or the first if none is highlighted
                    handleSelectLocation(suggestions[activeIndex >= 0 ? activeIndex : 0]);
                  } else if (typedInput) {
                    checkDelivery(typedInput);
                    setShowSuggestions(false);
                  }
                }
              }}
              className={styles.pillInput}
              placeholder="Enter your delivery pincode"
              aria-label="Delivery Location"
              role="combobox"
              aria-expanded={showSuggestions}
              aria-controls="location-suggestions"
              aria-autocomplete="list"
              aria-activedescendant={
                activeIndex >= 0 ? `location-option-${activeIndex}` : undefined
              }
              autoComplete="off"
            />

            {deliveryStatus.loading && (
              <span className={styles.deliveryLoading}>…</span>
            )}

            {!deliveryStatus.loading && (pinCode || typedInput) && (
              <button
                type="button"
                onClick={() => {
                  setPinCode("");
                  setTypedInput("");
                  setIsPinFocused(true);
                  setSuggestions([]);
                  setShowSuggestions(false);
                  setActiveIndex(-1);
                  setValidationErrors((prev) => ({ ...prev, location: undefined }));
                  setDeliveryStatus(EMPTY_DELIVERY_STATUS);
                  if (typeof window !== "undefined") {
                    try {
                      localStorage.removeItem("occassions_delivery_pincode");
                      localStorage.removeItem("occassions_delivery_area");
                      localStorage.removeItem("occassions_delivery_location_text");
                    } catch {}
                  }
                }}
                className={styles.clearCircleBtn}
                aria-label="Clear location"
              >
                <X size={11} strokeWidth={2.6} />
              </button>
            )}
          </div>

          {/* Autocomplete Dropdown for Location / PIN */}
          {showSuggestions && suggestions.length > 0 && (
            <div
              id="location-suggestions"
              ref={suggestionsListRef}
              role="listbox"
              className={styles.suggestionsDropdown}
              onMouseDown={(e) => e.preventDefault()}
            >
              {suggestions.map((item, idx) => (
                <div
                  key={`${item.pinCode}-${item.area}-${idx}`}
                  id={`location-option-${idx}`}
                  data-index={idx}
                  role="option"
                  aria-selected={idx === activeIndex}
                  className={`${styles.suggestionItem} ${
                    idx === activeIndex ? styles.suggestionItemActive : ""
                  }`}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleSelectLocation(item);
                  }}
                >
                  <MapPin size={13} className={styles.suggestionIcon} />
                  <div className={styles.suggestionInfo}>
                    <span className={styles.suggestionArea}>{item.area}</span>
                    <span className={styles.suggestionDistrict}>
                      {item.district ? `, ${item.district}` : ""}
                    </span>
                  </div>
                  <span className={styles.suggestionPin}>{item.pinCode}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {validationErrors.location && (
          <div className={styles.validationError}>
            <AlertTriangle size={13} strokeWidth={2.5} color="#d9381e" />
            <span>{validationErrors.location}</span>
          </div>
        )}

        {/* Display Verified Delivery Charge and Distance (Strictly within 50 km) */}
        {!deliveryStatus.loading &&
          deliveryStatus.serviceable === true &&
          (deliveryStatus.distance_km === null || deliveryStatus.distance_km <= 50) &&
          typeof deliveryStatus.delivery_charge === "number" && (
            <div className={styles.deliverySuccessCallout}>
              <CheckCircle2 size={13} strokeWidth={2.5} color="#15803d" />
              <span>
                {deliveryStatus.delivery_charge === 0
                  ? `Free Delivery (${deliveryStatus.distance_km} km from shop)`
                  : `₹${deliveryStatus.delivery_charge} Delivery charge (${deliveryStatus.distance_km} km from shop)`}
              </span>
            </div>
          )}

        {/* Display Serviceability Error only if unserviceable or beyond 50 km and not already shown above */}
        {!deliveryStatus.loading &&
          (deliveryStatus.serviceable === false ||
            (deliveryStatus.distance_km !== null && deliveryStatus.distance_km > 50)) &&
          !validationErrors.location && (
            <div className={styles.validationError}>
              <AlertTriangle size={13} strokeWidth={2.5} color="#d9381e" />
              <span>
                {deliveryStatus.distance_km !== null && deliveryStatus.distance_km > 50
                  ? "Sorry! Delivery is currently available only within 50 km of Calicut."
                  : deliveryStatus.message || "Sorry! Delivery is currently available only within 50 km of Calicut."}
              </span>
            </div>
          )}

        {/* Genuine Product Stock Availability Warning (Only if item is genuinely out of stock) */}
        {product.stock !== undefined && product.stock <= 0 && (
          <div
            className={styles.unavailableWarning}
            onClick={() => {
              document
                .getElementById("similar-products")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
            role="alert"
          >
            <AlertTriangle
              size={13}
              className={styles.warningIcon}
              fill="#d9381e"
              stroke="#d9381e"
              color="#ffffff"
            />
            <span>
              This item is currently out of stock. Tap below to explore available gifts.
            </span>
          </div>
        )}


        {/* Cake Message Input (Only for cakes) */}
        {isCake && (
          <div className={styles.cakeMessageRow}>
            <label className={styles.dropdownLabel}>Message on Cake</label>
            <div className={styles.dropdownPill}>
              <input
                type="text"
                value={cakeMessage}
                onChange={(e) => setCakeMessage(e.target.value)}
                placeholder="e.g. Happy Birthday!"
                className={styles.cakeMessageInput}
                maxLength={40}
                aria-label="Message on Cake"
              />
            </div>
          </div>
        )}

        {/* Card Message Input (Only for flowers) */}
        {isFlower && (
          <div className={styles.cakeMessageRow}>
            <label className={styles.dropdownLabel}>Message on Card</label>
            <div className={styles.dropdownPill}>
              <input
                type="text"
                value={cardMessage}
                onChange={(e) => setCardMessage(e.target.value)}
                placeholder="e.g. With love on your special day!"
                className={styles.cakeMessageInput}
                maxLength={100}
                aria-label="Message on Card"
              />
            </div>
          </div>
        )}
      </div>

      {/* About the product heading + 3 Standalone White Rounded Accordions */}
      <div className={styles.aboutProductSection}>
        <h3 className={styles.sectionHeading}>About the product</h3>
        <div className={styles.accordionContainer}>
          {/* Accordion 1: Description */}
          <div className={styles.accordionCard}>
            <button
              type="button"
              onClick={() => toggleAccordion("description")}
              className={styles.accordionBtn}
              aria-expanded={openAccordions.description}
            >
              <span className={styles.accordionTitle}>Description</span>
              {openAccordions.description ? (
                <ChevronUp size={14} className={styles.accordionChevron} />
              ) : (
                <ChevronDown size={14} className={styles.accordionChevron} />
              )}
            </button>

            {openAccordions.description && (
              <div className={styles.accordionBody}>
                {product.description ? (
                  product.description.includes("\n") ? (
                    product.description
                      .split("\n")
                      .map((p, i) => p.trim() && <p key={i} className={styles.bodyParagraph}>{p.trim()}</p>)
                  ) : (
                    <p className={styles.bodyParagraph}>{product.description}</p>
                  )
                ) : (
                  <p className={styles.bodyParagraph}>
                    Brighten their special day with the cheerful charm of radiant flowers beautifully arranged to spread happiness, warmth, and joy. A vibrant bouquet perfect for making celebrations feel extra special.
                  </p>
                )}

                {productIncludesList.length > 0 && (
                  <>
                    <h4 className={styles.bodySubHeading}>Product Details:</h4>
                    <ul className={styles.bulletList}>
                      {productIncludesList.map((item: string, idx: number) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Accordion 2: Instructions */}
          {showInstructionsAccordion && (
            <div className={styles.accordionCard}>
              <button
                type="button"
                onClick={() => toggleAccordion("instructions")}
                className={styles.accordionBtn}
                aria-expanded={openAccordions.instructions}
              >
                <span className={styles.accordionTitle}>Instructions</span>
                {openAccordions.instructions ? (
                  <ChevronUp size={14} className={styles.accordionChevron} />
                ) : (
                  <ChevronDown size={14} className={styles.accordionChevron} />
                )}
              </button>

              {openAccordions.instructions && (
                <div className={styles.accordionBody}>
                  {hasInstructions && (
                    <ul className={styles.bulletList}>
                      {productInstructionsList.map((item: string, idx: number) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  )}
                  {hasCareQuality && (
                    <>
                      <h4
                        className={styles.bodySubHeading}
                        style={{ marginTop: hasInstructions ? "14px" : 0 }}
                      >
                        Care &amp; Quality:
                      </h4>
                      <p className={styles.bodyParagraph} style={{ marginBottom: 0 }}>
                        {productCareQuality}
                      </p>
                    </>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Accordion 3: Delivery Info */}
          {showDeliveryAccordion && (
            <div className={styles.accordionCard}>
              <button
                type="button"
                onClick={() => toggleAccordion("delivery")}
                className={styles.accordionBtn}
                aria-expanded={openAccordions.delivery}
              >
                <span className={styles.accordionTitle}>Delivery Info</span>
                {openAccordions.delivery ? (
                  <ChevronUp size={14} className={styles.accordionChevron} />
                ) : (
                  <ChevronDown size={14} className={styles.accordionChevron} />
                )}
              </button>

              {openAccordions.delivery && (
                <div className={styles.accordionBody}>
                  <ul className={styles.bulletList}>
                    {productDeliveryList.map((item: string, idx: number) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Purchase Controls: Quantity Selector + Add to Cart (Row 1), Buy Now (Row 2) */}
      <div className={styles.purchaseControlsWrapper}>
        {isCustomTableDecor && (
          <div
            role="status"
            style={{
              fontSize: "11.5px",
              color: "#be185d",
              fontWeight: 500,
              lineHeight: 1.35,
            }}
          >
            Custom Table Décor orders start from a minimum of {tableDecorCfg.minQty} units{tableDecorCfg.maxQty < 500 ? ` (max ${tableDecorCfg.maxQty} units)` : ""}.
          </div>
        )}

        {validationErrors.quantity && !isCustomTableDecor && (
          <div className={styles.validationError}>
            <AlertTriangle size={13} strokeWidth={2.5} color="#d9381e" />
            <span>{validationErrors.quantity}</span>
          </div>
        )}

        {/* Row 1: Quantity on Left (hidden for Custom Table Décor since top unit stepper already controls quantity) + Add to Cart on Right */}
        <div className={styles.qtyAndCartRow}>
          {!isCustomTableDecor && (
            <div className={styles.quantityStepper}>
              <button
                type="button"
                onClick={() => {
                  setCustomQtyDraft(null);
                  setQuantity((q) => Math.max(minQuantity, q - 1));
                }}
                className={styles.qtyStepperBtn}
                disabled={quantity <= minQuantity}
                aria-label="Decrease quantity"
              >
                <Minus size={13} strokeWidth={2.2} />
              </button>
              <span className={styles.qtyValue}>{quantity}</span>
              <button
                type="button"
                onClick={() => {
                  setCustomQtyDraft(null);
                  setQuantity((q) => Math.min(maxQuantity, q + 1));
                }}
                disabled={quantity >= maxQuantity}
                className={styles.qtyStepperBtn}
                aria-label="Increase quantity"
              >
                <Plus size={13} strokeWidth={2.2} />
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={handleAddToCart}
            className={`${styles.addToCartBtn} ${
              addedFeedback ? styles.addedSuccess : ""
            }`}
          >
            {addedFeedback ? (
              <>
                <Check size={15} strokeWidth={2.5} />
                <span>Added to Cart!</span>
              </>
            ) : (
              <span>Add to Cart</span>
            )}
          </button>
        </div>

        {/* Row 2: Buy Now Button */}
        <button
          type="button"
          onClick={handleBuyNow}
          className={styles.buyNowBtn}
        >
          <span>Buy Now</span>
        </button>
      </div>

      {/* Buy Now Add-on Products Modal Popup */}
      <AddonModal
        isOpen={isBuyNowAddonOpen}
        onClose={() => setIsBuyNowAddonOpen(false)}
        selectedAddons={selectedAddons}
        onAddonChange={onAddonChange || (() => {})}
        mainCategory={isCake ? "cakes" : isBasket ? "flower-basket" : "flower-bouquet"}
        currentProductId={product.id}
        currentProductSlug={product.slug}
        isBuyNow={true}
        basePrice={isCustomTableDecor ? tableDecorUnitPrice : activePrice}
        quantity={quantity}
        onProceed={() => proceedToCheckout(selectedAddons)}
        onSkip={() => proceedToCheckout({})}
      />
    </div>
  );
}