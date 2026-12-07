"use client";

import React, { useState, useEffect, useRef } from "react";
import MediaLibrary from "@/components/admin/MediaLibrary";
import { useScrollLock } from "@/lib/scrollLock";
import { useAuth } from "@/context/AuthContext";
import {
  AllCustomOptionsConfig,
  CakeWeightOption,
  ProductCustomOptions,
  resolveProductCategoryKey,
  slugifyOptionKey,
} from "@/lib/customOptions";
import {
  X,
  Upload,
  Image as ImageIcon,
  Plus,
  Trash2,
  Check,
  AlertCircle,
  Tag,
  Layers,
  DollarSign,
  Package,
  RefreshCw,
  FileText,
} from "lucide-react";

const EMPTY_ARRAY: any[] = [];
const DEFAULT_CATEGORIES = [
  { id: "cat-flower-bouquet", name: "Flower Bouquet", slug: "flower-bouquet" },
  { id: "cat-flower-basket", name: "Flower Basket", slug: "flower-basket" },
  { id: "cat-cakes", name: "Cakes", slug: "cakes" },
  { id: "cat-table-decor", name: "Table Decor", slug: "table-decor" },
  { id: "cat-wreath", name: "Wreath", slug: "wreath" },
];

interface ProductFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  product?: any | null;
  categories: Array<{ id: string; name: string; slug: string }>;
  flowerTypes?: Array<{ id: string; name: string; slug: string }>;
  occasions?: Array<{ id: string; name: string; slug: string }>;
  onSave: (productData: any) => Promise<boolean>;
  onCategoriesUpdated?: () => Promise<void> | void;
}

