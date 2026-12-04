"use client";

import React, { useState, useEffect, useCallback } from "react";
import { X, Plus, Trash2, Check, AlertCircle, Sparkles } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useScrollLock } from "@/lib/scrollLock";
import {
  AllCustomOptionsConfig,
  CategoryKey,
  FlowerCustomOption,
  CakeWeightOption,
  slugifyOptionKey,
} from "@/lib/customOptions";

interface CategoryCustomOptionsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CATEGORY_TABS: Array<{ key: CategoryKey; label: string }> = [
  { key: "flower-bouquet", label: "Flower Bouquet" },
  { key: "flower-basket", label: "Flower Basket" },
  { key: "table-decor", label: "Table Décor" },
  { key: "cakes", label: "Cakes" },
];

export default function CategoryCustomOptionsModal({
  isOpen,
  onClose,
}: CategoryCustomOptionsModalProps) {
  const { getAuthHeaders } = useAuth();
  useScrollLock(isOpen);

  const [activeCat, setActiveCat] = useState<CategoryKey>("flower-bouquet");
  const [config, setConfig] = useState<AllCustomOptionsConfig | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Add flower inline form state
  const [newFlowerName, setNewFlowerName] = useState("");
  const [newFlowerPrice, setNewFlowerPrice] = useState<string>("60");
  const [newFlowerMin, setNewFlowerMin] = useState<string>("3");
  const [newFlowerMax, setNewFlowerMax] = useState<string>("100");

  // Add cake weight inline form state
  const [newWeightLabel, setNewWeightLabel] = useState("");
  const [newWeightPrice, setNewWeightPrice] = useState<string>("");
  const [newWeightMult, setNewWeightMult] = useState<string>("1");

  const loadConfig = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/custom-options?_t=${Date.now()}`, {
        credentials: "include",
        cache: "no-store",
        headers: { "Cache-Control": "no-cache", ...getAuthHeaders() },
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to load custom options");
      }
      setConfig(data.options);
    } catch (err: any) {
      setError(err?.message || "Could not load custom options configuration");
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders]);

  useEffect(() => {
    if (isOpen) {
      setSuccessMsg(null);
      setError(null);
      loadConfig();
    }
  }, [isOpen, loadConfig]);

  if (!isOpen) return null;

  const handleSaveCategory = async (catKey: CategoryKey) => {
    if (!config) return;
    setSaving(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const res = await fetch("/api/admin/custom-options", {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() },
        body: JSON.stringify({
          categoryKey: catKey,
          config: config[catKey],
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to save configuration");
      }
      setConfig((prev) =>
        prev ? { ...prev, [catKey]: data.config } : prev
      );
      setSuccessMsg(
        `Saved ${
          CATEGORY_TABS.find((t) => t.key === catKey)?.label || catKey
        } custom options.`
      );
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("occasions:custom-options-updated"));
      }
    } catch (err: any) {
      setError(err?.message || "Failed to save custom options");
    } finally {
      setSaving(false);
    }
  };

  const handleAddFlower = (catKey: "flower-bouquet" | "flower-basket") => {
    if (!config) return;
    const cleanName = newFlowerName.trim();
    if (!cleanName) {
      setError("Please enter a flower name.");
      return;
    }
    const slug = slugifyOptionKey(cleanName);
    const existing = config[catKey].flowers || [];
    if (
      existing.some(
        (f) => f.slug === slug || f.name.toLowerCase() === cleanName.toLowerCase()
      )
    ) {
      setError(`Flower "${cleanName}" already exists in this category.`);
      return;
    }

    const priceNum = Number(newFlowerPrice);
    if (isNaN(priceNum) || priceNum < 0) {
      setError("Please enter a valid price per flower.");
      return;
    }
    const minNum = Math.max(1, Math.round(Number(newFlowerMin) || 3));
    const maxNum = Math.max(minNum, Math.round(Number(newFlowerMax) || 100));

    const prefix = catKey === "flower-basket" ? "bsk" : "flw";
    const newItem: FlowerCustomOption = {
      id: `${prefix}-${slug}`,
      name: cleanName,
      slug,
      pricePerFlower: Math.round(priceNum),
      minQty: minNum,
      maxQty: maxNum,
      active: true,
      displayOrder: existing.length + 1,
    };

    setConfig((prev) =>
      prev
        ? {
            ...prev,
            [catKey]: {
              ...prev[catKey],
              flowers: [...existing, newItem],
            },
          }
        : prev
    );
    setNewFlowerName("");
    setNewFlowerPrice("60");
    setNewFlowerMin("3");
    setNewFlowerMax("100");
    setError(null);
  };

  const handleAddWeight = () => {
    if (!config) return;
    const cleanLabel = newWeightLabel.trim();
    if (!cleanLabel) {
      setError("Please enter a weight label (e.g. 3 kg).");
      return;
    }
    const id = slugifyOptionKey(cleanLabel);
    const existing = config.cakes.weights || [];
    if (
      existing.some(
        (w) => w.id === id || w.label.toLowerCase() === cleanLabel.toLowerCase()
      )
    ) {
      setError(`Weight "${cleanLabel}" already exists.`);
      return;
    }

    const fixedPrice =
      newWeightPrice.trim() !== "" ? Number(newWeightPrice) : null;
    if (fixedPrice !== null && (isNaN(fixedPrice) || fixedPrice < 0)) {
      setError("Fixed price must be 0 or greater.");
      return;
    }

    const mult =
      newWeightMult.trim() !== "" ? Number(newWeightMult) : fixedPrice === null ? 1 : null;
    if (mult !== null && (isNaN(mult) || mult <= 0)) {
      setError("Price multiplier must be greater than 0.");
      return;
    }

    const newWeight: CakeWeightOption = {
      id,
      label: cleanLabel,
      price: fixedPrice !== null ? Math.round(fixedPrice) : null,
      priceMultiplier: mult,
      active: true,
      isDefault: existing.length === 0,
      displayOrder: existing.length + 1,
    };

    setConfig((prev) =>
      prev
        ? {
            ...prev,
            cakes: {
              ...prev.cakes,
              weights: [...existing, newWeight],
            },
          }
        : prev
    );
    setNewWeightLabel("");
    setNewWeightPrice("");
    setNewWeightMult("1");
    setError(null);
  };

  const renderFlowerConfigEditor = (catKey: "flower-bouquet" | "flower-basket") => {
    if (!config) return null;
    const catCfg = config[catKey];
    const flowers = catCfg.flowers || [];

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
            background: "#fdf2f8",
            border: "1px solid #fbcfe8",
            borderRadius: 10,
            padding: "12px 14px",
          }}
        >
          <div style={{ fontSize: "0.84rem", color: "#831843", fontWeight: 600 }}>
            Independent{" "}
            {catKey === "flower-bouquet" ? "Flower Bouquet" : "Flower Basket"}{" "}
            flower catalog ({flowers.filter((f) => f.active).length} active of{" "}
            {flowers.length})
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <label style={{ fontSize: "0.78rem", color: "#475569", fontWeight: 600 }}>
              Default Min:
              <input
                type="number"
                min={1}
                value={catCfg.defaultMinQty}
                onChange={(e) => {
                  const val = Math.max(1, Number(e.target.value) || 1);
                  setConfig((prev) =>
                    prev
                      ? { ...prev, [catKey]: { ...prev[catKey], defaultMinQty: val } }
                      : prev
                  );
                }}
                style={{
                  width: 60,
                  marginLeft: 6,
                  padding: "4px 6px",
                  borderRadius: 6,
                  border: "1px solid #cbd5e1",
                }}
              />
            </label>
            <label style={{ fontSize: "0.78rem", color: "#475569", fontWeight: 600 }}>
              Default Max:
              <input
                type="number"
                min={1}
                value={catCfg.defaultMaxQty}
                onChange={(e) => {
                  const val = Math.max(1, Number(e.target.value) || 100);
                  setConfig((prev) =>
                    prev
                      ? { ...prev, [catKey]: { ...prev[catKey], defaultMaxQty: val } }
                      : prev
                  );
                }}
                style={{
                  width: 68,
                  marginLeft: 6,
                  padding: "4px 6px",
                  borderRadius: 6,
                  border: "1px solid #cbd5e1",
                }}
              />
            </label>
          </div>
        </div>

        {/* Add New Flower Bar */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1.6fr 0.9fr 0.7fr 0.7fr auto",
            gap: 8,
            alignItems: "end",
            background: "#f8fafc",
            padding: 12,
            borderRadius: 10,
            border: "1px solid #e2e8f0",
          }}
        >
          <div>
            <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 600, color: "#475569", marginBottom: 4 }}>
              New Flower Name
            </label>
            <input
              type="text"
              placeholder="e.g. Peony"
              value={newFlowerName}
              onChange={(e) => setNewFlowerName(e.target.value)}
              style={{ width: "100%", padding: "7px 10px", borderRadius: 7, border: "1px solid #cbd5e1", fontSize: "0.86rem" }}
            />
          </div>
          <div>
            <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 600, color: "#475569", marginBottom: 4 }}>
              Price / Flower (₹)
            </label>
            <input
              type="number"
              min={0}
              value={newFlowerPrice}
              onChange={(e) => setNewFlowerPrice(e.target.value)}
              style={{ width: "100%", padding: "7px 10px", borderRadius: 7, border: "1px solid #cbd5e1", fontSize: "0.86rem" }}
            />
          </div>
          <div>
            <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 600, color: "#475569", marginBottom: 4 }}>
              Min Qty
            </label>
            <input
              type="number"
              min={1}
              value={newFlowerMin}
              onChange={(e) => setNewFlowerMin(e.target.value)}
              style={{ width: "100%", padding: "7px 10px", borderRadius: 7, border: "1px solid #cbd5e1", fontSize: "0.86rem" }}
            />
          </div>
          <div>
            <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 600, color: "#475569", marginBottom: 4 }}>
              Max Qty
            </label>
            <input
              type="number"
              min={1}
              value={newFlowerMax}
              onChange={(e) => setNewFlowerMax(e.target.value)}
              style={{ width: "100%", padding: "7px 10px", borderRadius: 7, border: "1px solid #cbd5e1", fontSize: "0.86rem" }}
            />
          </div>
          <button
            type="button"
            onClick={() => handleAddFlower(catKey)}
            style={{
              padding: "8px 14px",
              borderRadius: 8,
              border: "none",
              background: "#db2777",
              color: "#fff",
              fontWeight: 700,
              fontSize: "0.82rem",
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
            }}
          >
            <Plus size={14} />
            <span>Add</span>
          </button>
        </div>

        {/* Flower Options List */}
        <div style={{ overflowX: "auto", border: "1px solid #e2e8f0", borderRadius: 10 }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem" }}>
            <thead>
              <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0", textAlign: "left" }}>
                <th style={{ padding: "10px 12px" }}>Flower Type</th>
                <th style={{ padding: "10px 12px" }}>Price / Flower (₹)</th>
                <th style={{ padding: "10px 12px" }}>Min Qty</th>
                <th style={{ padding: "10px 12px" }}>Max Qty</th>
                <th style={{ padding: "10px 12px" }}>Status</th>
                <th style={{ padding: "10px 12px", textAlign: "right" }}>Delete</th>
              </tr>
            </thead>
            <tbody>
              {flowers.map((flower, idx) => (
                <tr key={flower.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                  <td style={{ padding: "8px 12px" }}>
                    <input
                      type="text"
                      value={flower.name}
                      onChange={(e) => {
                        const val = e.target.value;
                        setConfig((prev) => {
                          if (!prev) return prev;
                          const next = [...prev[catKey].flowers];
                          next[idx] = { ...next[idx], name: val };
                          return { ...prev, [catKey]: { ...prev[catKey], flowers: next } };
                        });
                      }}
                      style={{ width: "100%", padding: "6px 8px", borderRadius: 6, border: "1px solid #cbd5e1" }}
                    />
                  </td>
                  <td style={{ padding: "8px 12px" }}>
                    <input
                      type="number"
                      min={0}
                      value={flower.pricePerFlower}
                      onChange={(e) => {
                        const val = Math.max(0, Number(e.target.value) || 0);
                        setConfig((prev) => {
                          if (!prev) return prev;
                          const next = [...prev[catKey].flowers];
                          next[idx] = { ...next[idx], pricePerFlower: val };
                          return { ...prev, [catKey]: { ...prev[catKey], flowers: next } };
                        });
                      }}
                      style={{ width: 90, padding: "6px 8px", borderRadius: 6, border: "1px solid #cbd5e1" }}
                    />
                  </td>
                  <td style={{ padding: "8px 12px" }}>
                    <input
                      type="number"
                      min={1}
                      value={flower.minQty}
                      onChange={(e) => {
                        const val = Math.max(1, Number(e.target.value) || 1);
                        setConfig((prev) => {
                          if (!prev) return prev;
                          const next = [...prev[catKey].flowers];
                          next[idx] = { ...next[idx], minQty: val };
                          return { ...prev, [catKey]: { ...prev[catKey], flowers: next } };
                        });
                      }}
                      style={{ width: 70, padding: "6px 8px", borderRadius: 6, border: "1px solid #cbd5e1" }}
                    />
                  </td>
                  <td style={{ padding: "8px 12px" }}>
                    <input
                      type="number"
                      min={1}
                      value={flower.maxQty}
                      onChange={(e) => {
                        const val = Math.max(1, Number(e.target.value) || 100);
                        setConfig((prev) => {
                          if (!prev) return prev;
                          const next = [...prev[catKey].flowers];
                          next[idx] = { ...next[idx], maxQty: val };
                          return { ...prev, [catKey]: { ...prev[catKey], flowers: next } };
                        });
                      }}
                      style={{ width: 78, padding: "6px 8px", borderRadius: 6, border: "1px solid #cbd5e1" }}
                    />
                  </td>
                  <td style={{ padding: "8px 12px" }}>
                    <button
                      type="button"
                      onClick={() => {
                        setConfig((prev) => {
                          if (!prev) return prev;
                          const next = [...prev[catKey].flowers];
                          next[idx] = { ...next[idx], active: !next[idx].active };
                          return { ...prev, [catKey]: { ...prev[catKey], flowers: next } };
                        });
                      }}
                      style={{
                        padding: "5px 10px",
                        borderRadius: 999,
                        border: "none",
                        fontWeight: 700,
                        fontSize: "0.75rem",
                        cursor: "pointer",
                        background: flower.active ? "#dcfce7" : "#f1f5f9",
                        color: flower.active ? "#166534" : "#64748b",
                      }}
                    >
                      {flower.active ? "Active" : "Disabled"}
                    </button>
                  </td>
                  <td style={{ padding: "8px 12px", textAlign: "right" }}>
                    <button
                      type="button"
                      onClick={() => {
                        setConfig((prev) => {
                          if (!prev) return prev;
                          const next = prev[catKey].flowers.filter((_, i) => i !== idx);
                          return { ...prev, [catKey]: { ...prev[catKey], flowers: next } };
                        });
                      }}
                      style={{
                        padding: "6px 8px",
                        borderRadius: 6,
                        border: "1px solid #fee2e2",
                        background: "#fff1f2",
                        color: "#e11d48",
                        cursor: "pointer",
                      }}
                      title="Delete flower option"
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderTableDecorEditor = () => {
    if (!config) return null;
    const td = config["table-decor"];
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ background: "#fdf2f8", border: "1px solid #fbcfe8", borderRadius: 10, padding: 14 }}>
          <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", fontWeight: 700, color: "#831843" }}>
            <input
              type="checkbox"
              checked={td.active}
              onChange={(e) =>
                setConfig((prev) =>
                  prev ? { ...prev, "table-decor": { ...prev["table-decor"], active: e.target.checked } } : prev
                )
              }
              style={{ width: 17, height: 17 }}
            />
            <span>Enable Custom Option for Table Décor Products</span>
          </label>
          <p style={{ margin: "6px 0 0 27px", fontSize: "0.8rem", color: "#64748b" }}>
            When enabled, customers selecting Custom on Table Décor configure units with dynamic unit-price × quantity calculation. Individual products can still override these defaults inside Edit Product.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 14 }}>
          <div>
            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#475569", marginBottom: 6 }}>
              Default Custom Price / Unit (₹)
            </label>
            <input
              type="number"
              min={0}
              placeholder="Leave blank to use product price"
              value={td.customPricePerUnit ?? ""}
              onChange={(e) => {
                const raw = e.target.value;
                const val = raw.trim() === "" ? null : Math.max(0, Number(raw) || 0);
                setConfig((prev) =>
                  prev
                    ? { ...prev, "table-decor": { ...prev["table-decor"], customPricePerUnit: val } }
                    : prev
                );
              }}
              style={{ width: "100%", padding: "9px 12px", borderRadius: 8, border: "1px solid #cbd5e1" }}
            />
          </div>
          <div>
            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#475569", marginBottom: 6 }}>
              Default Minimum Units
            </label>
            <input
              type="number"
              min={1}
              value={td.minQty}
              onChange={(e) => {
                const val = Math.max(1, Math.round(Number(e.target.value) || 6));
                setConfig((prev) =>
                  prev
                    ? { ...prev, "table-decor": { ...prev["table-decor"], minQty: val } }
                    : prev
                );
              }}
              style={{ width: "100%", padding: "9px 12px", borderRadius: 8, border: "1px solid #cbd5e1" }}
            />
          </div>
          <div>
            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#475569", marginBottom: 6 }}>
              Default Maximum Units
            </label>
            <input
              type="number"
              min={1}
              value={td.maxQty}
              onChange={(e) => {
                const val = Math.max(1, Math.round(Number(e.target.value) || 500));
                setConfig((prev) =>
                  prev
                    ? { ...prev, "table-decor": { ...prev["table-decor"], maxQty: val } }
                    : prev
                );
              }}
              style={{ width: "100%", padding: "9px 12px", borderRadius: 8, border: "1px solid #cbd5e1" }}
            />
          </div>
        </div>
      </div>
    );
  };

  const renderCakeWeightsEditor = () => {
    if (!config) return null;
    const weights = config.cakes.weights || [];

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ background: "#fff7ed", border: "1px solid #fed7aa", borderRadius: 10, padding: "11px 14px", fontSize: "0.82rem", color: "#9a3412" }}>
          Configure default weight options across all Cakes (or configure exact per-cake prices inside each Cake product&apos;s Edit form). Leave <strong>Fixed Price</strong> blank to derive from the cake&apos;s base price × Multiplier.
        </div>

        {/* Add New Weight Row */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1.4fr 1fr 1fr auto",
            gap: 8,
            alignItems: "end",
            background: "#f8fafc",
            padding: 12,
            borderRadius: 10,
            border: "1px solid #e2e8f0",
          }}
        >
          <div>
            <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 600, color: "#475569", marginBottom: 4 }}>
              Weight Label
            </label>
            <input
              type="text"
              placeholder="e.g. 3 kg"
              value={newWeightLabel}
              onChange={(e) => setNewWeightLabel(e.target.value)}
              style={{ width: "100%", padding: "7px 10px", borderRadius: 7, border: "1px solid #cbd5e1", fontSize: "0.86rem" }}
            />
          </div>
          <div>
            <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 600, color: "#475569", marginBottom: 4 }}>
              Fixed Price (₹, Optional)
            </label>
            <input
              type="number"
              min={0}
              placeholder="Auto"
              value={newWeightPrice}
              onChange={(e) => setNewWeightPrice(e.target.value)}
              style={{ width: "100%", padding: "7px 10px", borderRadius: 7, border: "1px solid #cbd5e1", fontSize: "0.86rem" }}
            />
          </div>
          <div>
            <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 600, color: "#475569", marginBottom: 4 }}>
              Multiplier (if Auto)
            </label>
            <input
              type="number"
              min={0.1}
              step="0.05"
              value={newWeightMult}
              onChange={(e) => setNewWeightMult(e.target.value)}
              style={{ width: "100%", padding: "7px 10px", borderRadius: 7, border: "1px solid #cbd5e1", fontSize: "0.86rem" }}
            />
          </div>
          <button
            type="button"
            onClick={handleAddWeight}
            style={{
              padding: "8px 14px",
              borderRadius: 8,
              border: "none",
              background: "#db2777",
              color: "#fff",
              fontWeight: 700,
              fontSize: "0.82rem",
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
            }}
          >
            <Plus size={14} />
            <span>Add</span>
          </button>
        </div>

        <div style={{ overflowX: "auto", border: "1px solid #e2e8f0", borderRadius: 10 }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem" }}>
            <thead>
              <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0", textAlign: "left" }}>
                <th style={{ padding: "10px 12px" }}>Weight Label</th>
                <th style={{ padding: "10px 12px" }}>Fixed Price (₹)</th>
                <th style={{ padding: "10px 12px" }}>Multiplier</th>
                <th style={{ padding: "10px 12px" }}>Default</th>
                <th style={{ padding: "10px 12px" }}>Status</th>
                <th style={{ padding: "10px 12px", textAlign: "right" }}>Delete</th>
              </tr>
            </thead>
            <tbody>
              {weights.map((w, idx) => (
                <tr key={w.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                  <td style={{ padding: "8px 12px" }}>
                    <input
                      type="text"
                      value={w.label}
                      onChange={(e) => {
                        const val = e.target.value;
                        setConfig((prev) => {
                          if (!prev) return prev;
                          const next = [...prev.cakes.weights];
                          next[idx] = { ...next[idx], label: val };
                          return { ...prev, cakes: { ...prev.cakes, weights: next } };
                        });
                      }}
                      style={{ width: "100%", padding: "6px 8px", borderRadius: 6, border: "1px solid #cbd5e1" }}
                    />
                  </td>
                  <td style={{ padding: "8px 12px" }}>
                    <input
                      type="number"
                      min={0}
                      placeholder="Auto"
                      value={w.price ?? ""}
                      onChange={(e) => {
                        const raw = e.target.value;
                        const val = raw.trim() === "" ? null : Math.max(0, Number(raw) || 0);
                        setConfig((prev) => {
                          if (!prev) return prev;
                          const next = [...prev.cakes.weights];
                          next[idx] = { ...next[idx], price: val };
                          return { ...prev, cakes: { ...prev.cakes, weights: next } };
                        });
                      }}
                      style={{ width: 95, padding: "6px 8px", borderRadius: 6, border: "1px solid #cbd5e1" }}
                    />
                  </td>
                  <td style={{ padding: "8px 12px" }}>
                    <input
                      type="number"
                      min={0.1}
                      step="0.05"
                      value={w.priceMultiplier ?? 1}
                      onChange={(e) => {
                        const val = Math.max(0.1, Number(e.target.value) || 1);
                        setConfig((prev) => {
                          if (!prev) return prev;
                          const next = [...prev.cakes.weights];
                          next[idx] = { ...next[idx], priceMultiplier: val };
                          return { ...prev, cakes: { ...prev.cakes, weights: next } };
                        });
                      }}
                      style={{ width: 80, padding: "6px 8px", borderRadius: 6, border: "1px solid #cbd5e1" }}
                    />
                  </td>
                  <td style={{ padding: "8px 12px" }}>
                    <input
                      type="radio"
                      name="defaultCakeWeightCat"
                      checked={Boolean(w.isDefault)}
                      onChange={() => {
                        setConfig((prev) => {
                          if (!prev) return prev;
                          const next = prev.cakes.weights.map((item, i) => ({
                            ...item,
                            isDefault: i === idx,
                          }));
                          return { ...prev, cakes: { ...prev.cakes, weights: next } };
                        });
                      }}
                    />
                  </td>
                  <td style={{ padding: "8px 12px" }}>
                    <button
                      type="button"
                      onClick={() => {
                        setConfig((prev) => {
                          if (!prev) return prev;
                          const next = [...prev.cakes.weights];
                          next[idx] = { ...next[idx], active: !next[idx].active };
                          return { ...prev, cakes: { ...prev.cakes, weights: next } };
                        });
                      }}
                      style={{
                        padding: "5px 10px",
                        borderRadius: 999,
                        border: "none",
                        fontWeight: 700,
                        fontSize: "0.75rem",
                        cursor: "pointer",
                        background: w.active ? "#dcfce7" : "#f1f5f9",
                        color: w.active ? "#166534" : "#64748b",
                      }}
                    >
                      {w.active ? "Active" : "Disabled"}
                    </button>
                  </td>
                  <td style={{ padding: "8px 12px", textAlign: "right" }}>
                    <button
                      type="button"
                      onClick={() => {
                        setConfig((prev) => {
                          if (!prev) return prev;
                          const next = prev.cakes.weights.filter((_, i) => i !== idx);
                          return { ...prev, cakes: { ...prev.cakes, weights: next } };
                        });
                      }}
                      style={{
                        padding: "6px 8px",
                        borderRadius: 6,
                        border: "1px solid #fee2e2",
                        background: "#fff1f2",
                        color: "#e11d48",
                        cursor: "pointer",
                      }}
                      title="Delete weight option"
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1100,
        background: "rgba(15, 23, 42, 0.55)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 880,
          maxHeight: "90vh",
          background: "#fff",
          borderRadius: 18,
          boxShadow: "0 24px 60px rgba(0, 0, 0, 0.25)",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: "18px 24px",
            borderBottom: "1px solid #f1f5f9",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontSize: "1.2rem", fontWeight: 700, color: "#831843", display: "flex", alignItems: "center", gap: 8 }}>
              <Sparkles size={18} color="#db2777" />
              <span>Category Custom Options Management</span>
            </h2>
            <p style={{ margin: "4px 0 0", fontSize: "0.82rem", color: "#64748b" }}>
              Configure flowers, per-unit pricing, quantity rules, and cake weight prices dynamically for all four categories.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: "#f1f5f9",
              border: "none",
              borderRadius: "50%",
              width: 34,
              height: 34,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              color: "#475569",
            }}
            aria-label="Close Custom Options Modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Category Tabs */}
        <div style={{ display: "flex", gap: 8, padding: "12px 24px", background: "#fafafa", borderBottom: "1px solid #f1f5f9", flexWrap: "wrap" }}>
          {CATEGORY_TABS.map((t) => {
            const isActive = activeCat === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => {
                  setActiveCat(t.key);
                  setError(null);
                  setSuccessMsg(null);
                }}
                style={{
                  padding: "8px 16px",
                  borderRadius: 999,
                  border: isActive ? "1.5px solid #db2777" : "1px solid #cbd5e1",
                  background: isActive ? "#db2777" : "#fff",
                  color: isActive ? "#fff" : "#334155",
                  fontWeight: 700,
                  fontSize: "0.84rem",
                  cursor: "pointer",
                }}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div style={{ padding: "20px 24px", overflowY: "auto", flex: 1 }}>
          {error && (
            <div style={{ padding: "10px 14px", borderRadius: 8, background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", fontSize: "0.85rem", fontWeight: 600, marginBottom: 14, display: "flex", alignItems: "center", gap: 8 }}>
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}
          {successMsg && (
            <div style={{ padding: "10px 14px", borderRadius: 8, background: "#ecfdf5", border: "1px solid #a7f3d0", color: "#065f46", fontSize: "0.85rem", fontWeight: 600, marginBottom: 14, display: "flex", alignItems: "center", gap: 8 }}>
              <Check size={16} />
              <span>{successMsg}</span>
            </div>
          )}

          {loading ? (
            <div style={{ padding: 40, textAlign: "center", color: "#64748b" }}>
              Loading custom options configuration...
            </div>
          ) : activeCat === "flower-bouquet" ? (
            renderFlowerConfigEditor("flower-bouquet")
          ) : activeCat === "flower-basket" ? (
            renderFlowerConfigEditor("flower-basket")
          ) : activeCat === "table-decor" ? (
            renderTableDecorEditor()
          ) : (
            renderCakeWeightsEditor()
          )}
        </div>

        {/* Footer */}
        <div
          style={{
            padding: "14px 24px",
            borderTop: "1px solid #f1f5f9",
            background: "#fafafa",
            display: "flex",
            justifyContent: "flex-end",
            gap: 10,
          }}
        >
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: "9px 18px",
              borderRadius: 8,
              border: "1px solid #cbd5e1",
              background: "#fff",
              color: "#475569",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Close
          </button>
          <button
            type="button"
            disabled={saving || loading || !config}
            onClick={() => handleSaveCategory(activeCat)}
            style={{
              padding: "9px 22px",
              borderRadius: 8,
              border: "none",
              background: "#db2777",
              color: "#fff",
              fontWeight: 700,
              cursor: saving ? "not-allowed" : "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            <Check size={16} />
            <span>
              {saving
                ? "Saving..."
                : `Save ${CATEGORY_TABS.find((t) => t.key === activeCat)?.label} Options`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
