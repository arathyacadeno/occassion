"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { useAuth } from "../../context/AuthContext";
import {
  ShieldCheck,
  Sparkles,
  BellRing,
  Sliders,
  Package,
  ShoppingBag,
  Users,
  Tag,
  Truck,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock,
  RefreshCw,
  LogOut,
  Lock,
  Contact,
} from "lucide-react";
import {
  Plus,
  Search,
  Eye,
  Edit,
  Trash2,
  Copy,
  ChevronLeft,
  ChevronRight,
  Filter,
  Globe,
  X,
  HelpCircle,
  FileText,
} from "lucide-react";
import ProductFormModal from "@/components/admin/ProductFormModal";
import CategoryCustomOptionsModal from "@/components/admin/CategoryCustomOptionsModal";
import DeleteConfirmModal from "@/components/admin/DeleteConfirmModal";
import ProductQuickViewModal from "@/components/admin/ProductQuickViewModal";
import OrderDetailsModal from "@/components/admin/OrderDetailsModal";
import CategoryManager from "@/components/admin/CategoryManager";
import CategoryOrderManager from "@/components/admin/CategoryOrderManager";
import MediaLibrary from "@/components/admin/MediaLibrary";
import StoreBrandingManager from "@/components/admin/StoreBrandingManager";
import ContactUsManager from "@/components/admin/ContactUsManager";
import AboutUsManager from "@/components/admin/AboutUsManager";
import FaqManager from "@/components/admin/FaqManager";
import LegalPageManager from "@/components/admin/LegalPageManager";
import HomepageManager from "@/components/admin/HomepageManager";
import DeliveryManager from "@/components/admin/DeliveryManager";
import HighlightManager from "@/components/admin/HighlightManager";
import FlowerTypeManager from "@/components/admin/FlowerTypeManager";
import FestiveCampaignManager from "@/components/admin/FestiveCampaignManager";
import PushNotificationsManager from "@/components/admin/PushNotificationsManager";
import { Layers, Palette, LayoutTemplate, Image as ImageIcon, Flower2, ArrowUpDown, BookOpen } from "lucide-react";
import styles from "./admin.module.css";

const DEFAULT_CATEGORIES_LIST = [
  { id: "cat-flower-bouquet", name: "Flower Bouquet", slug: "flower-bouquet" },
  { id: "cat-flower-basket", name: "Flower Basket", slug: "flower-basket" },
  { id: "cat-cakes", name: "Cakes", slug: "cakes" },
  { id: "cat-table-decor", name: "Table Decor", slug: "table-decor" },
  { id: "cat-wreath", name: "Wreath", slug: "wreath" },
  { id: "cat-addons", name: "Add-ons", slug: "addons" },
];