export default function ProductFormModal({
  isOpen,
  onClose,
  product,
  categories = DEFAULT_CATEGORIES,
  flowerTypes = EMPTY_ARRAY,
  occasions = EMPTY_ARRAY,
  onSave,
  onCategoriesUpdated,
}: ProductFormModalProps) {
  const isEditing = Boolean(product?.id);

  const { getAuthHeaders } = useAuth();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [isSlugManuallyEdited, setIsSlugManuallyEdited] = useState(false);
  const [sku, setSku] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  // About the Product: A. Description & Specifications
  const [description, setDescription] = useState("");
  const [specifications, setSpecifications] = useState<string[]>([]);
  const [newSpecInput, setNewSpecInput] = useState("");

  // About the Product: B. Care Instructions & Quality
  const [instructionPoints, setInstructionPoints] = useState<string[]>([]);
  const [newInstructionInput, setNewInstructionInput] = useState("");
  const [careQuality, setCareQuality] = useState("");

  // About the Product: C. Delivery Info Points
  const [deliveryPoints, setDeliveryPoints] = useState<string[]>([]);
  const [newDeliveryInput, setNewDeliveryInput] = useState("");

  const [localCategories, setLocalCategories] = useState<Array<{ id: string; name: string; slug: string }>>(categories);
  const [categoryId, setCategoryId] = useState("");
  const [additionalCategoryIds, setAdditionalCategoryIds] = useState<string[]>([]);
  const [filterCategories, setFilterCategories] = useState<string[]>([]);
  const [availableFilterTabs, setAvailableFilterTabs] = useState<Array<{ id: string; tab_id: string; label: string }>>([]);
  const [loadingFilterTabs, setLoadingFilterTabs] = useState(false);
  const [newFilterCatName, setNewFilterCatName] = useState("");
  const [creatingFilterCat, setCreatingFilterCat] = useState(false);
  const [creatingCat, setCreatingCat] = useState(false);
  const [categoryActionError, setCategoryActionError] = useState<string | null>(null);
  const [addonCategory, setAddonCategory] = useState<string>("Chocolates");
  const [showNewCatInput, setShowNewCatInput] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [flowerTypeId, setFlowerTypeId] = useState("");
  const [occasionId, setOccasionId] = useState("");
  const [price, setPrice] = useState<number | string>("");
  const [originalPrice, setOriginalPrice] = useState<number | string>("");
  const [stock, setStock] = useState<number | string>(45);
  const [lowStockThreshold, setLowStockThreshold] = useState<number | string>(5);
  const [status, setStatus] = useState<"published" | "draft" | "archived">("published");
  const [type, setType] = useState<"flower" | "cake" | "basket" | "wreath" | "decor" | "general">("flower");
  const [featured, setFeatured] = useState(false);
  const [badge, setBadge] = useState("");
  const [deliveryInfo, setDeliveryInfo] = useState("Same-day Calicut express delivery available");
  const [images, setImages] = useState<string[]>([]);
  const [customImageUrl, setCustomImageUrl] = useState("");

  // Category specific attributes & dynamic custom options
  const [cakeWeight, setCakeWeight] = useState("1kg");
  const [egglessAvailable, setEgglessAvailable] = useState(true);
  const [stemPrice, setStemPrice] = useState<number | string>(60);
  const [minStems, setMinStems] = useState<number | string>(12);
  const [maxStems, setMaxStems] = useState<number | string>(42);
  const [categoryCustomConfig, setCategoryCustomConfig] = useState<AllCustomOptionsConfig | null>(null);
  const [allowCustomOption, setAllowCustomOption] = useState<boolean>(true);
  const [useCategoryDefaults, setUseCategoryDefaults] = useState<boolean>(true);
  const [tableCustomUnitPrice, setTableCustomUnitPrice] = useState<string>("");
  const [tableMinQty, setTableMinQty] = useState<number | string>(6);
  const [tableMaxQty, setTableMaxQty] = useState<number | string>(500);
  const [tableDefaultHeight, setTableDefaultHeight] = useState<string>("");
  const [tablePricePerFoot, setTablePricePerFoot] = useState<string>("");
  const [tableMinHeight, setTableMinHeight] = useState<string>("");
  const [tableMaxHeight, setTableMaxHeight] = useState<string>("");
  const [useCustomCakeWeights, setUseCustomCakeWeights] = useState<boolean>(false);
  const [cakeWeights, setCakeWeights] = useState<CakeWeightOption[]>([]);
  const [newCakeWeightLabel, setNewCakeWeightLabel] = useState("");
  const [newCakeWeightPrice, setNewCakeWeightPrice] = useState("");

  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Specifications handlers
  const handleAddSpec = () => {
    if (!newSpecInput.trim()) return;
    const lines = newSpecInput
      .split("\n")
      .map((s) => s.trim().replace(/^[-*•]\s*/, ""))
      .filter(Boolean);
    setSpecifications((prev) => [...prev, ...lines]);
    setNewSpecInput("");
  };

  const handleRemoveSpec = (index: number) => {
    setSpecifications((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleUpdateSpec = (index: number, val: string) => {
    setSpecifications((prev) => {
      const copy = [...prev];
      copy[index] = val;
      return copy;
    });
  };

  // Instruction points handlers
  const handleAddInstruction = () => {
    if (!newInstructionInput.trim()) return;
    const lines = newInstructionInput
      .split("\n")
      .map((s) => s.trim().replace(/^[-*•]\s*/, ""))
      .filter(Boolean);
    setInstructionPoints((prev) => [...prev, ...lines]);
    setNewInstructionInput("");
  };

  const handleRemoveInstruction = (index: number) => {
    setInstructionPoints((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleUpdateInstruction = (index: number, val: string) => {
    setInstructionPoints((prev) => {
      const copy = [...prev];
      copy[index] = val;
      return copy;
    });
  };

  // Delivery points handlers
  const handleAddDeliveryPoint = () => {
    if (!newDeliveryInput.trim()) return;
    const lines = newDeliveryInput
      .split("\n")
      .map((s) => s.trim().replace(/^[-*•]\s*/, ""))
      .filter(Boolean);
    setDeliveryPoints((prev) => [...prev, ...lines]);
    setNewDeliveryInput("");
  };

  const handleRemoveDeliveryPoint = (index: number) => {
    setDeliveryPoints((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleUpdateDeliveryPoint = (index: number, val: string) => {
    setDeliveryPoints((prev) => {
      const copy = [...prev];
      copy[index] = val;
      return copy;
    });
  };

  // Lock background body scroll cleanly (fixed background, no layout jumps or movement)
  useScrollLock(isOpen);

  // Initialize or reset form
  useEffect(() => {
    if (!isOpen) {
      setSku("");
      setError(null);
      setUploadError(null);
      setUploadProgress(null);
      setIsDragging(false);
      setIsSlugManuallyEdited(false);
      return;
    }

    if (product) {
      setName(product.name || "");
      setSlug(product.slug || "");
      setIsSlugManuallyEdited(Boolean(product.slug));
      setSku(product.sku || "");
      setShortDescription(product.shortDescription || product.short_description || "");
      setDescription(product.description || "");

      // Specifications (Product Details / Includes)
      let initialSpecs: string[] = [];
      if (Array.isArray(product.includes)) {
        initialSpecs = product.includes.filter(Boolean);
      } else if (typeof product.includes === "string" && product.includes.trim()) {
        try {
          const parsed = JSON.parse(product.includes);
          if (Array.isArray(parsed)) initialSpecs = parsed.filter(Boolean);
          else initialSpecs = product.includes.split("\n").map((s: string) => s.trim().replace(/^[-*•]\s*/, "")).filter(Boolean);
        } catch {
          initialSpecs = product.includes.split("\n").map((s: string) => s.trim().replace(/^[-*•]\s*/, "")).filter(Boolean);
        }
      }
      setSpecifications(initialSpecs);
      setNewSpecInput("");

      // Care Instructions
      let initialInst: string[] = [];
      if (Array.isArray(product.instructions)) {
        initialInst = product.instructions.filter(Boolean);
      } else if (typeof product.instructions === "string" && product.instructions.trim()) {
        initialInst = product.instructions
          .split("\n")
          .map((line: string) => line.trim().replace(/^[-*•]\s*/, ""))
          .filter(Boolean);
      }
      setInstructionPoints(initialInst);
      setNewInstructionInput("");

      // Care & Quality
      const attrs = typeof product.attributes === "object" && product.attributes !== null ? product.attributes : {};
      const cq =
        product.careQuality ??
        product.care_quality ??
        attrs?.careQuality ??
        "";
      setCareQuality(cq);

      // Delivery Points
      let initialDel: string[] = [];
      const rawDel = product.deliveryInfo || product.delivery_info;
      if (Array.isArray(rawDel)) {
        initialDel = rawDel.filter(Boolean);
      } else if (typeof rawDel === "string" && rawDel.trim()) {
        initialDel = rawDel
          .split("\n")
          .map((line: string) => line.trim().replace(/^[-*•]\s*/, ""))
          .filter(Boolean);
      }
      setDeliveryPoints(initialDel);
      setNewDeliveryInput("");

      let initialCat = product.categoryId || product.category_id || "";
      if (!initialCat && (product.categorySlug || product.category)) {
        const slug = (product.categorySlug || product.category).toLowerCase().replace(/^cat-/, "");
        const matched = categories.find((c) => c.slug === slug || c.id === `cat-${slug}` || c.id === slug);
        if (matched) initialCat = matched.id;
      }
      const resolvedInitCat = initialCat || (categories[0]?.id || "cat-flower-bouquet");
      setCategoryId(resolvedInitCat);
      setAdditionalCategoryIds(
        Array.isArray(attrs?.additionalCategoryIds)
          ? attrs.additionalCategoryIds.filter((cid: string) => cid && cid !== resolvedInitCat)
          : []
      );
      setFilterCategories(
        Array.isArray(attrs?.filterCategories)
          ? attrs.filterCategories.map((c: any) => String(c).trim()).filter(Boolean)
          : []
      );
      const defaultAddonCat =
        product.type === "cake" || (product.name && /cake|pastry/i.test(product.name))
          ? "Cakes"
          : product.type === "basket" || (product.name && /basket/i.test(product.name))
          ? "Flower Baskets"
          : product.type === "flower" || (product.name && /bouquet|roses|lily|carnation/i.test(product.name))
          ? "Flower Bouquets"
          : "Chocolates";
      setAddonCategory(product.addonCategory || product.addon_category || defaultAddonCat);
      setFlowerTypeId(product.flowerTypeId || product.flower_type_id || "");
      setOccasionId(product.occasionId || product.occasion_id || "");
      setPrice(product.price ?? "");
      setOriginalPrice(product.originalPrice || product.discount_price || "");
      setStock(product.stock ?? 45);
      setLowStockThreshold(product.lowStockThreshold || product.low_stock_threshold || 5);
      setStatus(product.status || (product.active ? "published" : "draft"));
      setType(product.type || "flower");
      setFeatured(Boolean(product.featured));
      setBadge(product.badge || "");
      setDeliveryInfo(product.deliveryInfo || product.delivery_info || "Same-day Calicut express delivery available");

      let parsedImgs: string[] = [];
      if (Array.isArray(product.images)) {
        parsedImgs = product.images;
      } else if (typeof product.images === "string") {
        try {
          parsedImgs = JSON.parse(product.images);
        } catch {
          parsedImgs = [product.images];
        }
      }
      setImages(parsedImgs.length > 0 ? parsedImgs : [product.image || "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647361/occasions/categories/categories-flower-bouquet.jpg"]);

      // Attributes already extracted above as `attrs`
      setCakeWeight(attrs?.weight || "1kg");
      setEgglessAvailable(attrs?.egglessAvailable ?? true);
      setStemPrice(attrs?.stemPrice ?? 60);
      setMinStems(attrs?.minStems ?? 12);
      setMaxStems(attrs?.maxStems ?? 42);

      const savedCustom: ProductCustomOptions | undefined = attrs?.customOptions;
      setAllowCustomOption(savedCustom?.allowCustom !== false);
      setUseCategoryDefaults(savedCustom?.useCategoryDefaults !== false);
      if (savedCustom?.customPricePerFlower != null) {
        setStemPrice(savedCustom.customPricePerFlower);
      }
      if (savedCustom?.minFlowers != null) {
        setMinStems(savedCustom.minFlowers);
      }
      if (savedCustom?.maxFlowers != null) {
        setMaxStems(savedCustom.maxFlowers);
      }
      setTableCustomUnitPrice(
        savedCustom?.customPricePerUnit != null
          ? String(savedCustom.customPricePerUnit)
          : ""
      );
      setTableMinQty(savedCustom?.minQty ?? 6);
      setTableMaxQty(savedCustom?.maxQty ?? 500);
      setTableDefaultHeight(
        savedCustom?.defaultHeight != null ? String(savedCustom.defaultHeight) : ""
      );
      setTablePricePerFoot(
        savedCustom?.pricePerFoot != null ? String(savedCustom.pricePerFoot) : ""
      );
      setTableMinHeight(
        savedCustom?.minHeight != null ? String(savedCustom.minHeight) : ""
      );
      setTableMaxHeight(
        savedCustom?.maxHeight != null ? String(savedCustom.maxHeight) : ""
      );
      if (Array.isArray(savedCustom?.weights) && savedCustom.weights.length > 0) {
        setUseCustomCakeWeights(true);
        setCakeWeights(savedCustom.weights);
      } else {
        setUseCustomCakeWeights(false);
        setCakeWeights([]);
      }
    } else {
      // Reset for new product
      setName("");
      setSlug("");
      setIsSlugManuallyEdited(false);
      // Generate a stable SKU once if not already present
      setSku((current) => (current ? current : `SKU-OCC-${Math.floor(100000 + Math.random() * 900000)}`));
      setShortDescription("");
      setDescription("");
      setSpecifications([
        "100% Fresh Handpicked Blooms",
        "Artisanal Signature Wrapping",
        "Complimentary Greeting Message Card",
      ]);
      setNewSpecInput("");
      setInstructionPoints([]);
      setNewInstructionInput("");
      setCareQuality("");
      setDeliveryPoints([]);
      setNewDeliveryInput("");
      setCategoryId(categories[0]?.id || "cat-flower-bouquet");
      setAdditionalCategoryIds([]);
      setFilterCategories([]);
      setAddonCategory("Chocolates");
      setFlowerTypeId("");
      setOccasionId(occasions[0]?.id || "occ-birthday");
      setPrice("");
      setOriginalPrice("");
      setStock(45);
      setLowStockThreshold(5);
      setStatus("published");
      setType("flower");
      setFeatured(false);
      setBadge("");
      setDeliveryInfo("");
      setImages([]);
      setCakeWeight("1kg");
      setEgglessAvailable(true);
      setStemPrice(60);
      setMinStems(12);
      setMaxStems(42);
      setAllowCustomOption(true);
      setUseCategoryDefaults(true);
      setTableCustomUnitPrice("");
      setTableMinQty(6);
      setTableMaxQty(500);
      setTableDefaultHeight("");
      setTablePricePerFoot("");
      setTableMinHeight("");
      setTableMaxHeight("");
      setUseCustomCakeWeights(false);
      setCakeWeights([]);
      setNewCakeWeightLabel("");
      setNewCakeWeightPrice("");
    }
    setError(null);
    setUploadError(null);
    setUploadProgress(null);
    setShowNewCatInput(false);
    setNewCatName("");
    setNewFilterCatName("");
    setCategoryActionError(null);
  }, [isOpen, product]);

  useEffect(() => {
    if (!isOpen) return;
    fetch(`/api/custom-options?all=true&_t=${Date.now()}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.success && d.options) {
          setCategoryCustomConfig(d.options);
        }
      })
      .catch(() => null);
  }, [isOpen]);

  useEffect(() => {
    setLocalCategories(categories);
  }, [categories]);

  // Dynamically load available filter categories/tabs for the currently selected product category
  useEffect(() => {
    if (!isOpen || !categoryId) return;
    let active = true;
    const matchedCat = localCategories.find((c) => c.id === categoryId);
    const catSlug = matchedCat?.slug || categoryId.replace(/^cat-/, "");

    setLoadingFilterTabs(true);
    fetch(
      `/api/admin/category-tabs?category=${encodeURIComponent(catSlug)}&category_id=${encodeURIComponent(categoryId)}&_t=${Date.now()}`,
      {
        cache: "no-store",
        credentials: "include",
        headers: { "Cache-Control": "no-cache", ...getAuthHeaders() },
      }
    )
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (data?.success && Array.isArray(data.tabs)) {
          setAvailableFilterTabs(data.tabs);
        } else {
          setAvailableFilterTabs([]);
        }
      })
      .catch(() => {
        if (active) setAvailableFilterTabs([]);
      })
      .finally(() => {
        if (active) setLoadingFilterTabs(false);
      });

    return () => {
      active = false;
    };
  }, [isOpen, categoryId, localCategories, getAuthHeaders]);

  const handleCreatePrimaryCategory = async (): Promise<string | null> => {
    const cleanName = newCatName.trim();
    setCategoryActionError(null);
    if (!cleanName) {
      setCategoryActionError("Please enter a category name.");
      return null;
    }

    const dup = localCategories.find(
      (c) => c.name.trim().toLowerCase() === cleanName.toLowerCase()
    );
    if (dup) {
      setCategoryActionError(`Category "${dup.name}" already exists.`);
      return null;
    }

    setCreatingCat(true);
    try {
      const cleanSlug = cleanName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
      const res = await fetch("/api/categories", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() },
        body: JSON.stringify({
          name: cleanName,
          slug: cleanSlug,
          displayOrder: localCategories.length + 1,
          active: 1,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!data.success || !data.category) {
        setCategoryActionError(data.error || "Failed to create category.");
        return null;
      }

      const createdCat = {
        id: data.category.id,
        name: data.category.name,
        slug: data.category.slug,
      };
      setLocalCategories((prev) =>
        prev.some((c) => c.id === createdCat.id) ? prev : [...prev, createdCat]
      );
      setCategoryId(createdCat.id);
      setAdditionalCategoryIds((prev) => prev.filter((id) => id !== createdCat.id));
      setShowNewCatInput(false);
      setNewCatName("");
      await onCategoriesUpdated?.();
      return createdCat.id;
    } catch {
      setCategoryActionError("Network error creating category.");
      return null;
    } finally {
      setCreatingCat(false);
    }
  };

  const handleCreateFilterCategory = async (): Promise<string | null> => {
    const cleanLabel = newFilterCatName.trim();
    setCategoryActionError(null);
    if (!cleanLabel) {
      setCategoryActionError("Please enter a filter category name.");
      return null;
    }

    const existingDup = availableFilterTabs.find(
      (t) => t.label.trim().toLowerCase() === cleanLabel.toLowerCase()
    );
    if (existingDup) {
      setFilterCategories((prev) => {
        const withoutAll = prev.filter((fc) => fc.toLowerCase() !== "all");
        return withoutAll.includes(existingDup.tab_id)
          ? withoutAll
          : [...withoutAll, existingDup.tab_id];
      });
      setNewFilterCatName("");
      return existingDup.tab_id;
    }

    const matchedCat = localCategories.find((c) => c.id === categoryId);
    const catSlug = matchedCat?.slug || categoryId.replace(/^cat-/, "");

    setCreatingFilterCat(true);
    try {
      const res = await fetch("/api/admin/category-tabs", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() },
        body: JSON.stringify({
          category_id: categoryId,
          category_slug: catSlug,
          label: cleanLabel,
          keywords: cleanLabel.toLowerCase(),
          display_order: availableFilterTabs.length + 2,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!data.success || !data.tab) {
        setCategoryActionError(data.error || "Failed to create filter category.");
        return null;
      }

      const createdTab = data.tab;
      setAvailableFilterTabs((prev) => [...prev, createdTab]);
      setFilterCategories((prev) => {
        const withoutAll = prev.filter((fc) => fc.toLowerCase() !== "all");
        return withoutAll.includes(createdTab.tab_id)
          ? withoutAll
          : [...withoutAll, createdTab.tab_id];
      });
      setNewFilterCatName("");
      if (typeof window !== "undefined") {
        try {
          window.dispatchEvent(
            new CustomEvent("occasions:category-tabs-updated", {
              detail: { categorySlug: catSlug },
            })
          );
          localStorage.setItem("occasions_tabs_updated", Date.now().toString());
        } catch {}
      }
      return createdTab.tab_id;
    } catch {
      setCategoryActionError("Network error creating filter category.");
      return null;
    } finally {
      setCreatingFilterCat(false);
    }
  };

  if (!isOpen) return null;

  // Slug generator helper
  const formatSlug = (val: string) => {
    return val
      .toLowerCase()
      .trim()
      .replace(/['"]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  };

  // Auto slug generation on name change when adding new or when slug hasn't been manually detached
  const handleNameChange = (val: string) => {
    setName(val);
    if (!isEditing && !isSlugManuallyEdited) {
      setSlug(formatSlug(val));
    }
  };

  const isAddonCategory =
    categoryId === "cat-addons" ||
    categoryId === "addons" ||
    categoryId.toLowerCase().includes("addon") ||
    categoryId.toLowerCase().includes("add-on");

  const isFlowerProduct =
    !isAddonCategory &&
    type !== "cake" &&
    type !== "wreath" &&
    type !== "decor" &&
    type !== "general" &&
    !categoryId.toLowerCase().includes("cake") &&
    !categoryId.toLowerCase().includes("wreath") &&
    !categoryId.toLowerCase().includes("decor");

  // Process and upload image files to Cloudinary via backend endpoint
  const processFiles = async (fileList: FileList | File[]) => {
    if (!fileList || fileList.length === 0) return;

    setUploading(true);
    setUploadError(null);
    setError(null);

    const files = Array.from(fileList);
    const uploadLimit = isAddonCategory ? 1 : files.length;

    try {
      for (let i = 0; i < uploadLimit; i++) {
        const file = files[i];

        // Format check
        if (!file.type.startsWith("image/")) {
          throw new Error(`File "${file.name}" is not a supported image file (JPG, PNG, WEBP, GIF, SVG, AVIF).`);
        }

        // Size check (10MB max)
        if (file.size > 10 * 1024 * 1024) {
          throw new Error(`File "${file.name}" exceeds 10MB limit. Please choose a smaller photo.`);
        }

        setUploadProgress(
          uploadLimit > 1
            ? `Uploading photo ${i + 1} of ${uploadLimit} to Cloudinary...`
            : "Uploading photo to Cloudinary..."
        );

        const formData = new FormData();
        formData.append("file", file);
        formData.append("categoryId", categoryId);
        formData.append("folder", isAddonCategory ? "addons" : categoryId.replace(/^cat-/, ""));

        const res = await fetch("/api/admin/upload", {
          method: "POST",
          headers: getAuthHeaders(),
          body: formData,
          credentials: "include",
        });

        const data = await res.json();
        if (data.success && data.url) {
          if (isAddonCategory) {
            setImages([data.url]);
            break;
          } else {
            setImages((prev) => {
              const filtered = prev.filter(
                (img) =>
                  img !== "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647384/occasions/products/flower-bouquet/flower-bouquet-white-casablanca-lilies.jpg" &&
                  img !== "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647361/occasions/categories/categories-flower-bouquet.jpg"
              );
              if (filtered.includes(data.url)) return filtered;
              return [data.url, ...filtered];
            });
          }
        } else {
          throw new Error(data.error || "Failed to upload image to Cloudinary storage");
        }
      }
    } catch (err: any) {
      console.error("Server upload failed:", err);
      setUploadError(err.message || "Upload failed. Please check your image format and connection.");
    } finally {
      setUploading(false);
      setUploadProgress(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFiles(e.target.files);
    }
  };

  const handleAddCustomUrl = () => {
    if (!customImageUrl.trim()) return;
    setImages((prev) => [customImageUrl.trim(), ...prev.filter((i) => i !== customImageUrl.trim())]);
    setCustomImageUrl("");
  };

  const handleRemoveImage = (indexToRemove: number) => {
    setImages((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleSetMainImage = (index: number) => {
    setImages((prev) => {
      const selected = prev[index];
      const rest = prev.filter((_, idx) => idx !== index);
      return [selected, ...rest];
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Product name is required");
      formRef.current?.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const numPrice = Number(price);
    if (isNaN(numPrice) || numPrice < 0 || price === "") {
      setError("Please provide a valid selling price");
      formRef.current?.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setSaving(true);
    try {
      const selectedCatObj = localCategories.find((c) => c.id === categoryId);
      const customCategoryKey =
        resolveProductCategoryKey({
          id: product?.id,
          slug: product?.slug,
          name,
          categoryId,
          categorySlug: selectedCatObj?.slug,
          categoryLabel: selectedCatObj?.name,
        }) ||
        (type === "cake"
          ? "cakes"
          : type === "basket"
          ? "flower-basket"
          : type === "decor"
          ? "table-decor"
          : type === "flower"
          ? "flower-bouquet"
          : null);

      const attributes: Record<string, any> = {};
      if (customCategoryKey === "cakes" || type === "cake") {
        attributes.weight = cakeWeight;
        attributes.egglessAvailable = egglessAvailable;
        if (useCustomCakeWeights && cakeWeights.length > 0) {
          attributes.customOptions = {
            weights: cakeWeights.map((w, i) => ({
              id: w.id || slugifyOptionKey(w.label),
              label: w.label.trim(),
              price:
                w.price != null && Number(w.price) >= 0
                  ? Math.round(Number(w.price))
                  : Math.round(numPrice * (Number(w.priceMultiplier) || 1)),
              priceMultiplier: w.priceMultiplier ?? null,
              active: w.active !== false,
              isDefault: Boolean(w.isDefault),
              displayOrder: i + 1,
            })),
          } as ProductCustomOptions;
        } else {
          attributes.customOptions = null;
        }
      } else if (
        customCategoryKey === "flower-bouquet" ||
        customCategoryKey === "flower-basket" ||
        type === "flower" ||
        type === "basket"
      ) {
        const minFlw = Math.max(1, Math.round(Number(minStems) || 3));
        const maxFlw = Math.max(minFlw, Math.round(Number(maxStems) || 100));
        attributes.stemPrice = Number(stemPrice) || 60;
        attributes.minStems = minFlw;
        attributes.maxStems = maxFlw;
        attributes.customOptions = {
          allowCustom: allowCustomOption,
          useCategoryDefaults,
          customPricePerFlower:
            !useCategoryDefaults && Number(stemPrice) > 0
              ? Math.round(Number(stemPrice))
              : null,
          minFlowers: !useCategoryDefaults ? minFlw : null,
          maxFlowers: !useCategoryDefaults ? maxFlw : null,
        } as ProductCustomOptions;
      } else if (customCategoryKey === "table-decor" || type === "decor") {
        const parsedMin = Math.max(1, Math.round(Number(tableMinQty) || 6));
        const parsedMax = Math.max(parsedMin, Math.round(Number(tableMaxQty) || 500));
        const parsedUnit =
          tableCustomUnitPrice.trim() !== ""
            ? Math.max(0, Math.round(Number(tableCustomUnitPrice) || 0))
            : null;

        const hasDefHeight = tableDefaultHeight.trim() !== "";
        const hasRate = tablePricePerFoot.trim() !== "";
        let parsedDefHeight: number | null = null;
        let parsedRate: number | null = null;
        let parsedMinHeight: number | null = null;
        let parsedMaxHeight: number | null = null;

        if (hasDefHeight || hasRate) {
          const defVal = Math.round(Number(tableDefaultHeight) * 100) / 100;
          const rateVal = Math.round(Number(tablePricePerFoot) * 100) / 100;
          if (!Number.isFinite(defVal) || defVal <= 0) {
            throw new Error("Please enter a valid positive Default Height (in Feet) for Table Décor.");
          }
          if (!Number.isFinite(rateVal) || rateVal <= 0) {
            throw new Error("Please enter a valid positive Price per Foot (₹) for Table Décor.");
          }
          parsedDefHeight = defVal;
          parsedRate = rateVal;

          if (tableMinHeight.trim() !== "") {
            const minH = Math.round(Number(tableMinHeight) * 100) / 100;
            if (!Number.isFinite(minH) || minH <= 0) {
              throw new Error("Minimum Height must be a positive number.");
            }
            if (minH > parsedDefHeight) {
              throw new Error("Minimum Height cannot exceed Default Height.");
            }
            parsedMinHeight = minH;
          }

          if (tableMaxHeight.trim() !== "") {
            const maxH = Math.round(Number(tableMaxHeight) * 100) / 100;
            if (!Number.isFinite(maxH) || maxH <= 0) {
              throw new Error("Maximum Height must be a positive number.");
            }
            if (maxH < parsedDefHeight) {
              throw new Error("Maximum Height cannot be less than Default Height.");
            }
            if (parsedMinHeight !== null && maxH < parsedMinHeight) {
              throw new Error("Maximum Height cannot be less than Minimum Height.");
            }
            parsedMaxHeight = maxH;
          }
        }

        attributes.customOptions = {
          allowCustom: allowCustomOption,
          customPricePerUnit: parsedUnit,
          minQty: parsedMin,
          maxQty: parsedMax,
          heightPricingEnabled: parsedDefHeight !== null && parsedRate !== null,
          defaultHeight: parsedDefHeight,
          pricePerFoot: parsedRate,
          minHeight: parsedMinHeight,
          maxHeight: parsedMaxHeight,
        } as ProductCustomOptions;
      }

      const finalSlug = formatSlug(slug.trim() || name.trim()) || `item-${Date.now().toString().slice(-6)}`;

      const finalSpecs = specifications.map((s) => s.trim()).filter(Boolean);
      const finalInstructions = instructionPoints.map((i) => i.trim()).filter(Boolean);
      const finalDelivery = deliveryPoints.map((d) => d.trim()).filter(Boolean);

      let finalCategoryId = categoryId;
      let createdCategoryName: string | undefined;
      if (showNewCatInput && newCatName.trim()) {
        const createdId = await handleCreatePrimaryCategory();
        if (!createdId) {
          setSaving(false);
          return;
        }
        finalCategoryId = createdId;
        createdCategoryName = newCatName.trim();
      }

      let workingFilterCats = [...filterCategories];
      if (newFilterCatName.trim()) {
        const createdFilterId = await handleCreateFilterCategory();
        if (!createdFilterId) {
          setSaving(false);
          return;
        }
        workingFilterCats = [
          ...workingFilterCats.filter((fc) => fc.toLowerCase() !== "all"),
          createdFilterId,
        ];
      }

      const finalAdditionalCats = Array.from(
        new Set(additionalCategoryIds.filter((cid) => cid && cid !== finalCategoryId))
      );
      const finalFilterCats = Array.from(
        new Set(workingFilterCats.map((c) => c.trim()).filter(Boolean))
      );

      const payload = {
        id: isEditing ? product?.id : undefined,
        name: name.trim(),
        slug: finalSlug,
        sku: sku.trim(),
        shortDescription: shortDescription.trim(),
        description: description.trim(),
        includes: finalSpecs,
        instructions: finalInstructions.join("\n"),
        categoryId: finalCategoryId,
        newCategoryName: createdCategoryName,
        flowerTypeId: isFlowerProduct ? (flowerTypeId || "ft-mixed-flowers") : undefined,
        occasionId: occasionId || undefined,
        price: numPrice,
        originalPrice: originalPrice ? Number(originalPrice) : null,
        stock: Number(stock) || 0,
        lowStockThreshold: Number(lowStockThreshold) || 5,
        status,
        type,
        active: status === "published",
        featured,
        badge: badge.trim() || null,
        deliveryInfo: finalDelivery.join("\n"),
        images: images.length > 0 ? images : ["https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647361/occasions/categories/categories-flower-bouquet.jpg"],
        attributes: {
          ...attributes,
          careQuality: careQuality.trim() || null,
          additionalCategoryIds: finalAdditionalCats,
          filterCategories: finalFilterCats,
        },
        addonCategory: isAddonCategory ? addonCategory : undefined,
      };

      const success = await onSave(payload);
      if (success) {
        onClose();
      }
    } catch (err: any) {
      setError(err.message || "Failed to save product");
    } finally {
      setSaving(false);
    }
  };

  const discountPercent =
    originalPrice && Number(originalPrice) > Number(price)
      ? Math.round(((Number(originalPrice) - Number(price)) / Number(originalPrice)) * 100)
      : null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(15, 23, 42, 0.65)",
        backdropFilter: "blur(4px)",
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
        overscrollBehavior: "contain",
      }}
      onWheel={(e) => {
        if (e.target === e.currentTarget) e.stopPropagation();
      }}
    >
      <div
        style={{
          backgroundColor: "#ffffff",
          borderRadius: 20,
          width: "100%",
          maxWidth: "920px",
          maxHeight: "92vh",
          display: "flex",
          flexDirection: "column",
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
          overflow: "hidden",
          overscrollBehavior: "contain",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "20px 24px",
            borderBottom: "1px solid #f1f5f9",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: "#fafafa",
          }}
        >
          <div>
            <h2
              style={{
                margin: "0 0 4px",
                fontSize: "1.35rem",
                fontWeight: 700,
                color: "#831843",
                fontFamily: "var(--font-serif, serif)",
              }}
            >
              {isEditing ? `Edit Product: ${product?.name}` : "Add New Floral / Store Product"}
            </h2>
            <p style={{ margin: 0, fontSize: "0.85rem", color: "#64748b" }}>
              Permanent Cloudinary image storage, inventory management, and storefront publishing.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: "#f1f5f9",
              border: "none",
              borderRadius: "50%",
              width: 36,
              height: 36,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              color: "#475569",
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          style={{
            overflowY: "auto",
            padding: "24px",
            flex: 1,
            overscrollBehavior: "contain",
            WebkitOverflowScrolling: "touch",
          }}
        >
          {error && (
            <div
              style={{
                marginBottom: 20,
                padding: "12px 16px",
                borderRadius: 10,
                background: "#fef2f2",
                border: "1px solid #fecaca",
                color: "#991b1b",
                fontSize: "0.88rem",
                display: "flex",
                alignItems: "center",
                gap: 10,
              }}
            >
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {/* Section 1: Basic Information */}
          <div style={{ marginBottom: 28 }}>
            <h3 style={{ fontSize: "1rem", fontWeight: 700, color: "#1e293b", margin: "0 0 14px", display: "flex", alignItems: "center", gap: 8 }}>
              <Tag size={16} color="#db2777" />
              <span>Basic Information</span>
            </h3>

            <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 16, marginBottom: 14 }}>
              <div>
                <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#475569", marginBottom: 6 }}>
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Scarlet Whisper Crimson Rose Bouquet"
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    borderRadius: 10,
                    border: "1.5px solid #e2e8f0",
                    fontSize: "0.92rem",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#475569", marginBottom: 6 }}>
                  SKU Code
                </label>
                <input
                  type="text"
                  placeholder="SKU-ROSE-001"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    borderRadius: 10,
                    border: "1.5px solid #e2e8f0",
                    fontSize: "0.92rem",
                    boxSizing: "border-box",
                  }}
                />
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 14 }}>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <label style={{ fontSize: "0.8rem", fontWeight: 600, color: "#475569" }}>
                    URL Slug
                  </label>
                  {isSlugManuallyEdited && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsSlugManuallyEdited(false);
                        setSlug(formatSlug(name));
                      }}
                      style={{
                        fontSize: "0.72rem",
                        color: "#c2185b",
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        textDecoration: "underline",
                        padding: 0,
                      }}
                    >
                      Reset to auto
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  placeholder="Auto-generated from product name..."
                  value={slug}
                  onChange={(e) => {
                    setSlug(e.target.value);
                    setIsSlugManuallyEdited(true);
                  }}
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    borderRadius: 10,
                    border: "1.5px solid #e2e8f0",
                    fontSize: "0.92rem",
                    boxSizing: "border-box",
                    fontFamily: "monospace",
                    backgroundColor: !isSlugManuallyEdited && !slug ? "#f8fafc" : "#ffffff",
                  }}
                />
                <div style={{ marginTop: 5, fontSize: "0.74rem", color: "#64748b" }}>
                  Storefront URL: <span style={{ fontFamily: "monospace", color: slug ? "#c2185b" : "#94a3b8", fontWeight: 600 }}>/{slug || (name ? formatSlug(name) : "your-product-slug")}</span>
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#475569", marginBottom: 6 }}>
                  Storefront Badge / Tag (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Bestseller, Fresh Harvest, Atelier Special"
                  value={badge}
                  onChange={(e) => setBadge(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    borderRadius: 10,
                    border: "1.5px solid #e2e8f0",
                    fontSize: "0.92rem",
                    boxSizing: "border-box",
                  }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#475569", marginBottom: 6 }}>
                Short Summary (appears in catalogs &amp; previews)
              </label>
              <input
                type="text"
                placeholder="Handcrafted with 18 velvety crimson Dutch roses and fragrant eucalyptus"
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                style={{
                  width: "100%",
                  padding: "10px 14px",
                  borderRadius: 10,
                  border: "1.5px solid #e2e8f0",
                  fontSize: "0.92rem",
                  boxSizing: "border-box",
                }}
              />
            </div>
          </div>

          {/* Section: About the Product (Storefront Accordions: Description, Instructions, Delivery Info) */}
          <div style={{ marginBottom: 28, background: "#f8fafc", padding: 22, borderRadius: 14, border: "1.5px solid #e2e8f0" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
              <h3 style={{ fontSize: "1.05rem", fontWeight: 700, color: "#1e293b", margin: 0, display: "flex", alignItems: "center", gap: 8 }}>
                <FileText size={18} color="#db2777" />
                <span>About the Product</span>
              </h3>
              <span style={{ fontSize: "0.72rem", background: "#fdf2f8", color: "#db2777", padding: "3px 8px", borderRadius: 6, fontWeight: 700, letterSpacing: "0.04em", textTransform: "uppercase" }}>
                Storefront Accordions
              </span>
            </div>
            <p style={{ fontSize: "0.8rem", color: "#64748b", margin: "0 0 18px", lineHeight: 1.45 }}>
              Manage all content displayed under the expandable &ldquo;About the product&rdquo; accordions on the storefront product details page.
            </p>

            {/* Subsection A: Description & Specifications */}
            <div style={{ background: "#ffffff", padding: "16px 18px", borderRadius: 12, border: "1px solid #e2e8f0", marginBottom: 18 }}>
              <h4 style={{ fontSize: "0.92rem", fontWeight: 700, color: "#0f172a", margin: "0 0 4px", display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ color: "#db2777" }}>A.</span>
                <span>Description &amp; Specifications</span>
              </h4>
              <div style={{ fontSize: "0.76rem", color: "#64748b", marginBottom: 12 }}>
                Provide the main narrative product description, along with multiple bullet-point product specifications, materials, and ingredients.
              </div>

              {/* Main Description */}
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#334155", marginBottom: 4 }}>
                  Main Product Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Comprehensive product narrative, materials, ingredients, flowers used, and design inspiration..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    borderRadius: 10,
                    border: "1.5px solid #cbd5e1",
                    fontSize: "0.9rem",
                    boxSizing: "border-box",
                    fontFamily: "inherit",
                    lineHeight: 1.5,
                    backgroundColor: "#ffffff",
                  }}
                />
              </div>

              {/* Specifications / Product Details Points */}
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <label style={{ fontSize: "0.8rem", fontWeight: 600, color: "#334155" }}>
                    Product Details / Specifications (Bullet Points)
                  </label>
                  <span style={{ fontSize: "0.74rem", color: "#db2777", fontWeight: 600 }}>
                    {specifications.length} {specifications.length === 1 ? "item" : "items"}
                  </span>
                </div>

                {specifications.length > 0 ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: 7, marginBottom: 10 }}>
                    {specifications.map((item, idx) => (
                      <div key={idx} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ fontSize: "0.75rem", color: "#94a3b8", fontWeight: 700, width: 22, textAlign: "right" }}>
                          {idx + 1}.
                        </span>
                        <input
                          type="text"
                          value={item}
                          onChange={(e) => handleUpdateSpec(idx, e.target.value)}
                          placeholder="Specification detail..."
                          style={{
                            flex: 1,
                            padding: "8px 12px",
                            borderRadius: 8,
                            border: "1.5px solid #e2e8f0",
                            fontSize: "0.88rem",
                            backgroundColor: "#ffffff",
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveSpec(idx)}
                          style={{
                            padding: "8px 10px",
                            borderRadius: 8,
                            border: "1px solid #fee2e2",
                            background: "#fff1f2",
                            color: "#e11d48",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                          title="Delete specification item"
                          aria-label={`Delete specification ${idx + 1}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ padding: "10px 14px", background: "#f8fafc", borderRadius: 8, border: "1px dashed #cbd5e1", fontSize: "0.78rem", color: "#94a3b8", marginBottom: 10 }}>
                    No bullet specifications added yet. Add items below.
                  </div>
                )}

                {/* Add new spec item row */}
                <div style={{ display: "flex", gap: 8 }}>
                  <input
                    type="text"
                    value={newSpecInput}
                    onChange={(e) => setNewSpecInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddSpec();
                      }
                    }}
                    placeholder="Add specification item (e.g. 12 Fresh Dutch Roses, Eco-friendly wrap)..."
                    style={{
                      flex: 1,
                      padding: "8px 12px",
                      borderRadius: 8,
                      border: "1.5px dashed #cbd5e1",
                      fontSize: "0.88rem",
                      backgroundColor: "#f8fafc",
                    }}
                  />
                  <button
                    type="button"
                    onClick={handleAddSpec}
                    disabled={!newSpecInput.trim()}
                    style={{
                      padding: "8px 14px",
                      borderRadius: 8,
                      background: newSpecInput.trim() ? "#db2777" : "#f1f5f9",
                      color: newSpecInput.trim() ? "#ffffff" : "#94a3b8",
                      border: "none",
                      fontWeight: 600,
                      fontSize: "0.82rem",
                      cursor: newSpecInput.trim() ? "pointer" : "default",
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      whiteSpace: "nowrap",
                    }}
                  >
                    <Plus size={14} />
                    <span>Add Item</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Subsection B: Instructions & Care */}
            <div style={{ background: "#ffffff", padding: "16px 18px", borderRadius: 12, border: "1px solid #e2e8f0", marginBottom: 18 }}>
              <h4 style={{ fontSize: "0.92rem", fontWeight: 700, color: "#0f172a", margin: "0 0 4px", display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ color: "#db2777" }}>B.</span>
                <span>Instructions</span>
              </h4>
              <div style={{ fontSize: "0.76rem", color: "#64748b", marginBottom: 12 }}>
                Product care instructions, handling tips, and maintenance guidelines displayed in the Instructions accordion.
              </div>

              {/* Instructions Points List */}
              <div style={{ marginBottom: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <label style={{ fontSize: "0.8rem", fontWeight: 600, color: "#334155" }}>
                    Care &amp; Handling Instructions (Bullet Points)
                  </label>
                  <span style={{ fontSize: "0.74rem", color: "#db2777", fontWeight: 600 }}>
                    {instructionPoints.length} {instructionPoints.length === 1 ? "point" : "points"}
                  </span>
                </div>

                {instructionPoints.length > 0 ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: 7, marginBottom: 10 }}>
                    {instructionPoints.map((item, idx) => (
                      <div key={idx} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ fontSize: "0.75rem", color: "#94a3b8", fontWeight: 700, width: 22, textAlign: "right" }}>
                          {idx + 1}.
                        </span>
                        <input
                          type="text"
                          value={item}
                          onChange={(e) => handleUpdateInstruction(idx, e.target.value)}
                          placeholder="Care instruction step..."
                          style={{
                            flex: 1,
                            padding: "8px 12px",
                            borderRadius: 8,
                            border: "1.5px solid #e2e8f0",
                            fontSize: "0.88rem",
                            backgroundColor: "#ffffff",
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveInstruction(idx)}
                          style={{
                            padding: "8px 10px",
                            borderRadius: 8,
                            border: "1px solid #fee2e2",
                            background: "#fff1f2",
                            color: "#e11d48",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                          title="Delete instruction point"
                          aria-label={`Delete instruction ${idx + 1}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ padding: "10px 14px", background: "#f8fafc", borderRadius: 8, border: "1px dashed #cbd5e1", fontSize: "0.78rem", color: "#94a3b8", marginBottom: 10 }}>
                    No care instructions added yet. Add points below.
                  </div>
                )}

                {/* Add new instruction row */}
                <div style={{ display: "flex", gap: 8 }}>
                  <input
                    type="text"
                    value={newInstructionInput}
                    onChange={(e) => setNewInstructionInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddInstruction();
                      }
                    }}
                    placeholder="Add instruction (e.g. Cut stems 1-2 inches at a 45-degree angle)..."
                    style={{
                      flex: 1,
                      padding: "8px 12px",
                      borderRadius: 8,
                      border: "1.5px dashed #cbd5e1",
                      fontSize: "0.88rem",
                      backgroundColor: "#f8fafc",
                    }}
                  />
                  <button
                    type="button"
                    onClick={handleAddInstruction}
                    disabled={!newInstructionInput.trim()}
                    style={{
                      padding: "8px 14px",
                      borderRadius: 8,
                      background: newInstructionInput.trim() ? "#db2777" : "#f1f5f9",
                      color: newInstructionInput.trim() ? "#ffffff" : "#94a3b8",
                      border: "none",
                      fontWeight: 600,
                      fontSize: "0.82rem",
                      cursor: newInstructionInput.trim() ? "pointer" : "default",
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      whiteSpace: "nowrap",
                    }}
                  >
                    <Plus size={14} />
                    <span>Add Point</span>
                  </button>
                </div>
              </div>

              {/* Optional Care & Quality Subsection */}
              <div style={{ borderTop: "1px solid #f1f5f9", paddingTop: 14 }}>
                <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#334155", marginBottom: 4 }}>
                  Care &amp; Quality Subsection (Optional)
                </label>
                <div style={{ fontSize: "0.75rem", color: "#64748b", marginBottom: 6 }}>
                  Highlighted assurance note rendered at the bottom of the Instructions accordion.
                </div>
                <input
                  type="text"
                  value={careQuality}
                  onChange={(e) => setCareQuality(e.target.value)}
                  placeholder="e.g. Handcrafted with utmost care and fresh blooms by Occasions, Calicut."
                  style={{
                    width: "100%",
                    padding: "9px 12px",
                    borderRadius: 8,
                    border: "1.5px solid #cbd5e1",
                    fontSize: "0.88rem",
                    boxSizing: "border-box",
                    backgroundColor: "#ffffff",
                  }}
                />
              </div>
            </div>

            {/* Subsection C: Delivery Info */}
            <div style={{ background: "#ffffff", padding: "16px 18px", borderRadius: 12, border: "1px solid #e2e8f0" }}>
              <h4 style={{ fontSize: "0.92rem", fontWeight: 700, color: "#0f172a", margin: "0 0 4px", display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ color: "#db2777" }}>C.</span>
                <span>Delivery Info</span>
              </h4>
              <div style={{ fontSize: "0.76rem", color: "#64748b", marginBottom: 12 }}>
                Delivery-related information points, timing details, and important notes displayed in the Delivery Info accordion.
              </div>

              {/* Delivery Points List */}
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <label style={{ fontSize: "0.8rem", fontWeight: 600, color: "#334155" }}>
                    Delivery Information Points (Bullet Points)
                  </label>
                  <span style={{ fontSize: "0.74rem", color: "#db2777", fontWeight: 600 }}>
                    {deliveryPoints.length} {deliveryPoints.length === 1 ? "point" : "points"}
                  </span>
                </div>

                {deliveryPoints.length > 0 ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: 7, marginBottom: 10 }}>
                    {deliveryPoints.map((item, idx) => (
                      <div key={idx} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ fontSize: "0.75rem", color: "#94a3b8", fontWeight: 700, width: 22, textAlign: "right" }}>
                          {idx + 1}.
                        </span>
                        <input
                          type="text"
                          value={item}
                          onChange={(e) => handleUpdateDeliveryPoint(idx, e.target.value)}
                          placeholder="Delivery information point..."
                          style={{
                            flex: 1,
                            padding: "8px 12px",
                            borderRadius: 8,
                            border: "1.5px solid #e2e8f0",
                            fontSize: "0.88rem",
                            backgroundColor: "#ffffff",
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveDeliveryPoint(idx)}
                          style={{
                            padding: "8px 10px",
                            borderRadius: 8,
                            border: "1px solid #fee2e2",
                            background: "#fff1f2",
                            color: "#e11d48",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                          title="Delete delivery point"
                          aria-label={`Delete delivery point ${idx + 1}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ padding: "10px 14px", background: "#f8fafc", borderRadius: 8, border: "1px dashed #cbd5e1", fontSize: "0.78rem", color: "#94a3b8", marginBottom: 10 }}>
                    No delivery points added yet. Add points below.
                  </div>
                )}

                {/* Add new delivery point row */}
                <div style={{ display: "flex", gap: 8 }}>
                  <input
                    type="text"
                    value={newDeliveryInput}
                    onChange={(e) => setNewDeliveryInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddDeliveryPoint();
                      }
                    }}
                    placeholder="Add delivery info point (e.g. Same-day Calicut express delivery available until 9 PM)..."
                    style={{
                      flex: 1,
                      padding: "8px 12px",
                      borderRadius: 8,
                      border: "1.5px dashed #cbd5e1",
                      fontSize: "0.88rem",
                      backgroundColor: "#f8fafc",
                    }}
                  />
                  <button
                    type="button"
                    onClick={handleAddDeliveryPoint}
                    disabled={!newDeliveryInput.trim()}
                    style={{
                      padding: "8px 14px",
                      borderRadius: 8,
                      background: newDeliveryInput.trim() ? "#db2777" : "#f1f5f9",
                      color: newDeliveryInput.trim() ? "#ffffff" : "#94a3b8",
                      border: "none",
                      fontWeight: 600,
                      fontSize: "0.82rem",
                      cursor: newDeliveryInput.trim() ? "pointer" : "default",
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      whiteSpace: "nowrap",
                    }}
                  >
                    <Plus size={14} />
                    <span>Add Point</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Category & Classification */}
          <div style={{ marginBottom: 28, background: "#f8fafc", padding: 18, borderRadius: 14, border: "1px solid #e2e8f0" }}>
            <h3 style={{ fontSize: "1rem", fontWeight: 700, color: "#1e293b", margin: "0 0 14px", display: "flex", alignItems: "center", gap: 8 }}>
              <Layers size={16} color="#db2777" />
              <span>Category &amp; Department</span>
            </h3>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div>
                <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#475569", marginBottom: 6 }}>
                  Category *
                </label>
                {!showNewCatInput ? (
                  <select
                    value={categoryId}
                    onChange={(e) => {
                      if (e.target.value === "CREATE_NEW") {
                        setShowNewCatInput(true);
                      } else {
                        const val = e.target.value;
                        setCategoryId(val);
                        // Auto-select matching product architecture
                        const lower = val.toLowerCase();
                        if (lower.includes("addon") || lower.includes("add-on")) {
                          setType("general");
                          setFlowerTypeId("");
                        } else if (lower.includes("cake")) {
                          setType("cake");
                          setFlowerTypeId("");
                        } else if (lower.includes("basket")) {
                          setType("basket");
                        } else if (lower.includes("wreath")) {
                          setType("wreath");
                          setFlowerTypeId("");
                        } else if (lower.includes("decor")) {
                          setType("decor");
                          setFlowerTypeId("");
                        } else if (lower.includes("bouquet") || lower.includes("flower")) {
                          setType("flower");
                        }
                      }
                    }}
                    style={{
                      width: "100%",
                      padding: "10px 14px",
                      borderRadius: 10,
                      border: "1.5px solid #cbd5e1",
                      fontSize: "0.92rem",
                      background: "#fff",
                    }}
                  >
                    {localCategories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                    <option value="CREATE_NEW">+ Create New Category...</option>
                  </select>
                ) : (
                  <div style={{ display: "flex", gap: 8 }}>
                    <input
                      type="text"
                      placeholder="e.g. Car Decor, Stage Decor"
                      value={newCatName}
                      onChange={(e) => {
                        setNewCatName(e.target.value);
                        setCategoryActionError(null);
                      }}
                      style={{
                        flex: 1,
                        padding: "10px 12px",
                        borderRadius: 10,
                        border: "1.5px solid #db2777",
                        fontSize: "0.9rem",
                      }}
                    />
                    <button
                      type="button"
                      disabled={creatingCat}
                      onClick={handleCreatePrimaryCategory}
                      style={{
                        padding: "6px 12px",
                        borderRadius: 8,
                        border: "none",
                        background: "#db2777",
                        color: "#fff",
                        fontSize: "0.78rem",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      {creatingCat ? "Saving..." : "Save"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowNewCatInput(false);
                        setNewCatName("");
                        setCategoryActionError(null);
                      }}
                      style={{
                        padding: "6px 12px",
                        borderRadius: 8,
                        border: "1px solid #cbd5e1",
                        background: "#fff",
                        fontSize: "0.78rem",
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>

              {isAddonCategory ? (
                <div>
                  <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "#9d174d", marginBottom: 6 }}>
                    Add-on Category (Popup Filter Tab) *
                  </label>
                  <select
                    value={addonCategory}
                    onChange={(e) => {
                      const selected = e.target.value;
                      setAddonCategory(selected);
                      if (selected === "Flower Bouquets") setType("flower");
                      else if (selected === "Flower Baskets") setType("basket");
                      else if (selected === "Cakes") setType("cake");
                      else setType("general");
                    }}
                    style={{
                      width: "100%",
                      padding: "10px 14px",
                      borderRadius: 10,
                      border: "2px solid #f472b6",
                      fontSize: "0.92rem",
                      fontWeight: 600,
                      color: "#831843",
                      background: "#fff1f2",
                      outline: "none",
                    }}
                  >
                    <option value="Chocolates">Chocolates</option>
                    <option value="Cakes">Cakes</option>
                    <option value="Flower Bouquets">Flower Bouquets</option>
                    <option value="Flower Baskets">Flower Baskets</option>
                    <option value="Soft Toys">Soft Toys</option>
                  </select>
                  <p style={{ margin: "4px 0 0", fontSize: "0.75rem", color: "#64748b" }}>
                    Determines which filter tab this add-on appears under in the customer popup.
                  </p>
                </div>
              ) : (
                <div>
                  <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#475569", marginBottom: 6 }}>
                    Product Type Architecture
                  </label>
                  <select
                    value={type}
                    onChange={(e) => {
                      const nextType = e.target.value as any;
                      setType(nextType);
                      if (nextType === "cake" || nextType === "wreath" || nextType === "decor" || nextType === "general") {
                        setFlowerTypeId("");
                      }
                    }}
                    style={{
                      width: "100%",
                      padding: "10px 14px",
                      borderRadius: 10,
                      border: "1.5px solid #cbd5e1",
                      fontSize: "0.92rem",
                      background: "#fff",
                    }}
                  >
                    <option value="flower">Flower Bouquet / Stems</option>
                    <option value="cake">Gourmet Cake</option>
                    <option value="basket">Flower Basket</option>
                    <option value="wreath">Floral Wreath</option>
                    <option value="decor">Table / Event Decor</option>
                    <option value="general">General Gift (Add-ons, Chocolates, Bears, Cards)</option>
                  </select>
                </div>
              )}

              {/* Flower Type Association - Only for Flower Bouquets and Flower Baskets */}
              {isFlowerProduct && (
                <div>
                  <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#475569", marginBottom: 6 }}>
                    Flower Type (Shop By Flowers)
                  </label>
                  <select
                    value={flowerTypeId}
                    onChange={(e) => setFlowerTypeId(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "10px 14px",
                      borderRadius: 10,
                      border: "1.5px solid #cbd5e1",
                      fontSize: "0.92rem",
                      background: "#fff",
                    }}
                  >
                    <option value="">-- None / Mixed --</option>
                    {flowerTypes.map((ft: any) => (
                      <option key={ft.id} value={ft.id}>
                        {ft.name}
                      </option>
                    ))}
                  </select>
                  <p style={{ margin: "4px 0 0", fontSize: "0.75rem", color: "#64748b" }}>
                    Links bouquet or basket to the Shop By Flowers collection.
                  </p>
                </div>
              )}
            </div>

            {categoryActionError && (
              <div style={{ marginTop: 12, padding: "8px 12px", borderRadius: 8, background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", fontSize: "0.8rem", fontWeight: 600 }}>
                {categoryActionError}
              </div>
            )}

            {/* Filter Categories / Sub-Categories (e.g. Birthday, Anniversary, Chocolate Cakes, Celebration Cake) */}
            <div style={{ marginTop: 16, paddingTop: 14, borderTop: "1px solid #e2e8f0" }}>
              <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#475569", marginBottom: 8 }}>
                Filter Categories / Sub-Categories (Select multiple or add new)
              </label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 10 }}>
                {loadingFilterTabs ? (
                  <span style={{ fontSize: "0.8rem", color: "#64748b" }}>Loading categories...</span>
                ) : availableFilterTabs.length === 0 ? (
                  <span style={{ fontSize: "0.8rem", color: "#64748b" }}>No filter categories for this category yet.</span>
                ) : (
                  availableFilterTabs.map((tab) => {
                    const isAllTab = tab.tab_id.toLowerCase() === "all";
                    const checked = filterCategories.some(
                      (fc) =>
                        fc.toLowerCase() === tab.tab_id.toLowerCase() ||
                        fc.toLowerCase() === tab.label.toLowerCase()
                    );
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          setFilterCategories((prev) => {
                            if (isAllTab) {
                              return checked ? [] : ["all"];
                            }
                            const withoutAll = prev.filter(
                              (fc) => fc.toLowerCase() !== "all" && fc.toLowerCase() !== "all items"
                            );
                            return checked
                              ? withoutAll.filter(
                                  (fc) =>
                                    fc.toLowerCase() !== tab.tab_id.toLowerCase() &&
                                    fc.toLowerCase() !== tab.label.toLowerCase()
                                )
                              : [...withoutAll, tab.tab_id];
                          });
                        }}
                        style={{
                          padding: "6px 12px",
                          borderRadius: 999,
                          border: checked ? "1.5px solid #db2777" : "1.5px solid #cbd5e1",
                          background: checked ? "#db2777" : "#ffffff",
                          color: checked ? "#ffffff" : "#334155",
                          fontSize: "0.8rem",
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        {checked ? "✓ " : ""}
                        {isAllTab ? "All Items Only" : tab.label}
                      </button>
                    );
                  })
                )}
              </div>

              <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                <input
                  type="text"
                  placeholder="Create new sub-category (e.g. Celebration Cake, Red Velvet)"
                  value={newFilterCatName}
                  onChange={(e) => {
                    setNewFilterCatName(e.target.value);
                    setCategoryActionError(null);
                  }}
                  style={{
                    flex: "1 1 240px",
                    padding: "8px 12px",
                    borderRadius: 8,
                    border: "1px solid #cbd5e1",
                    background: "#ffffff",
                    fontSize: "0.85rem",
                  }}
                />
                <button
                  type="button"
                  disabled={creatingFilterCat}
                  onClick={handleCreateFilterCategory}
                  style={{
                    padding: "8px 14px",
                    borderRadius: 8,
                    border: "none",
                    background: "#db2777",
                    color: "#ffffff",
                    fontSize: "0.8rem",
                    fontWeight: 700,
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4,
                  }}
                >
                  <Plus size={14} />
                  <span>{creatingFilterCat ? "Adding..." : "Add Filter Category"}</span>
                </button>
              </div>
            </div>

            {/* Additional Storefront Categories (Multi-Category Assignment) */}
            {localCategories.filter((c) => c.id !== categoryId).length > 0 && (
              <div style={{ marginTop: 14, paddingTop: 14, borderTop: "1px solid #e2e8f0" }}>
                <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#475569", marginBottom: 8 }}>
                  Additional Categories (Optional — show this product in multiple categories)
                </label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {localCategories
                    .filter((c) => c.id !== categoryId)
                    .map((c) => {
                      const selected = additionalCategoryIds.includes(c.id);
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => {
                            setAdditionalCategoryIds((prev) =>
                              selected ? prev.filter((id) => id !== c.id) : [...prev, c.id]
                            );
                          }}
                          style={{
                            padding: "5px 12px",
                            borderRadius: 999,
                            border: selected ? "1.5px solid #db2777" : "1.5px solid #cbd5e1",
                            background: selected ? "#fdf2f8" : "#ffffff",
                            color: selected ? "#be185d" : "#475569",
                            fontSize: "0.78rem",
                            fontWeight: 600,
                            cursor: "pointer",
                          }}
                        >
                          {selected ? "✓ " : "+ "}{c.name}
                        </button>
                      );
                    })}
                </div>
              </div>
            )}
          </div>

          {/* Section 3: Pricing & Inventory */}
          <div style={{ marginBottom: 28 }}>
            <h3 style={{ fontSize: "1rem", fontWeight: 700, color: "#1e293b", margin: "0 0 14px", display: "flex", alignItems: "center", gap: 8 }}>
              <DollarSign size={16} color="#db2777" />
              <span>Pricing &amp; Inventory</span>
            </h3>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16 }}>
              <div>
                <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#475569", marginBottom: 6 }}>
                  Selling Price (₹) *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  step="1"
                  placeholder="1450"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    borderRadius: 10,
                    border: "1.5px solid #e2e8f0",
                    fontSize: "0.95rem",
                    fontWeight: 700,
                    boxSizing: "border-box",
                  }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#475569", marginBottom: 6 }}>
                  Regular / Strike Price (₹)
                  {discountPercent && (
                    <span style={{ marginLeft: 8, color: "#059669", fontWeight: 700 }}>
                      ({discountPercent}% OFF)
                    </span>
                  )}
                </label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  placeholder="1650"
                  value={originalPrice}
                  onChange={(e) => setOriginalPrice(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    borderRadius: 10,
                    border: "1.5px solid #e2e8f0",
                    fontSize: "0.95rem",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#475569", marginBottom: 6 }}>
                  Stock Quantity
                </label>
                <input
                  type="number"
                  min="0"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    borderRadius: 10,
                    border: "1.5px solid #e2e8f0",
                    fontSize: "0.95rem",
                    fontWeight: 600,
                    boxSizing: "border-box",
                  }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#475569", marginBottom: 6 }}>
                  Low Stock Alert
                </label>
                <input
                  type="number"
                  min="1"
                  value={lowStockThreshold}
                  onChange={(e) => setLowStockThreshold(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    borderRadius: 10,
                    border: "1.5px solid #e2e8f0",
                    fontSize: "0.95rem",
                    boxSizing: "border-box",
                  }}
                />
              </div>
            </div>
          </div>

          {/* Section 4: Media Gallery & Side Thumbnail */}
          <div style={{ marginBottom: 28, background: "#fdf2f8", padding: 18, borderRadius: 14, border: "1px solid #fce7f3" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8, flexWrap: "wrap", gap: 8 }}>
              <h3 style={{ fontSize: "1rem", fontWeight: 700, color: "#831843", margin: 0, display: "flex", alignItems: "center", gap: 8 }}>
                <ImageIcon size={18} color="#db2777" />
                <span>Product Images (1 Main Display + Side Views)</span>
              </h3>
              <span style={{ fontSize: "0.74rem", background: "#fce7f3", color: "#9d174d", padding: "3px 10px", borderRadius: 20, fontWeight: 700 }}>
                1st Image = Storefront &amp; Catalog Card
              </span>
            </div>

            <div style={{
              display: "flex",
              alignItems: "flex-start",
              gap: 10,
              padding: "10px 14px",
              marginBottom: 14,
              background: "#fff",
              borderRadius: 10,
              border: "1px solid #fbcfe8",
              fontSize: "0.82rem",
              color: "#475569",
              lineHeight: 1.5,
            }}>
              <span style={{ fontSize: "1rem", lineHeight: 1 }}>🖼️</span>
              <div>
                <strong style={{ color: "#9d174d" }}>Display &amp; Side View Architecture:</strong> The <strong>1st image (MAIN)</strong> is the primary storefront photo shown on catalog cards, admin tables, and order summaries. The remaining 4 images represent the <strong>4 side-angle views</strong> (front, side-angles, back) displayed in the product gallery slider.
              </div>
            </div>

            {/* Hidden File Input reliably triggered via ref */}
            <input
              ref={fileInputRef}
              id="product-computer-file-input"
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml,image/gif,image/avif"
              multiple={!isAddonCategory}
              disabled={uploading}
              onChange={handleFileUpload}
              style={{ display: "none" }}
            />

            {/* Upload Toolbar */}
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center", marginBottom: 14 }}>
              {/* Direct Server Image Upload Button */}
              <button
                type="button"
                id="btn-upload-from-computer"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "10px 18px",
                  borderRadius: 10,
                  background: uploading ? "#f472b6" : "#be185d",
                  color: "#fff",
                  fontSize: "0.88rem",
                  fontWeight: 600,
                  border: "none",
                  cursor: uploading ? "not-allowed" : "pointer",
                  boxShadow: "0 2px 8px rgba(190, 24, 93, 0.25)",
                  userSelect: "none",
                  transition: "background 0.2s ease",
                }}
              >
                {uploading ? (
                  <RefreshCw size={16} className="animate-spin" />
                ) : (
                  <Upload size={16} />
                )}
                <span>{uploading ? uploadProgress || "Uploading to Cloudinary..." : "Upload from Computer"}</span>
              </button>

              <button
                type="button"
                onClick={() => setIsMediaPickerOpen(true)}
                disabled={uploading}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "10px 18px",
                  borderRadius: 10,
                  background: "#ffffff",
                  color: "#334155",
                  border: "1.5px solid #cbd5e1",
                  fontSize: "0.88rem",
                  fontWeight: 600,
                  cursor: uploading ? "not-allowed" : "pointer",
                  userSelect: "none",
                }}
              >
                <ImageIcon size={16} color="#be185d" />
                <span>Browse Existing Category Images</span>
              </button>
            </div>

            {/* In-place Upload Error Banner */}
            {uploadError && (
              <div
                style={{
                  marginBottom: 14,
                  padding: "10px 14px",
                  borderRadius: 8,
                  background: "#fef2f2",
                  border: "1px solid #fecaca",
                  color: "#991b1b",
                  fontSize: "0.85rem",
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <AlertCircle size={16} style={{ flexShrink: 0 }} />
                <span style={{ flex: 1 }}>{uploadError}</span>
                <button
                  type="button"
                  onClick={() => setUploadError(null)}
                  style={{
                    background: "transparent",
                    border: "none",
                    color: "#991b1b",
                    cursor: "pointer",
                    fontWeight: 700,
                    padding: 4,
                  }}
                >
                  ✕
                </button>
              </div>
            )}

            {/* In-place Uploading Status */}
            {uploading && (
              <div
                style={{
                  marginBottom: 14,
                  padding: "10px 14px",
                  borderRadius: 8,
                  background: "#fdf2f8",
                  border: "1px solid #fbcfe8",
                  color: "#be185d",
                  fontSize: "0.85rem",
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <RefreshCw size={16} className="animate-spin" style={{ flexShrink: 0 }} />
                <span style={{ fontWeight: 600 }}>{uploadProgress || "Uploading photography to Cloudinary..."}</span>
              </div>
            )}

            {/* Gallery Thumbnails List & Dropzone */}
            {images.length === 0 ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsDragging(true);
                }}
                onDragLeave={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsDragging(false);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsDragging(false);
                  if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                    processFiles(e.dataTransfer.files);
                  }
                }}
                onClick={() => fileInputRef.current?.click()}
                style={{
                  padding: "30px 20px",
                  background: isDragging ? "#fdf2f8" : "#fff",
                  borderRadius: 12,
                  border: isDragging ? "2px dashed #be185d" : "1.5px dashed #fbcfe8",
                  textAlign: "center",
                  color: "#9d174d",
                  fontSize: "0.85rem",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 10,
                  cursor: "pointer",
                  userSelect: "none",
                  transition: "all 0.2s ease",
                }}
              >
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: "50%",
                    background: "#fdf2f8",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#db2777",
                  }}
                >
                  {uploading ? (
                    <RefreshCw size={22} className="animate-spin" />
                  ) : (
                    <Upload size={22} color="#db2777" />
                  )}
                </div>
                <div>
                  <div style={{ fontWeight: 700, color: "#1e293b", fontSize: "0.92rem", marginBottom: 3 }}>
                    {isDragging ? "Drop your image files here" : "No images selected yet"}
                  </div>
                  <span style={{ color: "#64748b", fontSize: "0.82rem" }}>
                    Click anywhere here or <strong>Upload from Computer</strong> above to choose photography (JPG, PNG, WEBP).
                  </span>
                </div>
              </div>
            ) : (
              <div style={{ display: "flex", gap: 12, overflowX: "auto", paddingBottom: 8, alignItems: "center" }}>
                {images.map((img, idx) => (
                  <div
                    key={idx}
                    style={{
                      position: "relative",
                      width: 100,
                      height: 100,
                      borderRadius: 10,
                      overflow: "hidden",
                      border: idx === 0 ? "2.5px solid #db2777" : "1.5px solid #cbd5e1",
                      flexShrink: 0,
                      background: "#fff",
                    }}
                  >
                    <img
                      src={img}
                      alt={`Preview ${idx}`}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647361/occasions/categories/categories-flower-bouquet.jpg";
                      }}
                    />
                    {idx === 0 ? (
                      <span
                        style={{
                          position: "absolute",
                          bottom: 0,
                          left: 0,
                          right: 0,
                          background: "linear-gradient(90deg, #db2777, #be185d)",
                          color: "#fff",
                          fontSize: "0.62rem",
                          textAlign: "center",
                          fontWeight: 800,
                          padding: "3px 0",
                          letterSpacing: "0.5px",
                        }}
                      >
                        ★ MAIN DISPLAY
                      </span>
                    ) : (
                      <span
                        style={{
                          position: "absolute",
                          top: 4,
                          left: 4,
                          background: "rgba(15, 23, 42, 0.75)",
                          color: "#fff",
                          fontSize: "0.62rem",
                          fontWeight: 700,
                          padding: "2px 6px",
                          borderRadius: 4,
                          letterSpacing: "0.3px",
                        }}
                      >
                        Side {idx}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(idx)}
                      title="Remove Image"
                      style={{
                        position: "absolute",
                        top: 4,
                        right: 4,
                        background: "rgba(0,0,0,0.6)",
                        border: "none",
                        borderRadius: "50%",
                        width: 22,
                        height: 22,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#fff",
                        cursor: "pointer",
                      }}
                    >
                      <Trash2 size={12} />
                    </button>
                    {idx > 0 && (
                      <button
                        type="button"
                        onClick={() => handleSetMainImage(idx)}
                        title="Set as Main"
                        style={{
                          position: "absolute",
                          bottom: 4,
                          left: 4,
                          background: "rgba(255,255,255,0.85)",
                          border: "none",
                          borderRadius: 4,
                          padding: "2px 5px",
                          fontSize: "0.65rem",
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        Make Main
                      </button>
                    )}
                  </div>
                ))}

                {/* Additional + Add More photo button */}
                {!isAddonCategory && (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    title="Upload more photos"
                    style={{
                      width: 100,
                      height: 100,
                      borderRadius: 10,
                      border: "1.5px dashed #cbd5e1",
                      background: "#f8fafc",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 4,
                      color: "#64748b",
                      fontSize: "0.75rem",
                      fontWeight: 600,
                      cursor: uploading ? "not-allowed" : "pointer",
                      flexShrink: 0,
                    }}
                  >
                    {uploading ? <RefreshCw size={18} className="animate-spin" /> : <Plus size={18} />}
                    <span>{uploading ? "Uploading..." : "Add More"}</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Section 5: Category-Specific Custom Options & Attributes */}
          {(() => {
            const selectedCatObj = localCategories.find((c) => c.id === categoryId);
            const activeCustomCat =
              resolveProductCategoryKey({
                id: product?.id,
                slug: product?.slug,
                name,
                categoryId,
                categorySlug: selectedCatObj?.slug,
                categoryLabel: selectedCatObj?.name,
              }) ||
              (type === "cake"
                ? "cakes"
                : type === "basket"
                ? "flower-basket"
                : type === "decor"
                ? "table-decor"
                : type === "flower"
                ? "flower-bouquet"
                : null);

            if (activeCustomCat === "cakes") {
              const initWeightsFromCategory = () => {
                const base = Number(price) || 1000;
                const catWeights = categoryCustomConfig?.cakes?.weights || [
                  { id: "500g", label: "500 gm", price: null, priceMultiplier: 0.55, active: true },
                  { id: "1kg", label: "1 kg", price: null, priceMultiplier: 1.0, active: true, isDefault: true },
                  { id: "1-5kg", label: "1.5 kg", price: null, priceMultiplier: 1.45, active: true },
                  { id: "2kg", label: "2 kg", price: null, priceMultiplier: 1.9, active: true },
                  { id: "2-5kg", label: "2.5 kg", price: null, priceMultiplier: 2.35, active: true },
                ];
                setCakeWeights(
                  catWeights.map((w, i) => ({
                    ...w,
                    price:
                      w.price != null && Number(w.price) > 0
                        ? Math.round(Number(w.price))
                        : Math.round(base * (Number(w.priceMultiplier) || 1)),
                    displayOrder: i + 1,
                  }))
                );
              };

              return (
                <div style={{ marginBottom: 28, background: "#fff7ed", padding: 18, borderRadius: 14, border: "1px solid #fed7aa" }}>
                  <h3 style={{ fontSize: "1rem", fontWeight: 700, color: "#9a3412", margin: "0 0 12px" }}>
                    🎂 Cake Attributes &amp; Dynamic Weight Options
                  </h3>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 14, marginBottom: 16 }}>
                    <div>
                      <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#475569", marginBottom: 6 }}>
                        Default Weight
                      </label>
                      <select
                        value={cakeWeight}
                        onChange={(e) => setCakeWeight(e.target.value)}
                        style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: "1px solid #cbd5e1", background: "#fff" }}
                      >
                        <option value="500g">500 gm</option>
                        <option value="1kg">1 kg</option>
                        <option value="1.5kg">1.5 kg</option>
                        <option value="2kg">2 kg</option>
                        <option value="2.5kg">2.5 kg</option>
                      </select>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, paddingTop: 24 }}>
                      <input
                        type="checkbox"
                        id="egglessCheck"
                        checked={egglessAvailable}
                        onChange={(e) => setEgglessAvailable(e.target.checked)}
                        style={{ width: 18, height: 18, cursor: "pointer" }}
                      />
                      <label htmlFor="egglessCheck" style={{ fontSize: "0.88rem", fontWeight: 600, color: "#334155", cursor: "pointer" }}>
                        Eggless Customization Available
                      </label>
                    </div>
                  </div>

                  {/* Dynamic Per-Weight Pricing */}
                  <div style={{ background: "#fff", border: "1px solid #fed7aa", borderRadius: 10, padding: 14 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 10 }}>
                      <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.86rem", fontWeight: 700, color: "#9a3412", cursor: "pointer" }}>
                        <input
                          type="checkbox"
                          checked={useCustomCakeWeights}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setUseCustomCakeWeights(checked);
                            if (checked && cakeWeights.length === 0) {
                              initWeightsFromCategory();
                            }
                          }}
                        />
                        <span>Customize Weight Options &amp; Individual Prices for This Cake</span>
                      </label>
                      {useCustomCakeWeights && (
                        <button
                          type="button"
                          onClick={initWeightsFromCategory}
                          style={{ padding: "4px 10px", borderRadius: 6, border: "1px solid #fdba74", background: "#fff7ed", color: "#9a3412", fontSize: "0.75rem", fontWeight: 700, cursor: "pointer" }}
                        >
                          Reset from Base Price
                        </button>
                      )}
                    </div>

                    {!useCustomCakeWeights ? (
                      <div style={{ fontSize: "0.8rem", color: "#64748b" }}>
                        Using global Cake weights from Custom Options Setup ({(categoryCustomConfig?.cakes?.weights || []).filter((w) => w.active).map((w) => w.label).join(", ") || "500 gm, 1 kg, 1.5 kg, 2 kg, 2.5 kg"}). Check the box above to set exact ₹ prices or add/disable weights for this cake.
                      </div>
                    ) : (
                      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                        <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr auto", gap: 8, alignItems: "end" }}>
                          <div>
                            <label style={{ display: "block", fontSize: "0.74rem", fontWeight: 600, color: "#475569", marginBottom: 3 }}>
                              New Weight (e.g. 3 kg)
                            </label>
                            <input
                              type="text"
                              placeholder="e.g. 3 kg"
                              value={newCakeWeightLabel}
                              onChange={(e) => setNewCakeWeightLabel(e.target.value)}
                              style={{ width: "100%", padding: "6px 10px", borderRadius: 6, border: "1px solid #cbd5e1", fontSize: "0.84rem" }}
                            />
                          </div>
                          <div>
                            <label style={{ display: "block", fontSize: "0.74rem", fontWeight: 600, color: "#475569", marginBottom: 3 }}>
                              Price (₹)
                            </label>
                            <input
                              type="number"
                              min={0}
                              placeholder="e.g. 2800"
                              value={newCakeWeightPrice}
                              onChange={(e) => setNewCakeWeightPrice(e.target.value)}
                              style={{ width: "100%", padding: "6px 10px", borderRadius: 6, border: "1px solid #cbd5e1", fontSize: "0.84rem" }}
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              const lbl = newCakeWeightLabel.trim();
                              const prc = Number(newCakeWeightPrice);
                              if (!lbl || isNaN(prc) || prc < 0) return;
                              const wid = slugifyOptionKey(lbl);
                              if (cakeWeights.some((w) => w.id === wid || w.label.toLowerCase() === lbl.toLowerCase())) {
                                setError(`Weight "${lbl}" already exists on this cake.`);
                                return;
                              }
                              setCakeWeights((prev) => [
                                ...prev,
                                {
                                  id: wid,
                                  label: lbl,
                                  price: Math.round(prc),
                                  priceMultiplier: null,
                                  active: true,
                                  isDefault: prev.length === 0,
                                },
                              ]);
                              setNewCakeWeightLabel("");
                              setNewCakeWeightPrice("");
                            }}
                            style={{ padding: "7px 12px", borderRadius: 7, border: "none", background: "#db2777", color: "#fff", fontWeight: 700, fontSize: "0.8rem", cursor: "pointer" }}
                          >
                            + Add Weight
                          </button>
                        </div>

                        {cakeWeights.map((w, idx) => (
                          <div key={w.id || idx} style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr auto auto auto", gap: 8, alignItems: "center" }}>
                            <input
                              type="text"
                              value={w.label}
                              onChange={(e) => {
                                const val = e.target.value;
                                setCakeWeights((prev) => prev.map((it, i) => (i === idx ? { ...it, label: val } : it)));
                              }}
                              style={{ padding: "6px 8px", borderRadius: 6, border: "1px solid #cbd5e1", fontSize: "0.84rem" }}
                            />
                            <input
                              type="number"
                              min={0}
                              value={w.price ?? ""}
                              onChange={(e) => {
                                const val = Math.max(0, Number(e.target.value) || 0);
                                setCakeWeights((prev) => prev.map((it, i) => (i === idx ? { ...it, price: val } : it)));
                              }}
                              style={{ padding: "6px 8px", borderRadius: 6, border: "1px solid #cbd5e1", fontSize: "0.84rem" }}
                            />
                            <label style={{ fontSize: "0.75rem", display: "flex", alignItems: "center", gap: 4, color: "#475569" }}>
                              <input
                                type="radio"
                                name="productDefaultWeight"
                                checked={Boolean(w.isDefault)}
                                onChange={() => {
                                  setCakeWeights((prev) => prev.map((it, i) => ({ ...it, isDefault: i === idx })));
                                }}
                              />
                              Default
                            </label>
                            <button
                              type="button"
                              onClick={() => {
                                setCakeWeights((prev) => prev.map((it, i) => (i === idx ? { ...it, active: !it.active } : it)));
                              }}
                              style={{
                                padding: "4px 9px",
                                borderRadius: 999,
                                border: "none",
                                fontSize: "0.74rem",
                                fontWeight: 700,
                                cursor: "pointer",
                                background: w.active ? "#dcfce7" : "#f1f5f9",
                                color: w.active ? "#166534" : "#64748b",
                              }}
                            >
                              {w.active ? "Enabled" : "Disabled"}
                            </button>
                            <button
                              type="button"
                              onClick={() => setCakeWeights((prev) => prev.filter((_, i) => i !== idx))}
                              style={{ padding: "5px 7px", borderRadius: 6, border: "1px solid #fee2e2", background: "#fff1f2", color: "#e11d48", cursor: "pointer" }}
                              title="Delete weight option"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            }

            if (activeCustomCat === "table-decor") {
              const catTd = categoryCustomConfig?.["table-decor"];
              const defHNum = Number(tableDefaultHeight);
              const rateNum = Number(tablePricePerFoot);
              const hasHeightPreview =
                tableDefaultHeight.trim() !== "" &&
                tablePricePerFoot.trim() !== "" &&
                Number.isFinite(defHNum) &&
                defHNum > 0 &&
                Number.isFinite(rateNum) &&
                rateNum > 0;
              return (
                <div style={{ marginBottom: 28, background: "#fdf2f8", padding: 18, borderRadius: 14, border: "1px solid #fbcfe8" }}>
                  <h3 style={{ fontSize: "1rem", fontWeight: 700, color: "#9d174d", margin: "0 0 6px" }}>
                    📏 Table Décor Height &amp; Pricing Configuration
                  </h3>
                  <p style={{ margin: "0 0 14px", fontSize: "0.78rem", color: "#64748b" }}>
                    Configure height-based pricing (Total Price = Selected Height × Price Per Foot). Leave blank to use standard fixed base price.
                  </p>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 14, marginBottom: 14 }}>
                    <div>
                      <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#475569", marginBottom: 6 }}>
                        Default Height (Feet)
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        min={0.5}
                        placeholder="e.g. 2"
                        value={tableDefaultHeight}
                        onChange={(e) => setTableDefaultHeight(e.target.value)}
                        style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: "1px solid #f472b6", background: "#fff", boxSizing: "border-box" }}
                      />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#475569", marginBottom: 6 }}>
                        Price per Foot (₹)
                      </label>
                      <input
                        type="number"
                        min={1}
                        placeholder="e.g. 500"
                        value={tablePricePerFoot}
                        onChange={(e) => setTablePricePerFoot(e.target.value)}
                        style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: "1px solid #f472b6", background: "#fff", boxSizing: "border-box" }}
                      />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#475569", marginBottom: 6 }}>
                        Minimum Height (Optional)
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        min={0.5}
                        placeholder="Optional (e.g. 1)"
                        value={tableMinHeight}
                        onChange={(e) => setTableMinHeight(e.target.value)}
                        style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: "1px solid #cbd5e1", background: "#fff", boxSizing: "border-box" }}
                      />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#475569", marginBottom: 6 }}>
                        Maximum Height (Optional)
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        min={0.5}
                        placeholder="Optional (e.g. 10)"
                        value={tableMaxHeight}
                        onChange={(e) => setTableMaxHeight(e.target.value)}
                        style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: "1px solid #cbd5e1", background: "#fff", boxSizing: "border-box" }}
                      />
                    </div>
                  </div>

                  {hasHeightPreview && (
                    <div style={{ marginBottom: 14, padding: "8px 12px", borderRadius: 8, background: "#ffffff", border: "1px solid #fbcfe8", fontSize: "0.82rem", fontWeight: 600, color: "#9d174d" }}>
                      Default Height Price Preview: {defHNum} {defHNum === 1 ? "Foot" : "Feet"} × ₹{rateNum.toLocaleString("en-IN")}/ft = ₹{Math.round(defHNum * rateNum).toLocaleString("en-IN")}
                    </div>
                  )}

                  <div style={{ borderTop: "1px dashed #fbcfe8", paddingTop: 12 }}>
                    <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.82rem", fontWeight: 700, color: "#831843", marginBottom: 10, cursor: "pointer" }}>
                      <input
                        type="checkbox"
                        checked={allowCustomOption}
                        onChange={(e) => setAllowCustomOption(e.target.checked)}
                      />
                      <span>Enable Bulk Unit Custom Option (Legacy per-unit stepper when height pricing is not set)</span>
                    </label>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 14 }}>
                      <div>
                        <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, color: "#475569", marginBottom: 6 }}>
                          Custom Price / Unit (₹)
                        </label>
                        <input
                          type="number"
                          min={0}
                          placeholder={catTd?.customPricePerUnit ? `Default: ₹${catTd.customPricePerUnit}` : "Uses product price"}
                          value={tableCustomUnitPrice}
                          onChange={(e) => setTableCustomUnitPrice(e.target.value)}
                          style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: "1px solid #cbd5e1", background: "#fff", boxSizing: "border-box" }}
                        />
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, color: "#475569", marginBottom: 6 }}>
                          Minimum Units (Default: 6)
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={tableMinQty}
                          onChange={(e) => setTableMinQty(e.target.value)}
                          style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: "1px solid #cbd5e1", background: "#fff", boxSizing: "border-box" }}
                        />
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, color: "#475569", marginBottom: 6 }}>
                          Maximum Units
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={tableMaxQty}
                          onChange={(e) => setTableMaxQty(e.target.value)}
                          style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: "1px solid #cbd5e1", background: "#fff", boxSizing: "border-box" }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            }

            if (activeCustomCat === "flower-bouquet" || activeCustomCat === "flower-basket") {
              const isBasketCat = activeCustomCat === "flower-basket";

              return (
                <div style={{ marginBottom: 28, background: "#f0fdf4", padding: 18, borderRadius: 14, border: "1px solid #bbf7d0" }}>
                  <h3 style={{ fontSize: "1rem", fontWeight: 700, color: "#166534", margin: "0 0 10px" }}>
                    {isBasketCat ? "🧺 Flower Basket Customization Rules" : "🌸 Flower Bouquet Customization Rules"}
                  </h3>
                  <div style={{ display: "flex", gap: 18, flexWrap: "wrap", marginBottom: 12 }}>
                    <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.85rem", fontWeight: 700, color: "#166534", cursor: "pointer" }}>
                      <input
                        type="checkbox"
                        checked={allowCustomOption}
                        onChange={(e) => setAllowCustomOption(e.target.checked)}
                      />
                      <span>Enable Customize Option</span>
                    </label>
                    <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.85rem", fontWeight: 600, color: "#334155", cursor: "pointer" }}>
                      <input
                        type="checkbox"
                        checked={useCategoryDefaults}
                        onChange={(e) => setUseCategoryDefaults(e.target.checked)}
                      />
                      <span>Use Category Flower Prices &amp; Limits</span>
                    </label>
                  </div>

                  {!useCategoryDefaults && (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 14, marginBottom: 12 }}>
                      <div>
                        <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#475569", marginBottom: 6 }}>
                          Override Price / Flower (₹)
                        </label>
                        <input
                          type="number"
                          min="1"
                          value={stemPrice}
                          onChange={(e) => setStemPrice(e.target.value)}
                          style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: "1px solid #cbd5e1", background: "#fff" }}
                        />
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#475569", marginBottom: 6 }}>
                          Min Flowers Count
                        </label>
                        <input
                          type="number"
                          min="1"
                          value={minStems}
                          onChange={(e) => setMinStems(e.target.value)}
                          style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: "1px solid #cbd5e1", background: "#fff" }}
                        />
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#475569", marginBottom: 6 }}>
                          Max Flowers Count
                        </label>
                        <input
                          type="number"
                          min="1"
                          value={maxStems}
                          onChange={(e) => setMaxStems(e.target.value)}
                          style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: "1px solid #cbd5e1", background: "#fff" }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            }

            return null;
          })()}

          {/* Section 6: Publishing Status */}
          <div style={{ marginBottom: 12 }}>
            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#475569", marginBottom: 6 }}>
              Visibility Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as any)}
              style={{
                width: "100%",
                padding: "10px 14px",
                borderRadius: 10,
                border: "1.5px solid #cbd5e1",
                fontSize: "0.92rem",
                background: "#fff",
                fontWeight: 600,
                color: status === "published" ? "#166534" : "#92400e",
              }}
            >
              <option value="published">Published (Visible in Category Section Page)</option>
              <option value="draft">Draft (Hidden from Customers)</option>
              <option value="archived">Archived / Unpublished</option>
            </select>
          </div>
        </form>

        {/* Modal Footer */}
        <div
          style={{
            padding: "16px 24px",
            borderTop: "1px solid #f1f5f9",
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            gap: 12,
            background: "#fafafa",
          }}
        >
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            style={{
              padding: "10px 18px",
              borderRadius: 10,
              border: "1px solid #cbd5e1",
              background: "#fff",
              color: "#475569",
              fontSize: "0.9rem",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={saving || uploading}
            style={{
              padding: "10px 24px",
              borderRadius: 10,
              border: "none",
              background: "#db2777",
              color: "#fff",
              fontSize: "0.9rem",
              fontWeight: 700,
              cursor: saving || uploading ? "not-allowed" : "pointer",
              display: "flex",
              alignItems: "center",
              gap: 8,
              boxShadow: "0 4px 12px rgba(219, 39, 119, 0.25)",
            }}
          >
            {saving ? (
              <span>Saving Changes...</span>
            ) : (
              <>
                <Check size={16} />
                <span>{isEditing ? "Save Product Changes" : "Publish Product"}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {isMediaPickerOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.7)",
            zIndex: 10000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 24,
          }}
        >
          <div
            style={{
              background: "#fff",
              borderRadius: 16,
              maxWidth: 960,
              width: "100%",
              maxHeight: "88vh",
              overflowY: "auto",
              padding: 24,
              boxShadow: "0 25px 50px -12px rgba(0,0,0,0.25)",
              display: "flex",
              flexDirection: "column",
              gap: 16,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ margin: 0, fontSize: "1.2rem", color: "#831843" }}>
                Select Image from Cloudinary Media Library
              </h3>
              <button
                type="button"
                onClick={() => setIsMediaPickerOpen(false)}
                style={{
                  background: "#f1f5f9",
                  border: "none",
                  borderRadius: "50%",
                  width: 32,
                  height: 32,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <X size={16} />
              </button>
            </div>
            <MediaLibrary
              isPickerMode={true}
              preferredFolder={
                categoryId === "cat-flower-bouquet"
                  ? "flower-bouquet"
                  : categoryId === "cat-flower-basket"
                  ? "flower-basket"
                  : categoryId === "cat-table-decor"
                  ? "table-decor"
                  : categoryId === "cat-cakes"
                  ? "cakes"
                  : categoryId === "cat-addons"
                  ? "addons"
                  : "all"
              }
              onSelectImage={(url) => {
                if (!images.includes(url)) {
                  setImages([...images, url]);
                }
                setIsMediaPickerOpen(false);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

