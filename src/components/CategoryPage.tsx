"use client";

import React, { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import styles from "./CategoryPage.module.css";
import ProductCard from "@/components/ProductCard";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Product } from "@/data/catalog";

const DEFAULT_FILTER_TABS: FilterTabItem[] = [
  { id: "all", label: "All Items" },
];

export interface FilterTabItem {
  id: string;
  label: string;
  description?: string;
  keywords?: string | string[];
}

interface CategoryPageProps {
  title?: string;
  description?: string;
  products: Product[];
  filterTabs?: FilterTabItem[];
  categorySlug?: string;
  initialFilterId?: string;
  initialSearch?: string;
  flowerCategory?: string;
  isError?: boolean;
}

export default function CategoryPage({
  title = "Flower Baskets",
  description,
  products,
  filterTabs,
  categorySlug,
  initialFilterId,
  initialSearch,
  flowerCategory,
  isError = false,
}: CategoryPageProps) {
  const sanitizeCategoryTabs = React.useCallback(
    (rawTabs: FilterTabItem[]) => {
      if (categorySlug === "flower-bouquets") {
        return rawTabs.filter((t) => t.id.toLowerCase() !== "birthday" && t.label.toLowerCase() !== "birthday");
      }
      if (categorySlug === "table-decor") {
        return [
          { id: "all", label: "All Items" },
          { id: "price-asc", label: "Price: Low to High" },
          { id: "price-desc", label: "Price: High to Low" },
        ];
      }
      return rawTabs;
    },
    [categorySlug]
  );

  const [tabs, setTabs] = useState<FilterTabItem[]>(() =>
    sanitizeCategoryTabs(filterTabs && filterTabs.length > 0 ? filterTabs : DEFAULT_FILTER_TABS)
  );

  useEffect(() => {
    if (filterTabs && filterTabs.length > 0) {
      setTabs(sanitizeCategoryTabs(filterTabs));
    }
  }, [filterTabs, sanitizeCategoryTabs]);

  const fetchClientTabs = React.useCallback(() => {
    if (!categorySlug) return;
    fetch(`/api/category-tabs?category=${encodeURIComponent(categorySlug)}&_t=${Date.now()}`, {
      cache: "no-store",
      headers: { "Cache-Control": "no-cache" },
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.success && Array.isArray(data.tabs) && data.tabs.length > 0) {
          setTabs(sanitizeCategoryTabs(data.tabs));
        }
      })
      .catch(() => {});
  }, [categorySlug, sanitizeCategoryTabs]);

  useEffect(() => {
    fetchClientTabs();
  }, [fetchClientTabs]);

  // Synchronize immediately if tabs are updated in the admin panel
  useEffect(() => {
    const handleTabsUpdated = () => {
      fetchClientTabs();
    };

    window.addEventListener("occasions:category-tabs-updated", handleTabsUpdated);
    const handleStorage = (e: StorageEvent) => {
      if (e.key === "occasions_tabs_updated") {
        fetchClientTabs();
      }
    };
    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("occasions:category-tabs-updated", handleTabsUpdated);
      window.removeEventListener("storage", handleStorage);
    };
  }, [fetchClientTabs]);

  const [activeFilterId, setActiveFilterId] = useState<string>(
    initialFilterId || tabs[0].id
  );
  const [searchParam, setSearchParam] = useState<string>(initialSearch || "");

  // Ensure active filter falls back cleanly if a previously selected tab was deleted
  useEffect(() => {
    if (tabs.length === 0) return;
    const exists = tabs.some((t) => t.id.toLowerCase() === activeFilterId.toLowerCase());
    if (!exists) {
      setActiveFilterId(tabs[0].id);
    }
  }, [tabs, activeFilterId]);

  // Sync tab with URL search parameter if present (e.g. /flower-bouquets?tab=roses or ?flower=roses or ?search=cake)
  useEffect(() => {
    if (typeof window !== "undefined") {
      const checkParams = () => {
        const params = new URLSearchParams(window.location.search);
        const q = params.get("search") || params.get("q") || params.get("query") || "";
        setSearchParam(q);

        const tabParam =
          params.get("tab") ||
          params.get("flower") ||
          params.get("type") ||
          params.get("occasion") ||
          params.get("category");
        if (tabParam) {
          const rawParam = tabParam.toLowerCase().trim();
          const cleanParam = rawParam.replace(/s$/, "").replace(/[-_]/g, " ");
          const found = tabs.find(
            (t) =>
              t.id.toLowerCase() === rawParam ||
              t.id.toLowerCase().replace(/s$/, "") === cleanParam ||
              t.label.toLowerCase() === rawParam ||
              t.label.toLowerCase().replace(/s$/, "") === cleanParam ||
              cleanParam.includes(t.id.toLowerCase()) ||
              rawParam.includes(t.id.toLowerCase())
          );
          if (found) {
            setActiveFilterId(found.id);
            return;
          } else {
            // Do not dynamically re-add removed or unknown tabs (e.g. ?tab=birthday on flower-bouquets)
            if (categorySlug === "flower-bouquets" && cleanParam === "birthday") {
              setActiveFilterId("all");
              return;
            }
            if (!categorySlug && rawParam !== "birthday") {
              const cleanLabel = rawParam
                .split(/[-_ ]+/)
                .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
                .join(" ");
              setTabs((prev) => {
                if (prev.some((t) => t.id.toLowerCase() === rawParam)) return prev;
                return [...prev, { id: rawParam, label: cleanLabel }];
              });
              setActiveFilterId(rawParam);
              return;
            }
            setActiveFilterId("all");
            return;
          }
        }

        // If search query matches a tab, auto-select it
        if (q) {
          const cleanQ = q.toLowerCase().trim();
          const foundBySearch = tabs.find(
            (t) =>
              t.id.toLowerCase() !== "all" &&
              (cleanQ === t.id.toLowerCase() ||
                cleanQ.includes(t.id.toLowerCase()) ||
                cleanQ === t.label.toLowerCase() ||
                cleanQ.includes(t.label.toLowerCase().replace(/ cakes?| flowers?/i, "").trim()))
          );
          if (foundBySearch) {
            setActiveFilterId(foundBySearch.id);
          }
        }
      };

      checkParams();
      window.addEventListener("popstate", checkParams);
      return () => window.removeEventListener("popstate", checkParams);
    }
  }, [tabs]);

  const handleTabClick = (tabId: string) => {
    setActiveFilterId(tabId);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (tabId === "all") {
        url.searchParams.delete("tab");
        url.searchParams.delete("flower");
      } else {
        url.searchParams.set("tab", tabId);
      }
      window.history.replaceState(null, "", url.toString());
    }
  };

  const visibleProducts = useMemo(() => {
    let list = products;
    if (searchParam.trim()) {
      const q = searchParam.toLowerCase().trim();
      const isBroadCategory =
        q === "cake" ||
        q === "cakes" ||
        q === "flower" ||
        q === "flowers" ||
        q === "bouquet" ||
        q === "bouquets" ||
        q === "basket" ||
        q === "baskets";
      if (!isBroadCategory) {
        const filtered = list.filter((p) => {
          const text = `${p.name} ${p.description ?? ""} ${p.category ?? ""} ${p.badge ?? ""} ${p.slug ?? ""}`.toLowerCase();
          return text.includes(q);
        });
        if (filtered.length > 0) {
          list = filtered;
        }
      }
    }

    const filteredList = (() => {
      if (activeFilterId === "all" || activeFilterId.toLowerCase() === "all items") {
        return list;
      }
      const f = activeFilterId.toLowerCase();
      if (f === "price-asc" || f === "price-low-to-high" || f === "price: low to high") {
        return [...list].sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0));
      }
      if (f === "price-desc" || f === "price-high-to-low" || f === "price: high to low") {
        return [...list].sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0));
      }
      if (f === "customize") {
        return list.filter((p) => p.customizable !== false);
      }

      // Match current tab configuration to extract match keywords
      const matchedTab = tabs.find(
        (t) =>
          t.id.toLowerCase() === f ||
          t.label.toLowerCase() === f ||
          t.id.toLowerCase().replace(/s$/, "") === f.replace(/s$/, "")
      );

      const tabKeywords = matchedTab?.keywords;
      const kwList: string[] = [];
      if (Array.isArray(tabKeywords)) {
        kwList.push(...tabKeywords);
      } else if (typeof tabKeywords === "string" && tabKeywords.trim()) {
        kwList.push(
          ...tabKeywords
            .split(",")
            .map((k) => k.trim().toLowerCase())
            .filter(Boolean)
        );
      }

      const knownTabKeys = new Set<string>(["all", "all-items", "all items"]);
      for (const t of tabs) {
        const tid = (t.id || "").toLowerCase().trim();
        const tlbl = (t.label || "").toLowerCase().trim();
        if (tid) {
          knownTabKeys.add(tid);
        }
        if (tlbl) {
          knownTabKeys.add(tlbl);
          knownTabKeys.add(tlbl.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""));
        }
      }

      return products.filter((p) => {
        const text = `${p.name} ${p.shortDescription ?? ""} ${p.description ?? ""} ${p.badge ?? ""}`.toLowerCase();

        // 0. Explicit product-to-category/tab assignments from Admin Panel
        if (Array.isArray(p.filterCategories) && p.filterCategories.length > 0) {
          const targetKeys = new Set<string>([f]);
          if (matchedTab?.id) targetKeys.add(matchedTab.id.toLowerCase().trim());
          if (matchedTab?.label) {
            const lbl = matchedTab.label.toLowerCase().trim();
            targetKeys.add(lbl);
            targetKeys.add(lbl.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""));
          }
          let assignedToKnownTab = false;
          let assignedMatch = false;
          for (const fc of p.filterCategories) {
            const normFc = String(fc || "").toLowerCase().trim();
            const slugFc = normFc.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
            if (knownTabKeys.has(normFc) || knownTabKeys.has(slugFc)) {
              assignedToKnownTab = true;
            }
            if (targetKeys.has(normFc) || targetKeys.has(slugFc)) {
              assignedMatch = true;
            }
          }
          if (assignedMatch) return true;
          if (assignedToKnownTab) return false;
        }

        if (f === "anniversary") {
          if (
            p.id === "cake-chocolate-amma" ||
            p.id === "cake-lavender-amma" ||
            p.id.includes("amma") ||
            p.name.toLowerCase().includes("birthday") ||
            (p.category === "cakes" && text.includes("birthday"))
          ) {
            return false;
          }
        }

        // 1. Dynamic Match Keywords: products matching any tab keyword display automatically
        if (kwList.length > 0) {
          // If the product has an explicit basketType, respect basket categorization
          if (p.basketType) {
            if ((f.includes("cane") || kwList.includes("cane")) && p.basketType !== "cane") return false;
            if ((f.includes("bamboo") || kwList.includes("bamboo")) && p.basketType !== "bamboo") return false;
            if ((f.includes("container") || kwList.includes("container")) && p.basketType !== "container") return false;
          }
          const cleanedTextForHeart = text.replace(/\bheartwarming\b|\bheartfelt\b/g, "");
          const matchesKeyword = kwList.some((kw) => {
            if (kw === "heart") {
              return /\bhearts?\b/i.test(cleanedTextForHeart) || cleanedTextForHeart.includes("heart-shaped");
            }
            return text.includes(kw);
          });
          if (matchesKeyword) return true;
        }

        if (f === "birthday" && categorySlug !== "flower-bouquets")
          return (
            p.id !== "bouquet-sunshine-orchids" &&
            !text.includes("sunshine & orchids") &&
            (text.includes("birthday") ||
              (p.badge && p.badge.toLowerCase().includes("birthday")))
          );
        if (f === "anniversary") {
          return (
            text.includes("anniversary") ||
            text.includes("wedding") ||
            text.includes("engaged") ||
            text.includes("romance") ||
            /\bhearts?\b/i.test(text.replace(/\bheartwarming\b|\bheartfelt\b/g, ""))
          );
        }
        if (f === "congratulations" || f === "congratulation" || f === "celebrate-success") {
          return (
            text.includes("congratulat") ||
            text.includes("achievement") ||
            text.includes("celebrat") ||
            text.includes("milestone") ||
            text.includes("sunshine") ||
            text.includes("radiant") ||
            text.includes("success") ||
            (p.badge && p.badge.toLowerCase().includes("congratulat"))
          );
        }
        if (f === "get-well-soon" || f === "get well soon" || f === "healing-blooms") {
          return (
            text.includes("get well") ||
            text.includes("recovery") ||
            text.includes("healing") ||
            text.includes("chamomile") ||
            text.includes("uplifting") ||
            text.includes("brighten") ||
            text.includes("cheer") ||
            (p.badge && p.badge.toLowerCase().includes("get well"))
          );
        }
        if (f === "condolences" || f === "condolence" || f === "sympathy" || f === "in-loving-memory") {
          return (
            text.includes("condolence") ||
            text.includes("sympathy") ||
            text.includes("tribute") ||
            text.includes("memory") ||
            text.includes("wreath") ||
            text.includes("serene") ||
            (p.badge && (p.badge.toLowerCase().includes("sympathy") || p.badge.toLowerCase().includes("tribute")))
          );
        }
        if (f === "best-wishes" || f === "best wishes" || f === "wishes-blessings") {
          return (
            text.includes("wishes") ||
            text.includes("blessing") ||
            text.includes("bliss") ||
            text.includes("joy") ||
            text.includes("cheer") ||
            text.includes("radiant") ||
            text.includes("optimism")
          );
        }
        if (f === "thank-you" || f === "thank you" || f === "with-gratitude") {
          return (
            text.includes("thank") ||
            text.includes("gratitude") ||
            text.includes("appreciation") ||
            text.includes("grace") ||
            text.includes("pastel") ||
            text.includes("delight")
          );
        }
        if (f === "chocolate")
          return (
            text.includes("chocolate") ||
            text.includes("truffle") ||
            text.includes("fudge") ||
            text.includes("cocoa")
          );
        if (f === "fruit")
          return (
            text.includes("fruit") ||
            text.includes("berry") ||
            text.includes("berries") ||
            text.includes("strawberr") ||
            text.includes("blueberr") ||
            text.includes("vanilla")
          );
        if (f === "roses" || f === "rose") {
          if (
            p.id === "bouquet-orchid-symphony" ||
            p.id === "bouquet-golden-blush" ||
            p.id === "bouquet-pink-roses-purple-orchids" ||
            p.id === "bouquet-orchid-fantasy" ||
            p.slug === "orchid-fantasy" ||
            text.includes("rajnigandha") ||
            text.includes("tuberose")
          ) {
            return false;
          }
          return /\brose(s)?\b/i.test(text);
        }
        if (f === "orchids" || f === "orchid") return text.includes("orchid");
        if (f === "lilies" || f === "lily") return /\b(lily|lilies|lilly|lilium|casablanca|stargazer)\b/i.test(text);
        if (f === "carnations" || f === "carnation") return text.includes("carnation");
        if (f === "tulips" || f === "tulip" || f === "pastel-tulips") return text.includes("tulip");
        if (f === "sunflowers" || f === "sunflower") return text.includes("sunflower");
        if (f === "jasmine" || f === "jasmines") return text.includes("jasmine");
        if (f === "gerberas" || f === "gerbera") return text.includes("gerbera");
        if (f === "peonies" || f === "peony") return text.includes("peon");
        if (f === "rajnigandha" || f === "tuberose") return text.includes("rajnigandha") || text.includes("tuberose");
        if (f === "heliconia" || f === "heliconias") return text.includes("heliconia");
        if (f === "gladiolus" || f === "gladioli") return text.includes("gladiol");
        if (f === "chrysanthemums" || f === "chrysanthemum") return text.includes("chrysanthemum");
        if (f === "bouquets" || f === "bouquet" || f === "flower-bouquets" || f === "flower bouquets") {
          return (
            !text.includes("basket") &&
            !text.includes("box") &&
            (text.includes("bouquet") ||
              text.includes("wrap") ||
              text.includes("bunch") ||
              text.includes("hand-tied") ||
              p.id.startsWith("bouquet-"))
          );
        }
        if (
          f === "baskets" ||
          f === "basket" ||
          f === "flower-baskets" ||
          f === "flower baskets" ||
          f === "handcrafted-baskets" ||
          f === "handcrafted baskets"
        ) {
          return (
            text.includes("basket") ||
            text.includes("box") ||
            text.includes("crate") ||
            p.id.startsWith("flower-basket-")
          );
        }
        if (
          f === "flowers-in-boxes" ||
          f === "flowers in boxes" ||
          f.includes("box") ||
          (matchedTab && matchedTab.label.toLowerCase().includes("box"))
        )
          return (
            text.includes("basket") ||
            text.includes("box") ||
            text.includes("crate")
          );
        if (
          f === "cane" ||
          f === "cane-basket" ||
          f === "flowers in cane basket" ||
          f === "flowers in cane baskets" ||
          f.includes("cane") ||
          (matchedTab && matchedTab.label.toLowerCase().includes("cane"))
        ) {
          if (p.basketType) return p.basketType === "cane";
          return (text.includes("cane") || text.includes("wicker")) && !text.includes("container") && p.id !== "flower-basket-9";
        }
        if (
          f === "bamboo" ||
          f === "bamboo-basket" ||
          f === "flowers in bamboo basket" ||
          f === "flowers in bamboo baskets" ||
          f.includes("bamboo") ||
          (matchedTab && matchedTab.label.toLowerCase().includes("bamboo"))
        ) {
          if (p.basketType) return p.basketType === "bamboo";
          return text.includes("bamboo") && !text.includes("cane") && !text.includes("wicker");
        }
        if (
          f === "container" ||
          f === "conatiner" ||
          f === "flowers in container" ||
          f === "flowers in conatiner" ||
          f.includes("container") ||
          f.includes("conatiner") ||
          (matchedTab && (matchedTab.label.toLowerCase().includes("container") || matchedTab.label.toLowerCase().includes("conatiner")))
        ) {
          if (p.basketType) return p.basketType === "container";
          return text.includes("container") || text.includes("conatiner") || p.id === "flower-basket-9";
        }
        if (f === "centerpiece")
          return text.includes("centerpiece") || text.includes("candelabra");
        if (f === "runner")
          return text.includes("runner") || text.includes("banquet");
        if (f === "wedding" || f === "wedding-blooms")
          return (
            text.includes("wedding") ||
            text.includes("bridal") ||
            text.includes("ceremony") ||
            text.includes("arch") ||
            text.includes("aisle")
          );
        if (f === "rustic")
          return text.includes("rustic") || text.includes("burlap") || text.includes("woven");
        if (f === "heart")
          return /\bheart\b/i.test(`${p.name} ${p.badge ?? ""} ${p.id} ${p.description ?? ""}`);
        if (f === "cross") {
          const crossCheck = `${p.name} ${p.badge ?? ""} ${p.id}`.toLowerCase();
          return /\bcross\b/i.test(crossCheck);
        }
        if (f === "circular") {
          const crossCheck = `${p.name} ${p.badge ?? ""} ${p.id}`.toLowerCase();
          if (/\bcross\b/i.test(crossCheck)) return false;
          const name = p.name.toLowerCase();
          const badge = (p.badge ?? "").toLowerCase();
          if (name.includes("dome") || name.includes("bouquet") || badge.includes("dome")) return false;
          return (
            name.includes("wreath") ||
            /\bring\b/i.test(name) ||
            /\bring\b/i.test(badge) ||
            badge.includes("circular") ||
            badge.includes("tribute")
          );
        }
        if (f === "easel") {
          const crossCheck = `${p.name} ${p.badge ?? ""} ${p.id}`.toLowerCase();
          if (/\bcross\b/i.test(crossCheck)) return false;
          const name = p.name.toLowerCase();
          const badge = (p.badge ?? "").toLowerCase();
          const desc = (p.description ?? "").toLowerCase();
          if (name.includes("wreath") && (badge.includes("ring") || badge.includes("circular"))) return false;
          return (
            name.includes("easel") ||
            name.includes("dome") ||
            name.includes("bouquet") ||
            badge.includes("dome") ||
            desc.includes("dome") ||
            desc.includes("standing easel") ||
            desc.includes("spherical dome")
          );
        }
        // Check tab label if not matched by id
        if (matchedTab && matchedTab.label) {
          const cleanLabel = matchedTab.label.toLowerCase().replace(/ cakes?| flowers?| arrangements?/i, "").trim();
          if (cleanLabel && text.includes(cleanLabel)) {
            return true;
          }
        }

        return text.includes(f);
      });
    })();

    // Strictly deduplicate by ID, normalized Name, and primary Image URL
    const seenIds = new Set<string>();
    const seenNames = new Set<string>();
    const seenImages = new Set<string>();

    return filteredList.filter((p) => {
      const idKey = (p.id || "").toLowerCase();
      const nameKey = (p.name || "").trim().toLowerCase();
      const imgKey = (p.image || "").trim().toLowerCase();

      if (seenIds.has(idKey)) return false;
      if (seenNames.has(nameKey)) return false;
      if (imgKey && seenImages.has(imgKey)) return false;

      seenIds.add(idKey);
      seenNames.add(nameKey);
      if (imgKey) seenImages.add(imgKey);
      return true;
    });
  }, [activeFilterId, products, searchParam, tabs]);

  return (
    <div className={styles.pageWrapper}>
      <Navbar />
      <main className={styles.mainContent}>
        {/* ================= HEADING ================= */}
        <header className={styles.pageHeader}>
          <h1 className={styles.pageTitle}>{title}</h1>
          {description ? (
            <p className={styles.pageSubtitle} style={{ whiteSpace: "pre-line" }}>
              {description}
            </p>
          ) : (
            <p className={styles.pageSubtitle}>
              Artisanal hand-woven baskets brimming with
              <br />
              fresh roses, peonies, baby&apos;s breath &amp; fragrant greenery.
            </p>
          )}
        </header>

        {/* ================= PINK PANEL ================= */}
        <section className={styles.categoryPanel}>
          {!(flowerCategory && products.length === 0) && (
            <div
              className={styles.filterTabsRow}
              role="tablist"
              aria-label="Filter products"
            >
              {tabs.map((tab) => {
                const isActive = tab.id === activeFilterId;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    title={tab.description || undefined}
                    className={`${styles.filterPill} ${isActive ? styles.filterPillActive : ""
                      }`}
                    onClick={() => handleTabClick(tab.id)}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          )}

          <div className={styles.gridContainer}>
            {isError ? (
              <div className={styles.flowerEmptyState} role="alert">
                <div className={styles.flowerErrorIconWrapper}>
                  <svg
                    width="38"
                    height="38"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#e11d48"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                </div>
                <h3 className={styles.flowerEmptyTitle}>Unable to Load Arrangements</h3>
                <p className={styles.flowerEmptyText}>
                  We encountered a temporary issue loading this collection. Please try refreshing or explore our other flower collections.
                </p>
                <div className={styles.emptyActionsRow}>
                  <button
                    type="button"
                    className={styles.exploreFlowersBtn}
                    onClick={() => window.location.reload()}
                  >
                    Retry
                  </button>
                  <Link href="/#shop-by-flowers" className={styles.secondaryExploreBtn}>
                    Explore Other Flowers
                  </Link>
                </div>
              </div>
            ) : visibleProducts.length > 0 ? (
              <div className={styles.productGrid}>
                {visibleProducts.map((product) => {
                  const isCustomizeTab = activeFilterId.toLowerCase() === "customize";
                  const catSlug = flowerCategory || (product.category === "flower" ? "chrysanthemums" : product.category);
                  const customizeLink = `/flowers/${catSlug}/customize/${product.id}`;
                  return (
                    <ProductCard
                      key={product.id}
                      product={product}
                      actionType={isCustomizeTab ? "customize" : "cart"}
                      customizeHref={customizeLink}
                      imageFit={title?.toLowerCase().includes("basket") ? "contain" : undefined}
                    />
                  );
                })}
              </div>
            ) : flowerCategory ? (
              <div className={styles.flowerEmptyState} role="status">

                <h3 className={styles.flowerEmptyTitle}>
                  {products.length === 0 ? "No Products Available" : "No Arrangements in this Style"}
                </h3>
                <p className={styles.flowerEmptyText}>
                  {products.length === 0
                    ? "We're currently preparing beautiful arrangements for this flower collection. Please explore our other collections."
                    : "We're currently preparing arrangements for this specific style. Please explore our other arrangements or browse all blooms."}
                </p>
                <div className={styles.emptyActionsRow}>
                  {products.length > 0 && activeFilterId !== "all" && (
                    <button
                      type="button"
                      className={styles.exploreFlowersBtn}
                      onClick={() => handleTabClick("all")}
                    >
                      View All Arrangements
                    </button>
                  )}
                  <Link
                    href="/#shop-by-flowers"
                    className={
                      products.length > 0 && activeFilterId !== "all"
                        ? styles.secondaryExploreBtn
                        : styles.exploreFlowersBtn
                    }
                  >
                    Explore Other Flowers
                  </Link>
                </div>
              </div>
            ) : (
              <p className={styles.emptyState}>
                No products in this category yet.
              </p>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}