export default function AdminPage() {
  const { user, isAdmin, isAuthenticated, isLoading, login, logout, getAuthHeaders } = useAuth();

  // Admin login form state
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  // Tab
  const [activeTab, setActiveTab] = useState<"orders" | "stock" | "categories" | "category-order" | "flower-types" | "media" | "branding" | "contact" | "about" | "faq" | "privacy-policy" | "terms-of-service" | "homepage" | "highlights" | "customization" | "coupons" | "delivery" | "users" | "festive-campaigns" | "push-notifications">("orders");

  // Admin stats & data
  const [stats, setStats] = useState<{
    totalRevenue: number;
    totalOrders: number;
    activeProducts: number;
    totalCustomers: number;
    lowStockCount?: number;
  } | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [orders, setOrders] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [coupons, setCoupons] = useState<any[]>([]);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState<string | null>(null);

  // Stock edit state
  const [stockChanges, setStockChanges] = useState<Record<string, number>>({});
  const [stockSaveMsg, setStockSaveMsg] = useState<string | null>(null);

  // Product Management CRUD & Filters state
  const [categoriesList, setCategoriesList] = useState<any[]>([]);
  const [flowerTypesList, setFlowerTypesList] = useState<any[]>([]);
  const [productSearch, setProductSearch] = useState("");
  const [productCategoryFilter, setProductCategoryFilter] = useState("all");
  const [productFlowerTypeFilter, setProductFlowerTypeFilter] = useState("all");
  const [productStatusFilter, setProductStatusFilter] = useState("all");
  const [productStockFilter, setProductStockFilter] = useState("all");
  const [productSort, setProductSort] = useState("newest");
  const [productPage, setProductPage] = useState(1);
  const productPageSize = 20;

  // Modals state
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [selectedProductForEdit, setSelectedProductForEdit] = useState<any | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedProductForDelete, setSelectedProductForDelete] = useState<any | null>(null);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
  const [selectedProductForQuickView, setSelectedProductForQuickView] = useState<any | null>(null);
  const [productActionMsg, setProductActionMsg] = useState<string | null>(null);

  // Order Details Modal state
  const [isOrderDetailsOpen, setIsOrderDetailsOpen] = useState(false);
  const [selectedOrderIdForDetails, setSelectedOrderIdForDetails] = useState<string | null>(null);

  const handleOpenOrderDetails = (orderId: string) => {
    setSelectedOrderIdForDetails(orderId);
    setIsOrderDetailsOpen(true);
  };

  // Coupon form
  const [newCoupon, setNewCoupon] = useState({
    code: "",
    discountType: "percentage",
    discountValue: 10,
    minOrderValue: 500,
    maxDiscount: 200,
  });
  const [couponMsg, setCouponMsg] = useState<string | null>(null);
  const [couponToDelete, setCouponToDelete] = useState<any | null>(null);
  const [deletingCoupon, setDeletingCoupon] = useState(false);
  const [couponDeleteError, setCouponDeleteError] = useState<string | null>(null);

  // Customization state
  const [customConfig, setCustomConfig] = useState<any>({
    sizes: [
      { id: "small", name: "Small (Standard)", stemsText: "12 - 15 Stems", extraPrice: 0 },
      { id: "medium", name: "Medium", stemsText: "18 - 22 Stems", extraPrice: 200 },
      { id: "large", name: "Large Deluxe", stemsText: "26 - 30 Stems", extraPrice: 450 },
      { id: "premium", name: "Premium Luxe Atelier", stemsText: "36 - 42 Stems", extraPrice: 750 },
    ],
    wrappingPapers: [
      { id: "craft-natural", name: "Classic Natural Craft Wrap", extraPrice: 0 },
      { id: "blush-pink-matte", name: "Blush Pink Matte Luxury Wrap", extraPrice: 80 },
      { id: "champagne-gold-foil", name: "Champagne Gold Foil Border", extraPrice: 120 },
      { id: "midnight-black-gold", name: "Midnight Onyx & Gold Accent", extraPrice: 100 },
      { id: "frosted-pearl", name: "Frosted Pearl Minimalist Wrap", extraPrice: 90 },
    ],
    ribbonColors: [
      { id: "champagne-gold", name: "Champagne Gold Ribbon", colorCode: "#d4af37", extraPrice: 0 },
      { id: "blush-pink", name: "Blush Rose Pink Ribbon", colorCode: "#f472b6", extraPrice: 30 },
      { id: "royal-crimson", name: "Royal Crimson Red Ribbon", colorCode: "#be185d", extraPrice: 30 },
      { id: "deep-maroon", name: "Deep Maroon Satin Ribbon", colorCode: "#831843", extraPrice: 40 },
      { id: "lavender-violet", name: "Lavender Violet Ribbon", colorCode: "#a855f7", extraPrice: 30 },
      { id: "emerald-green", name: "Forest Emerald Ribbon", colorCode: "#059669", extraPrice: 30 },
      { id: "ivory-silk", name: "Ivory Silk Ribbon", colorCode: "#fef3c7", extraPrice: 30 },
    ],
    decorations: [
      { id: "babys-breath", name: "Fresh Baby's Breath (Gypsophila)", extraPrice: 100 },
      { id: "ruscus-greens", name: "Italian Ruscus Greenery", extraPrice: 70 },
      { id: "eucalyptus", name: "Fragrant Silver Dollar Eucalyptus", extraPrice: 90 },
      { id: "golden-fillers", name: "Decorative Floral Sparkle Fillers", extraPrice: 120 },
    ],
    disabledProductIds: [],
  });
  const [customCatFilter, setCustomCatFilter] = useState("all");
  const [customSaveMsg, setCustomSaveMsg] = useState<string | null>(null);
  const [customSaving, setCustomSaving] = useState(false);
  const [isCustomOptionsOpen, setIsCustomOptionsOpen] = useState(false);
  const statsLoadedRef = React.useRef(false);

  const fetchAdminData = useCallback(async () => {
    if (!isAdmin) return;
    if (!statsLoadedRef.current) {
      setLoading(true);
      setStatsLoading(true);
    }

    // 1. Stats & Users (Fast dedicated query to Neon DB)
    const statsPromise = (async () => {
      try {
        const statsRes = await fetch("/api/admin/stats", {
          credentials: "include",
          cache: "no-store",
          headers: { "Cache-Control": "no-cache", ...getAuthHeaders() },
        });
        if (statsRes.ok) {
          const data = await statsRes.json();
          if (data.success && data.stats) {
            setStats(data.stats);
            if (data.users) setUsersList(data.users);
            statsLoadedRef.current = true;
          }
        }
      } catch (e: any) {
        // Use console.warn for background fetch/network reconnect interruptions to prevent intrusive Next.js dev overlays
        console.warn("Stats background fetch notice:", e?.message || e);
      } finally {
        setStatsLoading(false);
      }
    })();

    // 2. Fetch other administrative data concurrently
    const othersPromise = (async () => {
      try {
        await Promise.allSettled([
          // Orders (Live uncached Neon DB query)
          (async () => {
            setOrdersLoading(true);
            setOrdersError(null);
            try {
              const response = await fetch("/api/orders", {
                credentials: "include",
                cache: "no-store",
                headers: { "Cache-Control": "no-cache", ...getAuthHeaders() },
              });
              const data = await response.json();
              if (!response.ok || !data?.success || !Array.isArray(data.orders)) {
                throw new Error(data?.error || `Orders request failed (${response.status})`);
              }
              setOrders(data.orders);
            } catch (error: unknown) {
              const message =
                error instanceof Error ? error.message : "Unable to load orders. Please try again.";
              console.error("Admin orders fetch error:", error);
              setOrdersError(message);
            } finally {
              setOrdersLoading(false);
            }
          })(),

          // Products
          fetch(`/api/products?limit=500&_t=${Date.now()}`, {
            credentials: "include",
            cache: "no-store",
            headers: { "Cache-Control": "no-cache", ...getAuthHeaders() },
          })
            .then((r) => (r.ok ? r.json() : null))
            .then((d) => d?.success && Array.isArray(d.products) && setProducts(d.products))
            .catch(() => null),

          // Coupons
          fetch("/api/coupons", { credentials: "include" })
            .then((r) => (r.ok ? r.json() : null))
            .then((d) => d?.success && Array.isArray(d.coupons) && setCoupons(d.coupons))
            .catch(() => null),

          // Categories
          fetch("/api/categories", { credentials: "include" })
            .then((r) => (r.ok ? r.json() : null))
            .then((d) => d?.success && Array.isArray(d.categories) && setCategoriesList(d.categories))
            .catch(() => null),

          // Flower Types
          fetch("/api/flowers?all=true", { credentials: "include" })
            .then((r) => (r.ok ? r.json() : null))
            .then((d) => d?.success && Array.isArray(d.flowers) && setFlowerTypesList(d.flowers))
            .catch(() => null),

          // Customization Settings
          fetch("/api/admin/customization", { credentials: "include" })
            .then((r) => (r.ok ? r.json() : null))
            .then((d) => d?.success && d.config && setCustomConfig(d.config))
            .catch(() => null),
        ]);
      } catch (e: any) {
        console.warn("Admin data background fetch notice:", e?.message || e);
      } finally {
        setLoading(false);
      }
    })();

    await Promise.all([statsPromise, othersPromise]);
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin) {
      fetchAdminData();
    }
  }, [isAdmin, fetchAdminData]);

  // Gentle real-time refresh on tab visibility change (throttled to at most once per 10s)
  useEffect(() => {
    if (!isAdmin) return;
    let lastRefresh = Date.now();
    const handleVisibilityChange = () => {
      if (typeof navigator !== "undefined" && !navigator.onLine) return;
      if (!document.hidden && Date.now() - lastRefresh > 10000) {
        lastRefresh = Date.now();
        fetchAdminData();
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [isAdmin, fetchAdminData]);

  // Lock background body scroll when coupon delete modal is open
  useEffect(() => {
    if (!couponToDelete) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [couponToDelete]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoggingIn(true);
    try {
      const res = await login(adminEmail, adminPassword);
      if (!res.success) {
        setLoginError(res.error || "Invalid administrator credentials");
      }
    } finally {
      setLoggingIn(false);
    }
  };

  const handleAdminLogout = async () => {
    await logout();
    window.location.href = "/";
  };

  const handleUpdateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const cleanId = String(orderId).replace(/^#+/, "");
      const res = await fetch(`/api/orders/${cleanId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() },
        body: JSON.stringify({ status: newStatus }),
        credentials: "include",
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId || o.id === cleanId ? { ...o, order_status: newStatus } : o))
        );
        fetchAdminData();
      } else {
        alert(data.error || "Cannot update fulfillment status: Order payment is still pending in Razorpay.");
      }
    } catch (err: any) {
      console.error("Failed to update status", err);
      alert(err.message || "Failed to update fulfillment status");
    }
  };

  const handleSaveStock = async (productSlug: string, newStock: number) => {
    try {
      const res = await fetch(`/api/products/${productSlug}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() },
        body: JSON.stringify({ stock: newStock }),
        credentials: "include",
      });
      if (res.ok) {
        setStockSaveMsg(`Stock updated for ${productSlug}`);
        setTimeout(() => setStockSaveMsg(null), 3000);
        setProducts((prev) =>
          prev.map((p) => (p.slug === productSlug ? { ...p, stock: newStock } : p))
        );
        fetchAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleProductCustomizable = (productId: string) => {
    setCustomConfig((prev: any) => {
      const disabledList: string[] = Array.isArray(prev.disabledProductIds) ? prev.disabledProductIds : [];
      const isCurrentlyDisabled = disabledList.includes(productId);
      const nextDisabled = isCurrentlyDisabled
        ? disabledList.filter((id) => id !== productId)
        : [...disabledList, productId];
      return { ...prev, disabledProductIds: nextDisabled };
    });
  };

  const handleSaveCustomization = async () => {
    setCustomSaving(true);
    setCustomSaveMsg(null);
    try {
      const res = await fetch("/api/admin/customization", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() },
        body: JSON.stringify(customConfig),
        credentials: "include",
      });
      const data = await res.json().catch(() => ({}));
      if (data.success) {
        setCustomSaveMsg("Customization settings and charges saved successfully!");
        setTimeout(() => setCustomSaveMsg(null), 3500);
      } else {
        setCustomSaveMsg(data.error || "Failed to save settings");
      }
    } catch {
      setCustomSaveMsg("Network error saving customization settings");
    } finally {
      setCustomSaving(false);
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponMsg(null);
    try {
      const res = await fetch("/api/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() },
        body: JSON.stringify(newCoupon),
        credentials: "include",
      });
      const data = await res.json().catch(() => ({}));
      if (data.success) {
        setCouponMsg(`Coupon ${newCoupon.code.toUpperCase()} created successfully!`);
        setNewCoupon({
          code: "",
          discountType: "percentage",
          discountValue: 10,
          minOrderValue: 500,
          maxDiscount: 200,
        });
        fetchAdminData();
      } else {
        setCouponMsg(data.error || "Failed to create coupon");
      }
    } catch {
      setCouponMsg("Network error creating coupon");
    }
  };

  const handleOpenDeleteCoupon = (coupon: any) => {
    setCouponToDelete(coupon);
    setCouponDeleteError(null);
  };

  const handleConfirmDeleteCoupon = async () => {
    if (!couponToDelete) return;
    setDeletingCoupon(true);
    setCouponDeleteError(null);
    try {
      const codeOrId = couponToDelete.code || couponToDelete.id;
      const res = await fetch(`/api/coupons?code=${encodeURIComponent(codeOrId)}&id=${encodeURIComponent(couponToDelete.id || "")}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await res.json().catch(() => ({}));
      if (data.success) {
        setCoupons((prev) => prev.filter((c) => c.code !== couponToDelete.code && c.id !== couponToDelete.id));
        setCouponToDelete(null);
      } else {
        setCouponDeleteError(data.error || "Failed to delete coupon");
      }
    } catch {
      setCouponDeleteError("Network error while deleting coupon");
    } finally {
      setDeletingCoupon(false);
    }
  };

  // Product CRUD Action Handlers
  const handleOpenAddProduct = () => {
    setSelectedProductForEdit(null);
    setIsFormModalOpen(true);
  };

  const handleOpenEditProduct = (p: any) => {
    setSelectedProductForEdit(p);
    setIsFormModalOpen(true);
  };

  const handleOpenQuickView = (p: any) => {
    setSelectedProductForQuickView(p);
    setIsQuickViewOpen(true);
  };

  const handleOpenDelete = (p: any) => {
    setSelectedProductForDelete(p);
    setIsDeleteModalOpen(true);
  };

  const handleCreateOrUpdateProduct = async (productData: any): Promise<boolean> => {
    const isEdit = Boolean(selectedProductForEdit?.id || selectedProductForEdit?.slug);
    const targetId = selectedProductForEdit?.id || selectedProductForEdit?.slug;
    const url = isEdit ? `/api/products/${encodeURIComponent(targetId)}` : `/api/products`;
    const method = isEdit ? "PUT" : "POST";

    const payload = isEdit && selectedProductForEdit?.id
      ? { ...productData, id: selectedProductForEdit.id }
      : productData;

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json", ...getAuthHeaders() },
      body: JSON.stringify(payload),
      credentials: "include",
    });

    const data = await res.json().catch(() => ({}));
    if (!data.success) {
      throw new Error(data.error || "Failed to save product");
    }

    if (isEdit && selectedProductForEdit?.id) {
      setProducts((prev) =>
        prev.map((item) =>
          item.id === selectedProductForEdit.id
            ? { ...item, ...productData, name: productData.name }
            : item
        )
      );
    }

    setProductActionMsg(`✓ Product '${productData.name}' ${isEdit ? "updated" : "published"} successfully`);
    setTimeout(() => setProductActionMsg(null), 5000);
    await fetchAdminData();
    if (typeof window !== "undefined") {
      localStorage.setItem("occasions_addons_updated", Date.now().toString());
      window.dispatchEvent(new CustomEvent("occasions:addons-changed"));
    }
    return true;
  };

  const getProductStorefrontUrl = (p: any) => {
    const cat = (p.category_slug || p.category_id || p.category || "").toLowerCase();
    if (cat.includes("cake")) return `/cakes/${p.slug}`;
    if (cat.includes("table")) return `/table-decor/${p.slug}`;
    if (cat.includes("wreath")) return `/wreaths/${p.slug}`;
    if (cat.includes("special") || cat.includes("occ")) return `/special-occasions/${p.slug}`;
    return `/flower/${p.slug}`;
  };

  const handleTogglePublishProduct = async (p: any) => {
    const newActive = !p.active;
    const newStatus = newActive ? "published" : "draft";

    const res = await fetch(`/api/products/${encodeURIComponent(p.id || p.slug)}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", ...getAuthHeaders() },
      body: JSON.stringify({ active: newActive, status: newStatus }),
      credentials: "include",
    });

    const data = await res.json().catch(() => ({}));
    if (data.success) {
      setProducts((prev) =>
        prev.map((item) => (item.id === p.id ? { ...item, active: newActive, status: newStatus } : item))
      );
      setProductActionMsg(`✓ '${p.name}' is now ${newActive ? "Published" : "Draft"}`);
      setTimeout(() => setProductActionMsg(null), 4000);
      fetchAdminData();
      if (typeof window !== "undefined") {
        localStorage.setItem("occasions_addons_updated", Date.now().toString());
        window.dispatchEvent(new CustomEvent("occasions:addons-changed"));
      }
    } else {
      alert(data.error || "Failed to update product status");
    }
  };

  const handleDuplicateProduct = async (slug: string) => {
    const res = await fetch(`/api/products/${encodeURIComponent(slug)}/duplicate`, {
      method: "POST",
      headers: getAuthHeaders(),
      credentials: "include",
    });
    const data = await res.json().catch(() => ({}));
    if (data.success) {
      setProductActionMsg("✓ Product duplicated successfully as Draft");
      setTimeout(() => setProductActionMsg(null), 4000);
      await fetchAdminData();
    } else {
      alert(data.error || "Failed to duplicate product");
    }
  };

  const handleConfirmDelete = async (slug: string, force?: boolean): Promise<boolean> => {
    const targetId = selectedProductForDelete?.id || slug;
    const res = await fetch(`/api/products/${encodeURIComponent(targetId)}?force=${force ? "true" : "false"}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
      credentials: "include",
    });
    const data = await res.json().catch(() => ({}));
    if (data.success) {
      setProducts((prev) => prev.filter((item) => item.id !== targetId && item.slug !== targetId && item.slug !== slug));
      setProductActionMsg(`✓ ${data.message || "Product removed successfully"}`);
      setTimeout(() => setProductActionMsg(null), 5000);
      await fetchAdminData();
      if (typeof window !== "undefined") {
        localStorage.setItem("occasions_addons_updated", Date.now().toString());
        window.dispatchEvent(new CustomEvent("occasions:addons-changed"));
      }
      return true;
    } else {
      throw new Error(data.error || "Failed to remove product");
    }
  };

  // Filtered & Paginated Products for Product Management
  const filteredProducts = useMemo(() => {
    return products
      .filter((p: any) => {
        if (productSearch.trim()) {
          const q = productSearch.toLowerCase();
          const matchName = (p.name || "").toLowerCase().includes(q);
          const matchSku = (p.sku || "").toLowerCase().includes(q);
          const matchSlug = (p.slug || "").toLowerCase().includes(q);
          if (!matchName && !matchSku && !matchSlug) return false;
        }

        if (productCategoryFilter !== "all") {
          const filterVal = productCategoryFilter.toLowerCase();
          const filterNorm = filterVal.replace(/^cat-/, "").replace(/s$/, "");

          const pCatId = (p.categoryId || p.category_id || "").toLowerCase();
          const pCatSlug = (p.categorySlug || p.category_slug || p.category || "").toLowerCase();
          const pCatName = (p.categoryLabel || p.categoryName || "").toLowerCase();

          const normCatId = pCatId.replace(/^cat-/, "").replace(/s$/, "");
          const normCatSlug = pCatSlug.replace(/^cat-/, "").replace(/s$/, "");
          const normCatName = pCatName.replace(/s$/, "");

          const matchesPrimary =
            pCatId === filterVal ||
            pCatSlug === filterVal ||
            normCatId === filterNorm ||
            normCatSlug === filterNorm ||
            (normCatName !== "" && normCatName === filterNorm);

          const additionalCats: string[] = Array.isArray(p.attributes?.additionalCategoryIds)
            ? p.attributes.additionalCategoryIds
            : [];
          const matchesAdditional = additionalCats.some((cid) => {
            const cLower = String(cid || "").toLowerCase();
            const cNorm = cLower.replace(/^cat-/, "").replace(/s$/, "");
            return cLower === filterVal || cNorm === filterNorm;
          });

          if (!matchesPrimary && !matchesAdditional) return false;
        }

        if (productFlowerTypeFilter !== "all") {
          const ftVal = productFlowerTypeFilter.toLowerCase();
          const pFtId = (p.flowerTypeId || p.flower_type_id || "").toLowerCase();
          const pFtSlug = (p.flowerType || p.flower_type_slug || "").toLowerCase();
          const pFtName = (p.flowerTypeLabel || p.flowerTypeName || "").toLowerCase();

          const normFtVal = ftVal.replace(/^ft-/, "").replace(/s$/, "");
          const normFtId = pFtId.replace(/^ft-/, "").replace(/s$/, "");
          const normFtSlug = pFtSlug.replace(/^ft-/, "").replace(/s$/, "");
          const normFtName = pFtName.replace(/s$/, "");

          const matchesFt =
            pFtId === ftVal ||
            pFtSlug === ftVal ||
            normFtId === normFtVal ||
            normFtSlug === normFtVal ||
            normFtName === normFtVal ||
            (normFtName !== "" && normFtName.includes(normFtVal));

          if (!matchesFt) return false;
        }

        if (productStatusFilter !== "all") {
          const st = p.status || (p.active ? "published" : "draft");
          if (st !== productStatusFilter) return false;
        }

        if (productStockFilter === "instock" && (p.stock || 0) <= 0) return false;
        if (productStockFilter === "low" && ((p.stock || 0) > 10 || (p.stock || 0) <= 0)) return false;
        if (productStockFilter === "out" && (p.stock || 0) > 0) return false;

        return true;
      })
      .sort((a: any, b: any) => {
        if (productSort === "price_asc") return (a.price || 0) - (b.price || 0);
        if (productSort === "price_desc") return (b.price || 0) - (a.price || 0);
        if (productSort === "name_asc") return (a.name || "").localeCompare(b.name || "");
        if (productSort === "stock_asc") return (a.stock || 0) - (b.stock || 0);
        return new Date(b.created_at || b.createdAt || 0).getTime() - new Date(a.created_at || a.createdAt || 0).getTime();
      });
  }, [products, productSearch, productCategoryFilter, productFlowerTypeFilter, productStatusFilter, productStockFilter, productSort]);

  const totalProductPages = Math.max(1, Math.ceil(filteredProducts.length / productPageSize));
  const paginatedProducts = filteredProducts.slice(
    (productPage - 1) * productPageSize,
    productPage * productPageSize
  );

  if (!isAuthenticated || !isAdmin) {
    return (
      <div className={styles.pageWrapper}>
        <Navbar />
        <main className={styles.mainContainer}>
          <div className={styles.loginCard}>
            <ShieldCheck size={44} color="#be185d" style={{ margin: "0 auto 12px" }} />
            <h1 style={{ fontFamily: "var(--font-serif)", color: "#831843", fontSize: "1.6rem", margin: "0 0 8px" }}>
              Occasions Admin Portal
            </h1>
            <p style={{ color: "#64748b", fontSize: "0.86rem", margin: "0 0 20px" }}>
              Sign in with administrative credentials to manage flower products, stock, orders, and delivery settings.
            </p>

            {loginError && (
              <div style={{ background: "#fff1f2", color: "#e11d48", padding: 10, borderRadius: 10, fontSize: "0.82rem", marginBottom: 14 }}>
                {loginError}
              </div>
            )}

            <form onSubmit={handleAdminLogin} style={{ textAlign: "left" }}>
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#475569", marginBottom: 4 }}>
                  Admin Email
                </label>
                <input
                  type="email"
                  autoFocus
                  className={styles.inputControl}
                  style={{ width: "100%", boxSizing: "border-box" }}
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="occassions.flowers@gmail.com"
                  required
                />
              </div>

              <div style={{ marginBottom: 20 }}>
                <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#475569", marginBottom: 4 }}>
                  Password
                </label>
                <input
                  type="password"
                  className={styles.inputControl}
                  style={{ width: "100%", boxSizing: "border-box" }}
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
              </div>

              <button
                type="submit"
                className={styles.submitBtn}
                style={{ width: "100%", padding: 12 }}
                disabled={loggingIn}
              >
                {loggingIn ? "Verifying..." : "Sign In to Admin Dashboard"}
              </button>
            </form>
          </div>
          <CategoryCustomOptionsModal
          isOpen={isCustomOptionsOpen}
          onClose={() => setIsCustomOptionsOpen(false)}
        />
      </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className={styles.pageWrapper}>
      <Navbar />

      <main className={styles.mainContainer}>
        {/* Two-Column Sidebar Dashboard Layout */}
        <div className={styles.dashboardLayout}>
          {/* Left Sidebar Navigation */}
          <aside className={styles.sidebar} aria-label="Admin Navigation">
            {/* Group 1: Store & Orders */}
            <div className={styles.sidebarSection}>
              <div className={styles.sidebarSectionTitle}>Store &amp; Orders</div>
              <button
                type="button"
                className={`${styles.sidebarBtn} ${activeTab === "orders" ? styles.sidebarBtnActive : ""}`}
                onClick={() => setActiveTab("orders")}
              >
                <div className={styles.sidebarBtnLeft}>
                  <Package size={17} />
                  <span>Orders</span>
                </div>
                <span className={`${styles.sidebarBadge} ${activeTab === "orders" ? styles.sidebarBadgeActive : ""}`}>
                  {stats != null ? Number(stats.totalOrders).toLocaleString("en-IN") : (statsLoading ? "..." : 0)}
                </span>
              </button>

              <button
                type="button"
                className={`${styles.sidebarBtn} ${activeTab === "users" ? styles.sidebarBtnActive : ""}`}
                onClick={() => setActiveTab("users")}
              >
                <div className={styles.sidebarBtnLeft}>
                  <Users size={17} />
                  <span>Customers</span>
                </div>
                <span className={`${styles.sidebarBadge} ${activeTab === "users" ? styles.sidebarBadgeActive : ""}`}>
                  {stats != null ? Number(stats.totalCustomers).toLocaleString("en-IN") : (statsLoading ? "..." : 0)}
                </span>
              </button>
            </div>

            {/* Group 2: Catalog Management */}
            <div className={styles.sidebarSection}>
              <div className={styles.sidebarSectionTitle}>Catalog Management</div>
              <button
                type="button"
                className={`${styles.sidebarBtn} ${activeTab === "stock" ? styles.sidebarBtnActive : ""}`}
                onClick={() => setActiveTab("stock")}
              >
                <div className={styles.sidebarBtnLeft}>
                  <ShoppingBag size={17} />
                  <span>Products &amp; Stock</span>
                </div>
                <span className={`${styles.sidebarBadge} ${activeTab === "stock" ? styles.sidebarBadgeActive : ""}`}>
                  {stats != null ? Number(stats.activeProducts).toLocaleString("en-IN") : (statsLoading ? "..." : 0)}
                </span>
              </button>

              <button
                type="button"
                className={`${styles.sidebarBtn} ${activeTab === "categories" ? styles.sidebarBtnActive : ""}`}
                onClick={() => setActiveTab("categories")}
              >
                <div className={styles.sidebarBtnLeft}>
                  <Layers size={17} />
                  <span>Categories</span>
                </div>
                <span className={`${styles.sidebarBadge} ${activeTab === "categories" ? styles.sidebarBadgeActive : ""}`}>
                  {categoriesList.length}
                </span>
              </button>

              <button
                type="button"
                className={`${styles.sidebarBtn} ${activeTab === "category-order" ? styles.sidebarBtnActive : ""}`}
                onClick={() => setActiveTab("category-order")}
              >
                <div className={styles.sidebarBtnLeft}>
                  <ArrowUpDown size={17} />
                  <span>Category Display Order</span>
                </div>
              </button>

              <button
                type="button"
                className={`${styles.sidebarBtn} ${activeTab === "flower-types" ? styles.sidebarBtnActive : ""}`}
                onClick={() => setActiveTab("flower-types")}
              >
                <div className={styles.sidebarBtnLeft}>
                  <Flower2 size={17} />
                  <span>Manage Flower Types</span>
                </div>
                <span className={`${styles.sidebarBadge} ${activeTab === "flower-types" ? styles.sidebarBadgeActive : ""}`}>
                  {flowerTypesList.length}
                </span>
              </button>

              <button
                type="button"
                className={`${styles.sidebarBtn} ${activeTab === "media" ? styles.sidebarBtnActive : ""}`}
                onClick={() => setActiveTab("media")}
              >
                <div className={styles.sidebarBtnLeft}>
                  <ImageIcon size={17} />
                  <span>Media Library</span>
                </div>
              </button>
            </div>

            {/* Group 3: Store Settings & CMS */}
            <div className={styles.sidebarSection}>
              <div className={styles.sidebarSectionTitle}>Settings &amp; Content</div>
              <button
                type="button"
                className={`${styles.sidebarBtn} ${activeTab === "branding" ? styles.sidebarBtnActive : ""}`}
                onClick={() => setActiveTab("branding")}
              >
                <div className={styles.sidebarBtnLeft}>
                  <Palette size={17} />
                  <span>Store Branding</span>
                </div>
              </button>

              <button
                type="button"
                className={`${styles.sidebarBtn} ${activeTab === "contact" ? styles.sidebarBtnActive : ""}`}
                onClick={() => setActiveTab("contact")}
              >
                <div className={styles.sidebarBtnLeft}>
                  <Contact size={17} />
                  <span>Contact Us Management</span>
                </div>
              </button>

              <button
                type="button"
                className={`${styles.sidebarBtn} ${activeTab === "about" ? styles.sidebarBtnActive : ""}`}
                onClick={() => setActiveTab("about")}
              >
                <div className={styles.sidebarBtnLeft}>
                  <BookOpen size={17} />
                  <span>About Us Management</span>
                </div>
              </button>

              <button
                type="button"
                className={`${styles.sidebarBtn} ${activeTab === "faq" ? styles.sidebarBtnActive : ""}`}
                onClick={() => setActiveTab("faq")}
              >
                <div className={styles.sidebarBtnLeft}>
                  <HelpCircle size={17} />
                  <span>FAQ Management</span>
                </div>
              </button>

              <button
                type="button"
                className={`${styles.sidebarBtn} ${activeTab === "privacy-policy" ? styles.sidebarBtnActive : ""}`}
                onClick={() => setActiveTab("privacy-policy")}
              >
                <div className={styles.sidebarBtnLeft}>
                  <FileText size={17} />
                  <span>Privacy &amp; Policy</span>
                </div>
              </button>

              <button
                type="button"
                className={`${styles.sidebarBtn} ${activeTab === "terms-of-service" ? styles.sidebarBtnActive : ""}`}
                onClick={() => setActiveTab("terms-of-service")}
              >
                <div className={styles.sidebarBtnLeft}>
                  <FileText size={17} />
                  <span>Terms of Service</span>
                </div>
              </button>

              <button
                type="button"
                className={`${styles.sidebarBtn} ${activeTab === "homepage" ? styles.sidebarBtnActive : ""}`}
                onClick={() => setActiveTab("homepage")}
              >
                <div className={styles.sidebarBtnLeft}>
                  <LayoutTemplate size={17} />
                  <span>Homepage CMS</span>
                </div>
              </button>

              <button
                type="button"
                className={`${styles.sidebarBtn} ${activeTab === "highlights" ? styles.sidebarBtnActive : ""}`}
                onClick={() => setActiveTab("highlights")}
              >
                <div className={styles.sidebarBtnLeft}>
                  <Sparkles size={17} />
                  <span>Highlights Management</span>
                </div>
              </button>

              <button
                type="button"
                className={`${styles.sidebarBtn} ${activeTab === "delivery" ? styles.sidebarBtnActive : ""}`}
                onClick={() => setActiveTab("delivery")}
              >
                <div className={styles.sidebarBtnLeft}>
                  <Truck size={17} />
                  <span>Delivery Settings</span>
                </div>
              </button>

              <button
                type="button"
                className={`${styles.sidebarBtn} ${activeTab === "coupons" ? styles.sidebarBtnActive : ""}`}
                onClick={() => setActiveTab("coupons")}
              >
                <div className={styles.sidebarBtnLeft}>
                  <Tag size={17} />
                  <span>Coupons</span>
                </div>
              </button>

              <button
                type="button"
                className={`${styles.sidebarBtn} ${activeTab === "festive-campaigns" ? styles.sidebarBtnActive : ""}`}
                onClick={() => setActiveTab("festive-campaigns")}
              >
                <div className={styles.sidebarBtnLeft}>
                  <Sparkles size={17} />
                  <span>Festive Email Campaigns</span>
                </div>
              </button>

              <button
                type="button"
                className={`${styles.sidebarBtn} ${activeTab === "push-notifications" ? styles.sidebarBtnActive : ""}`}
                onClick={() => setActiveTab("push-notifications")}
              >
                <div className={styles.sidebarBtnLeft}>
                  <BellRing size={17} />
                  <span>Push Notifications</span>
                </div>
              </button>
            </div>

            {/* Group 4: Account & Session */}
            <div className={styles.sidebarSection} style={{ paddingTop: 16, borderTop: "1px dashed #e2e8f0" }}>
              <div className={styles.sidebarSectionTitle}>Account &amp; Session</div>
              <button
                type="button"
                className={styles.sidebarBtn}
                onClick={handleAdminLogout}
                style={{ color: "#e11d48" }}
                title="Log Out from Admin Portal"
              >
                <div className={styles.sidebarBtnLeft}>
                  <LogOut size={17} />
                  <span>Log Out</span>
                </div>
              </button>
            </div>
          </aside>

          {/* Right Main Content Area */}
          <div className={styles.contentArea}>
            {/* Header */}
            <div className={styles.adminHeader}>
              <div className={styles.titleArea}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <h1>Occasions Management Console</h1>
                </div>
                <p>Real-time orders, floral inventory, coupons, and delivery logistics</p>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <button
                  type="button"
                  className={styles.actionBtn}
                  onClick={fetchAdminData}
                  style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
                >
                  <RefreshCw size={14} /> Refresh Data
                </button>
              </div>
            </div>

            {/* Stats Row */}
            <div className={styles.statsGrid}>
              <div className={styles.statCard}>
                <div className={styles.statIconBox}>
                  <TrendingUp size={24} />
                </div>
                <div>
                  <div className={styles.statValue}>
                    {statsLoading && !stats ? (
                      <span style={{ opacity: 0.35 }}>...</span>
                    ) : (
                      `₹${Number(stats?.totalRevenue ?? 0).toLocaleString("en-IN", {
                        maximumFractionDigits: 2,
                      })}`
                    )}
                  </div>
                  <div className={styles.statLabel}>Total Paid Revenue</div>
                </div>
              </div>

              <div className={styles.statCard}>
                <div className={styles.statIconBox}>
                  <Package size={24} />
                </div>
                <div>
                  <div className={styles.statValue}>
                    {statsLoading && !stats ? (
                      <span style={{ opacity: 0.35 }}>...</span>
                    ) : (
                      Number(stats?.totalOrders ?? 0).toLocaleString("en-IN")
                    )}
                  </div>
                  <div className={styles.statLabel}>Total Orders Placed</div>
                </div>
              </div>

              <div className={styles.statCard}>
                <div className={styles.statIconBox}>
                  <ShoppingBag size={24} />
                </div>
                <div>
                  <div className={styles.statValue}>
                    {statsLoading && !stats ? (
                      <span style={{ opacity: 0.35 }}>...</span>
                    ) : (
                      Number(stats?.activeProducts ?? 0).toLocaleString("en-IN")
                    )}
                  </div>
                  <div className={styles.statLabel}>Active Catalog Products</div>
                </div>
              </div>

              <div className={styles.statCard}>
                <div className={styles.statIconBox}>
                  <Users size={24} />
                </div>
                <div>
                  <div className={styles.statValue}>
                    {statsLoading && !stats ? (
                      <span style={{ opacity: 0.35 }}>...</span>
                    ) : (
                      Number(stats?.totalCustomers ?? 0).toLocaleString("en-IN")
                    )}
                  </div>
                  <div className={styles.statLabel}>Registered Customers</div>
                </div>
              </div>
            </div>

            {/* TAB 1: Orders */}
        {activeTab === "orders" && (
          <div className={styles.panelCard}>
            <h2 style={{ fontFamily: "var(--font-serif)", color: "#831843", fontSize: "1.3rem", margin: "0 0 16px" }}>
              Customer Orders &amp; Fulfillment
            </h2>
            <div className={styles.tableResponsive}>
              <table className={styles.dataTable}>
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer / Sender</th>
                    <th>Receiver Name</th>
                    <th>Destination</th>
                    <th>Total</th>
                    <th>Payment</th>
                    <th>Fulfillment Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {loading || ordersLoading ? (
                    <tr>
                      <td colSpan={8} style={{ textAlign: "center", padding: "48px 20px" }}>
                        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12 }}>
                          <Clock size={28} style={{ color: "#db2777" }} />
                          <div style={{ fontWeight: 600, color: "#1e293b", fontSize: "0.95rem" }}>
                            Loading orders...
                          </div>
                        </div>
                      </td>
                    </tr>
                  ) : ordersError && orders.length === 0 ? (
                    <tr>
                      <td colSpan={8} style={{ textAlign: "center", padding: "40px 20px" }}>
                        <div role="alert" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
                          <AlertTriangle size={26} style={{ color: "#b45309" }} />
                          <div style={{ fontWeight: 700, color: "#1e293b" }}>Unable to load orders</div>
                          <div style={{ color: "#64748b", fontSize: "0.88rem" }}>{ordersError}</div>
                          <button
                            type="button"
                            className={styles.actionBtn}
                            onClick={fetchAdminData}
                          >
                            Retry
                          </button>
                        </div>
                      </td>
                    </tr>
                  ) : orders.length === 0 ? (
                    <tr>
                      <td colSpan={8} style={{ textAlign: "center", padding: "56px 20px" }}>
                        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12 }}>
                          <div
                            style={{
                              width: 56,
                              height: 56,
                              borderRadius: "50%",
                              background: "#fdf2f8",
                              border: "1px solid #fce7f3",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              color: "#db2777",
                            }}
                          >
                            <Package size={28} />
                          </div>
                          <div>
                            <div style={{ fontWeight: 700, color: "#1e293b", fontSize: "1.05rem", marginBottom: 4 }}>
                              No orders found
                            </div>
                            <div style={{ color: "#64748b", fontSize: "0.88rem", maxWidth: 420, lineHeight: 1.5 }}>
                              There are currently no customer orders to display. New orders placed on the website will appear here in real time.
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    <>
                    {ordersError && (
                      <tr>
                        <td colSpan={8} role="alert" style={{ padding: "10px 14px", color: "#92400e", background: "#fffbeb" }}>
                          Could not refresh orders: {ordersError}
                        </td>
                      </tr>
                    )}
                    {orders.map((o) => (
                      <tr key={o.id}>
                        <td style={{ fontWeight: 700, color: "#831843" }}>#{o.id}</td>
                        <td>
                          <div style={{ fontWeight: 600 }}>{o.deliveryAddress?.senderName || o.customer_name}</div>
                          <div style={{ fontSize: "0.78rem", color: "#64748b" }}>
                            {o.customer_phone || o.deliveryAddress?.senderMobile || o.deliveryAddress?.receiverMobile || "—"}
                          </div>
                        </td>
                        <td>{o.deliveryAddress?.receiverName || o.deliveryAddress?.fullName || "—"}</td>
                        <td>
                          <div style={{ fontSize: "0.82rem" }}>
                            {o.deliveryAddress?.area || o.deliveryAddress?.city || "—"}, PIN: {o.deliveryAddress?.pinCode || o.deliveryAddress?.pin_code || "—"}
                          </div>
                        </td>
                        <td style={{ fontWeight: 700 }}>₹{o.final_amount}</td>
                        <td>
                          {(() => {
                            const rawStatus = (o.payment_status || "pending").toLowerCase().trim();
                            let bg = "#fef3c7";
                            let color = "#b45309";
                            let border = "1px solid #fde68a";
                            let dot = "#f59e0b";
                            let label = "Pending";

                            if (rawStatus === "paid" || rawStatus === "success") {
                              bg = "#dcfce7";
                              color = "#15803d";
                              border = "1px solid #bbf7d0";
                              dot = "#22c55e";
                              label = "Paid";
                            } else if (rawStatus === "failed" || rawStatus === "error") {
                              bg = "#fee2e2";
                              color = "#b91c1c";
                              border = "1px solid #fecaca";
                              dot = "#ef4444";
                              label = "Failed";
                            } else if (rawStatus === "unpaid") {
                              bg = "#f1f5f9";
                              color = "#475569";
                              border = "1px solid #cbd5e1";
                              dot = "#64748b";
                              label = "Unpaid";
                            } else if (rawStatus === "refunded") {
                              bg = "#f3e8ff";
                              color = "#7e22ce";
                              border = "1px solid #e9d5ff";
                              dot = "#a855f7";
                              label = "Refunded";
                            }

                            return (
                              <span
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: 6,
                                  padding: "4px 10px",
                                  borderRadius: 20,
                                  fontSize: "0.78rem",
                                  fontWeight: 700,
                                  letterSpacing: "0.02em",
                                  background: bg,
                                  color: color,
                                  border: border,
                                  userSelect: "none",
                                  cursor: "default",
                                }}
                                title={`Transaction verified payment status: ${label}`}
                              >
                                <span
                                  style={{
                                    width: 6,
                                    height: 6,
                                    borderRadius: "50%",
                                    backgroundColor: dot,
                                    display: "inline-block",
                                  }}
                                />
                                {label}
                              </span>
                            );
                          })()}
                        </td>
                        <td>
                          {(() => {
                            const paymentNorm = (o.payment_status || "pending").toLowerCase().trim();
                            const isPaymentFailed = paymentNorm === "failed";
                            const isPaymentVerified = paymentNorm === "paid" || paymentNorm === "success";

                            if (!isPaymentVerified) {
                              const blockedLabel = isPaymentFailed
                                ? "Payment Failed"
                                : paymentNorm === "pending"
                                  ? "Pending Payment"
                                  : "Payment Not Verified";
                              return (
                                <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                                  <span
                                    style={{
                                      display: "inline-flex",
                                      alignItems: "center",
                                      gap: 6,
                                      padding: "4px 8px",
                                      borderRadius: 6,
                                      fontSize: "0.78rem",
                                      fontWeight: 600,
                                      background: "#f8fafc",
                                      color: "#64748b",
                                      border: "1px solid #e2e8f0",
                                      cursor: "not-allowed",
                                      width: "fit-content",
                                    }}
                                    title={`Fulfillment locked: payment status is ${paymentNorm}.`}
                                  >
                                    <Lock size={12} style={{ color: "#94a3b8" }} />
                                    {blockedLabel}
                                  </span>
                                  <span style={{ fontSize: "0.70rem", color: isPaymentFailed ? "#b91c1c" : "#b45309", fontWeight: 500 }}>
                                    Locked until payment is verified · Current: {o.order_status || "pending"}
                                  </span>
                                </div>
                              );
                            }

                            return (
                              <select
                                className={styles.statusSelect}
                                value={o.order_status}
                                onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value)}
                              >
                                <option value="confirmed">Confirmed</option>
                                <option value="preparing">Floral Crafting (Preparing)</option>
                                <option value="out_for_delivery">Out for Delivery</option>
                                <option value="delivered">Delivered</option>
                                <option value="cancelled">Cancelled</option>
                              </select>
                            );
                          })()}
                        </td>
                        <td>
                          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                            <button
                              type="button"
                              className={styles.actionBtn}
                              style={{
                                backgroundColor: "#831843",
                                color: "#ffffff",
                                border: "1px solid #831843",
                                cursor: "pointer",
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 4,
                                padding: "6px 12px",
                                borderRadius: 6,
                                fontSize: "0.80rem",
                                fontWeight: 600,
                              }}
                              onClick={() => handleOpenOrderDetails(o.id)}
                            >
                              <Eye size={13} />
                              View Details
                            </button>
                            <a
                              href={`/track-order`}
                              className={styles.actionBtn}
                              target="_blank"
                              rel="noreferrer"
                            >
                              Track
                            </a>
                          </div>
                        </td>
                      </tr>
                    ))}
                    </>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: Products & Catalog Management */}
        {activeTab === "stock" && (
          <div className={styles.panelCard}>
            {/* Header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, flexWrap: "wrap", gap: 14 }}>
              <div>
                <h2 style={{ fontFamily: "var(--font-serif)", color: "#831843", fontSize: "1.45rem", margin: "0 0 4px" }}>
                  Product Catalog &amp; Inventory Management
                </h2>
                <p style={{ margin: 0, fontSize: "0.85rem", color: "#64748b" }}>
                  Add new items, upload high-res imagery to Cloudinary, edit pricing, manage stock, and publish to the storefront.
                </p>
              </div>

              <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                <button
                  type="button"
                  onClick={() => setIsCustomOptionsOpen(true)}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "10px 16px",
                    borderRadius: 10,
                    border: "1.5px solid #fbcfe8",
                    background: "#fdf2f8",
                    color: "#9d174d",
                    fontWeight: 700,
                    fontSize: "0.88rem",
                    cursor: "pointer",
                  }}
                >
                  <Sliders size={16} />
                  <span>Custom Options</span>
                </button>

                <button
                  type="button"
                  className={styles.primaryBtn}
                  onClick={handleOpenAddProduct}
                >
                  <Plus size={18} />
                  <span>Add New Product</span>
                </button>
              </div>
            </div>

            {/* Toast feedback */}
            {productActionMsg && (
              <div style={{ padding: "12px 18px", borderRadius: 10, background: "#ecfdf5", border: "1px solid #a7f3d0", color: "#065f46", fontWeight: 600, fontSize: "0.9rem", marginBottom: 18 }}>
                {productActionMsg}
              </div>
            )}
            {stockSaveMsg && (
              <div style={{ padding: "10px 16px", borderRadius: 10, background: "#ecfdf5", border: "1px solid #a7f3d0", color: "#065f46", fontWeight: 600, fontSize: "0.88rem", marginBottom: 16 }}>
                ✓ {stockSaveMsg}
              </div>
            )}

            {/* Filter & Search Toolbar */}
            <div className={styles.catalogToolbar}>
              <div className={styles.toolbarGroup}>
                <div style={{ position: "relative" }}>
                  <input
                    type="text"
                    placeholder="Search name, SKU, slug..."
                    className={styles.searchInput}
                    value={productSearch}
                    onChange={(e) => {
                      setProductSearch(e.target.value);
                      setProductPage(1);
                    }}
                  />
                </div>

                <select
                  className={styles.filterSelect}
                  value={productCategoryFilter}
                  onChange={(e) => {
                    setProductCategoryFilter(e.target.value);
                    setProductPage(1);
                  }}
                >
                  <option value="all">All Categories</option>
                  <option value="cat-flower-bouquet">Flower Bouquets</option>
                  <option value="cat-flower-basket">Flower Baskets</option>
                  <option value="cat-cakes">Cakes</option>
                  <option value="cat-table-decor">Table Decor</option>
                  <option value="cat-wreath">Wreaths</option>
                  <option value="cat-addons">Add-ons</option>
                  {categoriesList.filter((c: any) => !["cat-flower-bouquet", "cat-flower-basket", "cat-cakes", "cat-table-decor", "cat-wreath", "cat-wreaths", "cat-addons"].includes(c.id)).map((c: any) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>

                <select
                  className={styles.filterSelect}
                  value={productFlowerTypeFilter}
                  onChange={(e) => {
                    setProductFlowerTypeFilter(e.target.value);
                    setProductPage(1);
                  }}
                >
                  <option value="all">All Flower Types</option>
                  {flowerTypesList.map((ft: any) => (
                    <option key={ft.id} value={ft.id}>
                      {ft.name}
                    </option>
                  ))}
                </select>

                <select
                  className={styles.filterSelect}
                  value={productStatusFilter}
                  onChange={(e) => {
                    setProductStatusFilter(e.target.value);
                    setProductPage(1);
                  }}
                >
                  <option value="all">All Status</option>
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived</option>
                </select>

                <select
                  className={styles.filterSelect}
                  value={productStockFilter}
                  onChange={(e) => {
                    setProductStockFilter(e.target.value);
                    setProductPage(1);
                  }}
                >
                  <option value="all">All Stock Levels</option>
                  <option value="instock">In Stock (&gt; 0)</option>
                  <option value="low">Low Stock (≤ 10)</option>
                  <option value="out">Out of Stock (= 0)</option>
                </select>

                <select
                  className={styles.filterSelect}
                  value={productSort}
                  onChange={(e) => setProductSort(e.target.value)}
                >
                  <option value="newest">Sort: Newest Added</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="name_asc">Name: A to Z</option>
                  <option value="stock_asc">Stock: Low to High</option>
                </select>
              </div>

              <div style={{ fontSize: "0.85rem", color: "#64748b", fontWeight: 600 }}>
                Found {filteredProducts.length} product{filteredProducts.length !== 1 ? "s" : ""}
              </div>
            </div>

            {/* Products Table */}
            <div className={styles.tableResponsive}>
              <table className={styles.dataTable}>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedProducts.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ textAlign: "center", padding: "40px 20px", color: "#64748b" }}>
                        No products match the selected filters or search query.
                      </td>
                    </tr>
                  ) : (
                    paginatedProducts.map((p: any) => {
                      const currentVal =
                        stockChanges[p.slug] !== undefined ? stockChanges[p.slug] : p.stock;

                      let mainImg = p.image;
                      if (!mainImg && p.images) {
                        try {
                          mainImg = Array.isArray(p.images) ? p.images[0] : JSON.parse(p.images)[0];
                        } catch {
                          mainImg = typeof p.images === "string" ? p.images : "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647361/occasions/categories/categories-flower-bouquet.jpg";
                        }
                      }
                      if (!mainImg) mainImg = "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647361/occasions/categories/categories-flower-bouquet.jpg";

                      const isPublished = p.active === 1 || p.status === "published";

                      return (
                        <tr key={p.id}>
                          <td>
                            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                              <img
                                src={mainImg}
                                alt={p.name}
                                className={styles.productThumb}
                                onError={(e: any) => {
                                  e.currentTarget.onerror = null;
                                  e.currentTarget.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 24 24' fill='%23fdf2f8' stroke='%23db2777' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect width='100%25' height='100%25' fill='%23fdf2f8' rx='8'/%3E%3Cpath d='M12 3a4 4 0 0 0-4 4c0 2 4 6 4 6s4-4 4-6a4 4 0 0 0-4-4z' fill='%23fce7f3'/%3E%3Cpath d='M12 13v7' stroke='%23be185d'/%3E%3Cpath d='M9 17c1.5 0 3-1.5 3-1.5s1.5 1.5 3 1.5' stroke='%23be185d'/%3E%3C/svg%3E";
                                }}
                              />
                              <div>
                                <div style={{ fontWeight: 600, color: "#1e293b", fontSize: "0.92rem" }}>
                                  {p.name}
                                </div>
                                <div style={{ display: "flex", gap: 8, fontSize: "0.75rem", color: "#64748b", marginTop: 2 }}>
                                  <span>SKU: {p.sku || "—"}</span>
                                  <span>•</span>
                                  <a
                                    href={getProductStorefrontUrl(p)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{ fontFamily: "monospace", color: "#2563eb", textDecoration: "none" }}
                                    title="Open live storefront page in new tab"
                                    onMouseEnter={(e) => (e.currentTarget.style.textDecoration = "underline")}
                                    onMouseLeave={(e) => (e.currentTarget.style.textDecoration = "none")}
                                  >
                                    /{p.slug}
                                  </a>
                                </div>
                                {p.badge && (
                                  <span style={{ display: "inline-block", fontSize: "0.68rem", fontWeight: 700, background: "#fdf2f8", color: "#db2777", padding: "1px 6px", borderRadius: 4, marginTop: 3 }}>
                                    {p.badge}
                                  </span>
                                )}
                              </div>
                            </div>
                          </td>

                          <td>
                            <span style={{ display: "inline-block", padding: "4px 8px", borderRadius: 6, background: "#f1f5f9", fontSize: "0.8rem", color: "#334155", fontWeight: 600 }}>
                              {p.categoryLabel || p.category || "Bouquet"}
                            </span>
                            {p.flowerTypeLabel && p.flowerTypeLabel !== "Mixed Flowers" && (
                              <div style={{ fontSize: "0.72rem", color: "#64748b", fontWeight: 500, marginTop: 4 }}>
                                🌸 {p.flowerTypeLabel}
                              </div>
                            )}
                          </td>

                          <td>
                            <div style={{ fontWeight: 700, color: "#1e293b", fontSize: "0.92rem" }}>₹{p.price}</div>
                            {p.originalPrice && p.originalPrice > p.price && (
                              <div style={{ fontSize: "0.75rem", color: "#94a3b8", textDecoration: "line-through" }}>
                                ₹{p.originalPrice}
                              </div>
                            )}
                          </td>

                          <td>
                            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                              <input
                                type="number"
                                min="0"
                                className={styles.stockInput}
                                value={currentVal}
                                onChange={(e) =>
                                  setStockChanges({
                                    ...stockChanges,
                                    [p.slug]: Number(e.target.value),
                                  })
                                }
                              />
                              {stockChanges[p.slug] !== undefined && stockChanges[p.slug] !== p.stock && (
                                <button
                                  type="button"
                                  className={styles.actionBtn}
                                  onClick={() => handleSaveStock(p.slug, currentVal)}
                                  title="Save Stock"
                                >
                                  Save
                                </button>
                              )}
                            </div>
                            {currentVal <= 5 && (
                              <div style={{ fontSize: "0.7rem", color: "#dc2626", fontWeight: 700, marginTop: 2 }}>
                                Low Stock
                              </div>
                            )}
                          </td>

                          <td>
                            <button
                              type="button"
                              onClick={() => handleTogglePublishProduct(p)}
                              className={styles.statusBadge}
                              style={{
                                background: isPublished ? "#dcfce7" : p.status === "archived" ? "#f1f5f9" : "#fef3c7",
                                color: isPublished ? "#166534" : p.status === "archived" ? "#64748b" : "#92400e",
                                border: "none",
                                cursor: "pointer",
                                textTransform: "capitalize",
                              }}
                              title={isPublished ? "Click to Unpublish (Move to Draft)" : "Click to Publish to Storefront"}
                            >
                              {p.status || (isPublished ? "published" : "draft")}
                            </button>
                          </td>

                          <td>
                            <div className={styles.actionBtnGroup}>
                              <button
                                type="button"
                                className={styles.iconActionBtn}
                                onClick={() => handleOpenQuickView(p)}
                                title="Quick Preview"
                              >
                                <Eye size={14} />
                                <span>View</span>
                              </button>

                              <button
                                type="button"
                                className={styles.iconActionBtn}
                                onClick={() => handleOpenEditProduct(p)}
                                title="Edit Product"
                              >
                                <Edit size={14} />
                                <span>Edit</span>
                              </button>

                              <button
                                type="button"
                                className={styles.iconActionBtn}
                                onClick={() => handleDuplicateProduct(p.id || p.slug)}
                                title="Duplicate as Draft"
                              >
                                <Copy size={14} />
                              </button>

                              <button
                                type="button"
                                className={styles.iconActionBtn}
                                onClick={() => {
                                  const url = getProductStorefrontUrl(p);
                                  window.open(url, "_blank");
                                }}
                                title="Open Live Storefront Page in new tab"
                                style={{
                                  color: "#059669",
                                }}
                              >
                                <Globe size={14} />
                              </button>

                              <button
                                type="button"
                                className={`${styles.iconActionBtn} ${styles.deleteActionBtn}`}
                                onClick={() => handleOpenDelete(p)}
                                title="Remove / Archive Product"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {filteredProducts.length > productPageSize && (
              <div className={styles.paginationBar}>
                <div>
                  Showing {(productPage - 1) * productPageSize + 1} to{" "}
                  {Math.min(productPage * productPageSize, filteredProducts.length)} of {filteredProducts.length} items
                </div>

                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <button
                    type="button"
                    className={styles.pageBtn}
                    disabled={productPage === 1}
                    onClick={() => setProductPage((p) => Math.max(1, p - 1))}
                  >
                    Previous
                  </button>

                  <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "#1e293b", padding: "0 6px" }}>
                    Page {productPage} of {totalProductPages}
                  </span>

                  <button
                    type="button"
                    className={styles.pageBtn}
                    disabled={productPage >= totalProductPages}
                    onClick={() => setProductPage((p) => Math.min(totalProductPages, p + 1))}
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB: Customization Settings */}
        {activeTab === "customization" && (
          <div className={styles.panelCard}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, flexWrap: "wrap", gap: 12 }}>
              <div>
                <h2 style={{ fontFamily: "var(--font-serif)", color: "#831843", fontSize: "1.4rem", margin: "0 0 6px" }}>
                  Flower Customization Management
                </h2>
                <p style={{ color: "#64748b", fontSize: "0.88rem", margin: 0 }}>
                  Enable or disable customization for individual products, and configure bouquet sizes, wraps, ribbons, and decorative botanical fillers.
                </p>
              </div>

              <button
                type="button"
                className={styles.submitBtn}
                onClick={handleSaveCustomization}
                disabled={customSaving}
                style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "10px 22px" }}
              >
                <Sparkles size={16} />
                <span>{customSaving ? "Saving..." : "Save Customization Settings"}</span>
              </button>
            </div>

            {customSaveMsg && (
              <div style={{ padding: 14, borderRadius: 10, background: "#ecfdf5", border: "1px solid #a7f3d0", color: "#065f46", fontWeight: 600, marginBottom: 20 }}>
                ✓ {customSaveMsg}
              </div>
            )}

            {/* Category Filter Pills */}
            <div className={styles.customCatTabs}>
              {[
                { id: "all", label: "All Flower Types" },
                { id: "chrysanthemums", label: "Chrysanthemums" },
                { id: "roses", label: "Roses" },
                { id: "orchids", label: "Orchids" },
                { id: "gerberas", label: "Gerberas" },
                { id: "sunflowers", label: "Sunflowers" },
                { id: "carnations", label: "Carnations" },
                { id: "lilies", label: "Lilies" },
                { id: "gladiolus", label: "Gladiolus" },
                { id: "rajnigandha", label: "Rajnigandha" },
                { id: "heliconia", label: "Heliconia" },
              ].map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`${styles.customCatPill} ${customCatFilter === cat.id ? styles.customCatPillActive : ""}`}
                  onClick={() => setCustomCatFilter(cat.id)}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Product Customization Toggles Table */}
            <h3 style={{ margin: "20px 0 12px", color: "#831843", fontSize: "1.1rem" }}>
              Customizable Products ({
                products.filter((p) => {
                  if (customCatFilter === "all") return p.category_slug?.includes("flower") || p.category_id?.includes("flower") || p.name?.toLowerCase().includes("flower") || p.name?.toLowerCase().includes("rose") || p.name?.toLowerCase().includes("bouquet");
                  return (p.name + " " + (p.description || "")).toLowerCase().includes(customCatFilter.replace(/s$/, ""));
                }).length
              })
            </h3>

            <div className={styles.tableResponsive}>
              <table className={styles.dataTable}>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Base Price (₹)</th>
                    <th>Stock</th>
                    <th>Customization Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {products.filter((p) => {
                    if (customCatFilter === "all") return true;
                    const text = (p.name + " " + (p.description || "") + " " + (p.slug || "")).toLowerCase();
                    return text.includes(customCatFilter.replace(/s$/, ""));
                  }).length === 0 ? (
                    <tr>
                      <td colSpan={5} style={{ textAlign: "center", padding: "40px 20px", color: "#64748b" }}>
                        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
                          <Sliders size={26} style={{ color: "#db2777" }} />
                          <div style={{ fontWeight: 600, color: "#1e293b", fontSize: "0.95rem" }}>No products found</div>
                          <div style={{ fontSize: "0.85rem", color: "#64748b" }}>No products match the selected customization category filter.</div>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    products
                      .filter((p) => {
                        if (customCatFilter === "all") return true;
                        const text = (p.name + " " + (p.description || "") + " " + (p.slug || "")).toLowerCase();
                        return text.includes(customCatFilter.replace(/s$/, ""));
                      })
                      .slice(0, 40)
                      .map((p) => {
                        const disabledList: string[] = customConfig.disabledProductIds || [];
                        const isCustomizable = !disabledList.includes(p.id) && !disabledList.includes(p.slug);
                        return (
                          <tr key={p.id}>
                            <td>
                              <div style={{ fontWeight: 600, color: "#111827" }}>{p.name}</div>
                              <div style={{ fontSize: "0.76rem", color: "#64748b" }}>ID: {p.id}</div>
                            </td>
                            <td style={{ fontWeight: 700, color: "#be185d" }}>
                              ₹{p.price}
                            </td>
                            <td>{p.stock} in stock</td>
                            <td>
                              <span className={`${styles.statusBadge} ${isCustomizable ? styles.statusDelivered : styles.statusCancelled}`}>
                                {isCustomizable ? "Customization Enabled" : "Disabled"}
                              </span>
                            </td>
                            <td>
                              <button
                                type="button"
                                className={`${styles.toggleBtn} ${isCustomizable ? styles.toggleDisabled : styles.toggleEnabled}`}
                                onClick={() => handleToggleProductCustomizable(p.id)}
                              >
                                {isCustomizable ? "Disable" : "Enable"}
                              </button>
                            </td>
                          </tr>
                        );
                      })
                  )}
                </tbody>
              </table>
            </div>

            {/* Global Customization Charges Configuration */}
            <h3 style={{ margin: "36px 0 14px", color: "#831843", fontSize: "1.1rem" }}>
              Customization Options &amp; Extra Charges (₹)
            </h3>

            <div className={styles.customPriceGrid}>
              {/* Bouquet Sizes */}
              <div className={styles.customPriceCard}>
                <h4 style={{ margin: "0 0 10px", color: "#831843", fontSize: "0.95rem" }}>Bouquet Sizes</h4>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {customConfig.sizes?.map((size: any, idx: number) => (
                    <div key={size.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.85rem" }}>
                      <span>{size.name}</span>
                      <input
                        type="number"
                        min="0"
                        style={{ width: 80, padding: "4px 8px", borderRadius: 6, border: "1px solid #cbd5e1", textAlign: "right" }}
                        value={size.extraPrice}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setCustomConfig((prev: any) => {
                            const nextSizes = [...prev.sizes];
                            nextSizes[idx] = { ...nextSizes[idx], extraPrice: val };
                            return { ...prev, sizes: nextSizes };
                          });
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Wrapping Paper */}
              <div className={styles.customPriceCard}>
                <h4 style={{ margin: "0 0 10px", color: "#831843", fontSize: "0.95rem" }}>Luxury Wrapping Papers</h4>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {customConfig.wrappingPapers?.map((wrap: any, idx: number) => (
                    <div key={wrap.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.85rem" }}>
                      <span style={{ maxWidth: 140, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{wrap.name}</span>
                      <input
                        type="number"
                        min="0"
                        style={{ width: 80, padding: "4px 8px", borderRadius: 6, border: "1px solid #cbd5e1", textAlign: "right" }}
                        value={wrap.extraPrice}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setCustomConfig((prev: any) => {
                            const nextWraps = [...prev.wrappingPapers];
                            nextWraps[idx] = { ...nextWraps[idx], extraPrice: val };
                            return { ...prev, wrappingPapers: nextWraps };
                          });
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Ribbon Colors */}
              <div className={styles.customPriceCard}>
                <h4 style={{ margin: "0 0 10px", color: "#831843", fontSize: "0.95rem" }}>Satin Ribbon Accents</h4>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {customConfig.ribbonColors?.map((rib: any, idx: number) => (
                    <div key={rib.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.85rem" }}>
                      <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <span style={{ width: 12, height: 12, borderRadius: "50%", background: rib.colorCode, display: "inline-block" }} />
                        {rib.name.replace(" Ribbon", "")}
                      </span>
                      <input
                        type="number"
                        min="0"
                        style={{ width: 80, padding: "4px 8px", borderRadius: 6, border: "1px solid #cbd5e1", textAlign: "right" }}
                        value={rib.extraPrice}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setCustomConfig((prev: any) => {
                            const nextRib = [...prev.ribbonColors];
                            nextRib[idx] = { ...nextRib[idx], extraPrice: val };
                            return { ...prev, ribbonColors: nextRib };
                          });
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Botanical Decorations */}
              <div className={styles.customPriceCard}>
                <h4 style={{ margin: "0 0 10px", color: "#831843", fontSize: "0.95rem" }}>Botanical Fillers</h4>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {customConfig.decorations?.map((dec: any, idx: number) => (
                    <div key={dec.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.85rem" }}>
                      <span style={{ maxWidth: 140, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{dec.name.split(" (")[0]}</span>
                      <input
                        type="number"
                        min="0"
                        style={{ width: 80, padding: "4px 8px", borderRadius: 6, border: "1px solid #cbd5e1", textAlign: "right" }}
                        value={dec.extraPrice}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setCustomConfig((prev: any) => {
                            const nextDec = [...prev.decorations];
                            nextDec[idx] = { ...nextDec[idx], extraPrice: val };
                            return { ...prev, decorations: nextDec };
                          });
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: Coupons */}
        {activeTab === "coupons" && (
          <div className={styles.panelCard}>
            <h2 style={{ fontFamily: "var(--font-serif)", color: "#831843", fontSize: "1.3rem", margin: "0 0 16px" }}>
              Create New Promo Coupon
            </h2>

            {couponMsg && (
              <div style={{ padding: 12, borderRadius: 10, background: "#fdf2f8", color: "#be185d", fontWeight: 600, marginBottom: 16 }}>
                {couponMsg}
              </div>
            )}

            <form onSubmit={handleCreateCoupon}>
              <div className={styles.formRow}>
                <div className={styles.inputGroup}>
                  <label>Coupon Code</label>
                  <input
                    type="text"
                    className={styles.inputControl}
                    placeholder="e.g. FESTIVE20"
                    required
                    value={newCoupon.code}
                    onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })}
                  />
                </div>

                <div className={styles.inputGroup}>
                  <label>Discount Type</label>
                  <select
                    className={styles.inputControl}
                    value={newCoupon.discountType}
                    onChange={(e) => setNewCoupon({ ...newCoupon, discountType: e.target.value })}
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Amount (₹)</option>
                  </select>
                </div>

                <div className={styles.inputGroup}>
                  <label>Discount Value</label>
                  <input
                    type="number"
                    min="1"
                    className={styles.inputControl}
                    value={newCoupon.discountValue}
                    onChange={(e) => setNewCoupon({ ...newCoupon, discountValue: Number(e.target.value) })}
                    required
                  />
                </div>

                <div className={styles.inputGroup}>
                  <label>Min. Order Value (₹)</label>
                  <input
                    type="number"
                    min="0"
                    className={styles.inputControl}
                    value={newCoupon.minOrderValue}
                    onChange={(e) => setNewCoupon({ ...newCoupon, minOrderValue: Number(e.target.value) })}
                  />
                </div>

                <div className={styles.inputGroup}>
                  <label>Max. Discount (₹)</label>
                  <input
                    type="number"
                    min="0"
                    className={styles.inputControl}
                    value={newCoupon.maxDiscount}
                    onChange={(e) => setNewCoupon({ ...newCoupon, maxDiscount: Number(e.target.value) })}
                  />
                </div>
              </div>

              <button type="submit" className={styles.submitBtn}>
                Add Coupon Code
              </button>
            </form>

            <h3 style={{ margin: "32px 0 14px", color: "#831843" }}>Active Store Coupons</h3>
            <div className={styles.tableResponsive}>
              <table className={styles.dataTable}>
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Type</th>
                    <th>Value</th>
                    <th>Min. Order</th>
                    <th>Max. Discount</th>
                    <th>Status</th>
                    <th style={{ textAlign: "right" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {coupons.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ textAlign: "center", padding: "28px", color: "#64748b" }}>
                        No coupons created yet. Use the form above to add your first promo code.
                      </td>
                    </tr>
                  ) : (
                    coupons.map((c) => (
                      <tr key={c.id || c.code}>
                        <td style={{ fontWeight: 700, color: "#831843" }}>{c.code}</td>
                        <td style={{ textTransform: "capitalize" }}>{c.discount_type || c.type}</td>
                        <td>
                          {c.discount_type === "percentage" ? `${c.discount_value}%` : `₹${c.discount_value}`}
                        </td>
                        <td>₹{c.min_order_value || 0}</td>
                        <td>{c.max_discount ? `₹${c.max_discount}` : "No Limit"}</td>
                        <td>
                          <span className={styles.statusBadge} style={{ background: "#dcfce7", color: "#166534" }}>
                            Active
                          </span>
                        </td>
                        <td style={{ textAlign: "right" }}>
                          <button
                            type="button"
                            onClick={() => handleOpenDeleteCoupon(c)}
                            title={`Delete coupon ${c.code}`}
                            style={{
                              padding: "6px 12px",
                              borderRadius: 6,
                              border: "1px solid #fecaca",
                              background: "#fff",
                              color: "#dc2626",
                              fontSize: "0.8rem",
                              fontWeight: 600,
                              cursor: "pointer",
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 6,
                              transition: "all 0.15s ease",
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.background = "#fef2f2";
                              e.currentTarget.style.borderColor = "#f87171";
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.background = "#fff";
                              e.currentTarget.style.borderColor = "#fecaca";
                            }}
                          >
                            <Trash2 size={13} />
                            <span>Delete</span>
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: Delivery Settings */}
        {activeTab === "delivery" && (
          <DeliveryManager />
        )}

        {/* TAB 6: Categories */}
        {activeTab === "categories" && (
          <CategoryManager
            categories={categoriesList}
            onRefresh={fetchAdminData}
            onManageOrder={() => setActiveTab("category-order")}
          />
        )}

        {/* TAB: Category & Product Display Order */}
        {activeTab === "category-order" && (
          <CategoryOrderManager categories={categoriesList} products={products} onRefresh={fetchAdminData} />
        )}

        {/* TAB: Manage Flower Types */}
        {activeTab === "flower-types" && (
          <FlowerTypeManager onRefresh={fetchAdminData} />
        )}

        {/* TAB 7: Media Library */}
        {activeTab === "media" && (
          <MediaLibrary />
        )}

        {/* TAB 8: Store Branding */}
        {activeTab === "branding" && (
          <StoreBrandingManager />
        )}

        {activeTab === "contact" && (
          <ContactUsManager />
        )}

        {activeTab === "about" && (
          <AboutUsManager />
        )}

        {activeTab === "faq" && (
          <FaqManager />
        )}

        {activeTab === "privacy-policy" && (
          <LegalPageManager page="privacy-policy" />
        )}

        {activeTab === "terms-of-service" && (
          <LegalPageManager page="terms-of-service" />
        )}

        {/* TAB 9: Homepage CMS */}
        {activeTab === "homepage" && (
          <HomepageManager />
        )}

        {/* TAB: Highlights & Service Galleries */}
        {activeTab === "highlights" && (
          <HighlightManager onRefresh={fetchAdminData} />
        )}

        {/* TAB: Festive Email Campaigns */}
        {activeTab === "festive-campaigns" && (
          <FestiveCampaignManager />
        )}

        {activeTab === "push-notifications" && (
          <PushNotificationsManager />
        )}

        {/* TAB 5: Users */}
        {activeTab === "users" && (
          <div className={styles.panelCard}>
            <h2 style={{ fontFamily: "var(--font-serif)", color: "#831843", fontSize: "1.3rem", margin: "0 0 16px" }}>
              Registered Customer Accounts
            </h2>
            <div className={styles.tableResponsive}>
              <table className={styles.dataTable}>
                <thead>
                  <tr>
                    <th>User ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Role</th>
                    <th>Registered On</th>
                  </tr>
                </thead>
                <tbody>
                  {usersList.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ textAlign: "center", padding: "56px 20px" }}>
                        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12 }}>
                          <div
                            style={{
                              width: 56,
                              height: 56,
                              borderRadius: "50%",
                              background: "#fdf2f8",
                              border: "1px solid #fce7f3",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              color: "#db2777",
                            }}
                          >
                            <Users size={28} />
                          </div>
                          <div>
                            <div style={{ fontWeight: 700, color: "#1e293b", fontSize: "1.05rem", marginBottom: 4 }}>
                              No registered users found
                            </div>
                            <div style={{ color: "#64748b", fontSize: "0.88rem", maxWidth: 420, lineHeight: 1.5 }}>
                              Customer accounts created on the storefront will appear here.
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    usersList.map((u) => (
                      <tr key={u.id}>
                        <td style={{ fontSize: "0.8rem", color: "#64748b" }}>{u.id}</td>
                        <td style={{ fontWeight: 600 }}>{u.name}</td>
                        <td>{u.email}</td>
                        <td>{u.phone || "—"}</td>
                        <td>
                          <span
                            className={styles.statusBadge}
                            style={{
                              background: u.role === "admin" ? "#fce7f3" : "#f1f5f9",
                              color: u.role === "admin" ? "#be185d" : "#475569",
                            }}
                          >
                            {u.role}
                          </span>
                        </td>
                        <td>
                          {u.created_at ? new Date(u.created_at).toLocaleDateString("en-IN") : "—"}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
          </div>
        </div>

        {/* Modals for Product Management */}
        <ProductFormModal
          isOpen={isFormModalOpen}
          onClose={() => setIsFormModalOpen(false)}
          product={selectedProductForEdit}
          categories={categoriesList.length > 0 ? categoriesList : [
            { id: "cat-flower-bouquet", name: "Flower Bouquet", slug: "flower-bouquet" },
            { id: "cat-flower-basket", name: "Flower Basket", slug: "flower-basket" },
            { id: "cat-cakes", name: "Cakes", slug: "cakes" },
            { id: "cat-table-decor", name: "Table Decor", slug: "table-decor" },
            { id: "cat-wreath", name: "Wreath", slug: "wreath" },
            { id: "cat-addons", name: "Add-ons", slug: "addons" },
          ]}
          flowerTypes={flowerTypesList}
          onSave={handleCreateOrUpdateProduct}
          onCategoriesUpdated={fetchAdminData}
        />

        <DeleteConfirmModal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          product={selectedProductForDelete}
          onConfirm={handleConfirmDelete}
        />

        <ProductQuickViewModal
          isOpen={isQuickViewOpen}
          onClose={() => setIsQuickViewOpen(false)}
          product={selectedProductForQuickView}
          onEdit={handleOpenEditProduct}
          onDuplicate={handleDuplicateProduct}
        />

        <OrderDetailsModal
          isOpen={isOrderDetailsOpen}
          onClose={() => setIsOrderDetailsOpen(false)}
          orderId={selectedOrderIdForDetails}
          initialOrderData={orders.find((o) => o.id === selectedOrderIdForDetails)}
          onUpdateStatus={handleUpdateOrderStatus}
        />

        {/* Delete Confirmation Modal for Coupon */}
        {couponToDelete && (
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
              padding: 16,
            }}
          >
            <div
              style={{
                background: "#ffffff",
                borderRadius: 18,
                width: "100%",
                maxWidth: "460px",
                overflow: "hidden",
                boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.2)",
              }}
            >
              <div
                style={{
                  padding: "18px 24px",
                  borderBottom: "1px solid #fee2e2",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  background: "#fef2f2",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#991b1b", fontWeight: 700 }}>
                  <AlertTriangle size={20} />
                  <span>Delete Coupon Code</span>
                </div>
                <button
                  type="button"
                  onClick={() => setCouponToDelete(null)}
                  style={{ background: "transparent", border: "none", cursor: "pointer", color: "#991b1b" }}
                >
                  <X size={18} />
                </button>
              </div>

              <div style={{ padding: 24 }}>
                {couponDeleteError && (
                  <div
                    style={{
                      padding: "10px 14px",
                      borderRadius: 8,
                      background: "#fee2e2",
                      color: "#991b1b",
                      fontSize: "0.85rem",
                      marginBottom: 16,
                    }}
                  >
                    {couponDeleteError}
                  </div>
                )}

                <p style={{ margin: "0 0 14px", fontSize: "0.95rem", color: "#1e293b", lineHeight: 1.5 }}>
                  Are you sure you want to permanently delete promo coupon{" "}
                  <strong style={{ color: "#be185d", background: "#fdf2f8", padding: "2px 8px", borderRadius: 4, border: "1px solid #fce7f3" }}>
                    {couponToDelete.code}
                  </strong>
                  ?
                </p>

                <div
                  style={{
                    padding: "12px 14px",
                    borderRadius: 10,
                    background: "#f8fafc",
                    border: "1px solid #e2e8f0",
                    fontSize: "0.82rem",
                    color: "#475569",
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 8,
                  }}
                >
                  <div>
                    <span style={{ color: "#64748b" }}>Discount:</span>{" "}
                    <strong>
                      {couponToDelete.discount_type === "percentage" || couponToDelete.type === "percentage"
                        ? `${couponToDelete.discount_value}%`
                        : `₹${couponToDelete.discount_value}`}
                    </strong>
                  </div>
                  <div>
                    <span style={{ color: "#64748b" }}>Min. Order:</span>{" "}
                    <strong>₹{couponToDelete.min_order_value || 0}</strong>
                  </div>
                  <div>
                    <span style={{ color: "#64748b" }}>Max Discount:</span>{" "}
                    <strong>{couponToDelete.max_discount ? `₹${couponToDelete.max_discount}` : "No Limit"}</strong>
                  </div>
                  <div>
                    <span style={{ color: "#64748b" }}>Status:</span>{" "}
                    <strong style={{ color: "#166534" }}>Active</strong>
                  </div>
                </div>

                <p style={{ margin: "14px 0 0", fontSize: "0.8rem", color: "#ef4444" }}>
                  Customers will no longer be able to apply this discount at checkout once deleted.
                </p>
              </div>

              <div
                style={{
                  padding: "16px 24px",
                  borderTop: "1px solid #f1f5f9",
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: 10,
                  background: "#fafafa",
                }}
              >
                <button
                  type="button"
                  onClick={() => setCouponToDelete(null)}
                  disabled={deletingCoupon}
                  style={{
                    padding: "8px 16px",
                    borderRadius: 8,
                    border: "1px solid #cbd5e1",
                    background: "#fff",
                    color: "#475569",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  disabled={deletingCoupon}
                  onClick={handleConfirmDeleteCoupon}
                  style={{
                    padding: "8px 18px",
                    borderRadius: 8,
                    border: "none",
                    background: "#dc2626",
                    color: "#fff",
                    fontWeight: 700,
                    cursor: deletingCoupon ? "not-allowed" : "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <Trash2 size={14} />
                  <span>{deletingCoupon ? "Deleting..." : "Delete Coupon"}</span>
                </button>
              </div>
            </div>
          </div>
        )}
        <CategoryCustomOptionsModal
          isOpen={isCustomOptionsOpen}
          onClose={() => setIsCustomOptionsOpen(false)}
        />
      </main>

      <Footer />
    </div>
  );
}
