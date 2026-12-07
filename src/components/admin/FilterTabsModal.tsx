"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  X,
  Plus,
  Edit2,
  Trash2,
  ArrowUp,
  ArrowDown,
  Check,
  AlertCircle,
  Loader2,
  Tag,
  Sparkles,
  HelpCircle,
  Layers,
} from "lucide-react";
import { useScrollLock } from "@/lib/scrollLock";
import { useAuth } from "@/context/AuthContext";

export interface FilterTabRecord {
  id: string;
  category_id: string;
  category_slug: string;
  label: string;
  tab_id: string;
  description?: string | null;
  keywords: string | null;
  display_order: number;
  active: number;
}

interface FilterTabsModalProps {
  category: { id: string; name: string; slug: string } | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdated?: () => void;
}

export default function FilterTabsModal({
  category,
  isOpen,
  onClose,
  onUpdated,
}: FilterTabsModalProps) {
  useScrollLock(isOpen);
  const { getAuthHeaders } = useAuth();

  const [tabs, setTabs] = useState<FilterTabRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ text: string; isError?: boolean } | null>(null);

  // Form states (for creating or editing)
  const [isEditing, setIsEditing] = useState(false);
  const [editingTabId, setEditingTabId] = useState<string | null>(null);
  const [formLabel, setFormLabel] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formKeywords, setFormKeywords] = useState("");

  const showToast = (text: string, isError = false) => {
    setToast({ text, isError });
    setTimeout(() => setToast(null), 3500);
  };

  const notifyStorefrontSync = () => {
    if (typeof window !== "undefined") {
      try {
        window.dispatchEvent(
          new CustomEvent("occasions:category-tabs-updated", {
            detail: { categorySlug: category?.slug },
          })
        );
        localStorage.setItem("occasions_tabs_updated", Date.now().toString());
      } catch {}
    }
  };

  const fetchTabs = useCallback(async () => {
    if (!category) return;
    setLoading(true);
    try {
      const res = await fetch(
        `/api/admin/category-tabs?category=${encodeURIComponent(category.slug)}&category_id=${encodeURIComponent(category.id)}&_t=${Date.now()}`,
        {
          cache: "no-store",
          credentials: "include",
          headers: { "Cache-Control": "no-cache", ...getAuthHeaders() },
        }
      );
      const data = await res.json();
      if (data.success) {
        setTabs(data.tabs || []);
      } else {
        showToast(data.error || "Failed to load tabs", true);
      }
    } catch {
      showToast("Error loading category tabs", true);
    } finally {
      setLoading(false);
    }
  }, [category]);

  useEffect(() => {
    if (isOpen && category) {
      fetchTabs();
      setIsEditing(false);
      setEditingTabId(null);
      setFormLabel("");
      setFormDescription("");
      setFormKeywords("");
    }
  }, [isOpen, category, fetchTabs]);

  const handleOpenCreate = () => {
    setIsEditing(false);
    setEditingTabId(null);
    setFormLabel("");
    setFormDescription("");
    setFormKeywords("");
  };

  const handleOpenEdit = (tab: FilterTabRecord) => {
    setIsEditing(true);
    setEditingTabId(tab.id);
    setFormLabel(tab.label);
    setFormDescription(tab.description || "");
    setFormKeywords(tab.keywords || "");
  };

  const handleSaveTab = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!category || !formLabel.trim()) {
      showToast("Tab label is required", true);
      return;
    }

    const cleanLabel = formLabel.trim();
    const isDuplicate = tabs.some(
      (t) =>
        t.id !== editingTabId &&
        t.label.trim().toLowerCase() === cleanLabel.toLowerCase()
    );
    if (isDuplicate) {
      showToast(`Category "${cleanLabel}" already exists`, true);
      return;
    }

    setSaving(true);
    try {
      if (isEditing && editingTabId) {
        // Update existing tab
        const res = await fetch("/api/admin/category-tabs", {
          method: "PUT",
          credentials: "include",
          headers: { "Content-Type": "application/json", ...getAuthHeaders() },
          body: JSON.stringify({
            id: editingTabId,
            label: cleanLabel,
            description: formDescription.trim(),
            keywords: formKeywords.trim(),
          }),
        });
        const data = await res.json();
        if (data.success) {
          showToast(`Subcategory "${cleanLabel}" updated successfully!`);
          setIsEditing(false);
          setEditingTabId(null);
          setFormLabel("");
          setFormDescription("");
          setFormKeywords("");
          fetchTabs();
          notifyStorefrontSync();
          onUpdated?.();
        } else {
          showToast(data.error || "Failed to update subcategory", true);
        }
      } else {
        // Create new tab
        const res = await fetch("/api/admin/category-tabs", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json", ...getAuthHeaders() },
          body: JSON.stringify({
            category_id: category.id,
            category_slug: category.slug,
            label: cleanLabel,
            description: formDescription.trim(),
            keywords: formKeywords.trim(),
            display_order: tabs.length + 1,
          }),
        });
        const data = await res.json();
        if (data.success) {
          showToast(`Subcategory "${cleanLabel}" added successfully!`);
          setFormLabel("");
          setFormDescription("");
          setFormKeywords("");
          fetchTabs();
          notifyStorefrontSync();
          onUpdated?.();
        } else {
          showToast(data.error || "Failed to add subcategory", true);
        }
      }
    } catch {
      showToast("Network error saving tab", true);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteTab = async (tab: FilterTabRecord) => {
    if (tab.tab_id === "all") {
      showToast("Cannot delete the default 'All Items' tab", true);
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete subcategory "${tab.label}"?\n\nAssociated products will NOT be deleted and will remain safely under "${category?.name || "this category"}".`
    );
    if (!confirmed) return;

    try {
      const res = await fetch(`/api/admin/category-tabs?id=${encodeURIComponent(tab.id)}`, {
        method: "DELETE",
        credentials: "include",
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Tab "${tab.label}" deleted`);
        fetchTabs();
        notifyStorefrontSync();
        onUpdated?.();
      } else {
        showToast(data.error || "Failed to delete tab", true);
      }
    } catch {
      showToast("Error deleting tab", true);
    }
  };

  const handleMoveOrder = async (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= tabs.length) return;

    const newTabs = [...tabs];
    const [moved] = newTabs.splice(index, 1);
    newTabs.splice(targetIndex, 0, moved);

    // Reassign display_order
    const updated = newTabs.map((t, i) => ({
      ...t,
      display_order: i + 1,
    }));
    setTabs(updated);

    try {
      await fetch("/api/admin/category-tabs", {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() },
        body: JSON.stringify({
          category_slug: category?.slug,
          tabs: updated.map((t) => ({ id: t.id, display_order: t.display_order })),
        }),
      });
      notifyStorefrontSync();
      onUpdated?.();
    } catch {
      showToast("Failed to save reordering", true);
      fetchTabs();
    }
  };

  if (!isOpen || !category) return null;

  const storefrontSlug =
    category.slug === "flower-bouquet"
      ? "flower-bouquets"
      : category.slug === "flower-basket"
      ? "flower-baskets"
      : category.slug === "wreath"
      ? "wreaths"
      : category.slug;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1000,
        backgroundColor: "rgba(0,0,0,0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
      }}
    >
      <div
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 20,
          width: "100%",
          maxWidth: 720,
          maxHeight: "90vh",
          display: "flex",
          flexDirection: "column",
          boxShadow: "0 20px 60px rgba(0,0,0,0.25)",
          overflow: "hidden",
        }}
      >
        {/* Toast */}
        {toast && (
          <div
            style={{
              position: "absolute",
              top: 16,
              right: 16,
              zIndex: 1010,
              backgroundColor: toast.isError ? "#EF4444" : "#10B981",
              color: "#FFFFFF",
              padding: "10px 18px",
              borderRadius: 10,
              boxShadow: "0 4px 14px rgba(0,0,0,0.15)",
              fontSize: 13,
              fontWeight: 600,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            {toast.isError ? <AlertCircle size={16} /> : <Check size={16} />}
            <span>{toast.text}</span>
          </div>
        )}

        {/* Modal Header */}
        <div
          style={{
            padding: "20px 24px",
            borderBottom: "1px solid #E5E7EB",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            backgroundColor: "#FFFFFF",
          }}
        >
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Layers size={20} color="#DB2777" />
              <h3 style={{ fontSize: 18, fontWeight: 800, color: "#111827", margin: 0 }}>
                Manage Filter Tabs: {category.name}
              </h3>
            </div>
            <p style={{ fontSize: 13, color: "#6B7280", margin: "4px 0 0" }}>
              Add, edit, or reorder the pill buttons shown on the{" "}
              <a
                href={`/${storefrontSlug}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "#DB2777", fontWeight: 700, textDecoration: "none" }}
                title="Open storefront page in new tab"
              >
                /{storefrontSlug} ↗
              </a>{" "}
              page.
            </p>
          </div>

          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "#9CA3AF",
              padding: 4,
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Storefront Live Preview Card */}
        <div
          style={{
            backgroundColor: "#FDF2F8",
            borderBottom: "1px solid #FCE7F3",
            padding: "16px 24px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
            <Sparkles size={14} color="#BE185D" />
            <span style={{ fontSize: 11, fontWeight: 700, color: "#BE185D", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Live Storefront Preview
            </span>
          </div>

          <div
            style={{
              backgroundColor: "#FFF1F2",
              padding: "12px 16px",
              borderRadius: 14,
              border: "1px solid #FECDD3",
              display: "flex",
              flexWrap: "wrap",
              gap: 8,
              alignItems: "center",
            }}
          >
            {tabs.length > 0 ? (
              tabs.map((tab, idx) => (
                <span
                  key={tab.id}
                  style={{
                    display: "inline-block",
                    padding: "6px 16px",
                    borderRadius: 20,
                    fontSize: 13,
                    fontWeight: 600,
                    backgroundColor: idx === 0 ? "#DB2777" : "#FFFFFF",
                    color: idx === 0 ? "#FFFFFF" : "#374151",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
                  }}
                >
                  {tab.label}
                </span>
              ))
            ) : (
              <span style={{ fontSize: 12, color: "#9CA3AF", fontStyle: "italic" }}>
                No filter tabs to preview. Add tabs below to preview them live.
              </span>
            )}
          </div>
        </div>

        {/* Modal Body: Tabs List & Add Form */}
        <div style={{ flex: 1, overflowY: "auto", padding: "20px 24px" }}>
          {/* Create or Edit Form */}
          <form
            onSubmit={handleSaveTab}
            style={{
              backgroundColor: "#F9FAFB",
              border: "1px solid #E5E7EB",
              borderRadius: 14,
              padding: 16,
              marginBottom: 20,
            }}
          >
            <div style={{ fontSize: 14, fontWeight: 700, color: "#111827", marginBottom: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span>{isEditing ? `Edit Tab: "${formLabel}"` : "+ Add New Filter Tab"}</span>
              {isEditing && (
                <button
                  type="button"
                  onClick={handleOpenCreate}
                  style={{
                    background: "none",
                    border: "none",
                    color: "#6B7280",
                    fontSize: 12,
                    cursor: "pointer",
                    textDecoration: "underline",
                  }}
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1.2fr auto", gap: 12, alignItems: "end" }}>
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#374151", marginBottom: 5 }}>
                  Subcategory Name *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Lilies / Birthday Cake"
                  value={formLabel}
                  onChange={(e) => setFormLabel(e.target.value)}
                  required
                  style={{
                    width: "100%",
                    padding: "8px 12px",
                    borderRadius: 8,
                    border: "1px solid #D1D5DB",
                    fontSize: 13,
                  }}
                />
              </div>

              <div>
                <label style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, fontWeight: 700, color: "#374151", marginBottom: 5 }}>
                  <span>Match Keywords</span>
                  <span title="Comma-separated words. Products with these words in their name or description will be filtered into this tab.">
                    <HelpCircle size={13} color="#9CA3AF" />
                  </span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. fruit, berry, strawberry, vanilla"
                  value={formKeywords}
                  onChange={(e) => setFormKeywords(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "8px 12px",
                    borderRadius: 8,
                    border: "1px solid #D1D5DB",
                    fontSize: 13,
                  }}
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                style={{
                  backgroundColor: "#DB2777",
                  color: "#FFFFFF",
                  border: "none",
                  padding: "9px 18px",
                  borderRadius: 8,
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  height: 38,
                }}
              >
                {saving ? <Loader2 size={15} className="animate-spin" /> : isEditing ? <Check size={15} /> : <Plus size={15} />}
                <span>{saving ? "Saving..." : isEditing ? "Update" : "Add Tab"}</span>
              </button>
            </div>
            <div style={{ marginTop: 10 }}>
              <input
                type="text"
                placeholder="Subcategory description (optional)"
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                style={{
                  width: "100%",
                  padding: "8px 12px",
                  borderRadius: 8,
                  border: "1px solid #D1D5DB",
                  fontSize: 13,
                  boxSizing: "border-box",
                }}
              />
            </div>
            <p style={{ fontSize: 11, color: "#6B7280", margin: "8px 0 0" }}>
              Tip: Products containing any of the match keywords in their name or description will automatically display when a customer clicks this pill.
            </p>
          </form>

          {/* Current Tabs Table */}
          <div style={{ border: "1px solid #E5E7EB", borderRadius: 12, overflow: "hidden" }}>
            <div
              style={{
                backgroundColor: "#F9FAFB",
                padding: "10px 16px",
                borderBottom: "1px solid #E5E7EB",
                fontSize: 12,
                fontWeight: 700,
                color: "#6B7280",
                display: "grid",
                gridTemplateColumns: "50px 1fr 1.5fr 80px 90px",
                alignItems: "center",
              }}
            >
              <span>Order</span>
              <span>Tab Label</span>
              <span>Keywords</span>
              <span style={{ textAlign: "center" }}>Reorder</span>
              <span style={{ textAlign: "right" }}>Actions</span>
            </div>

            {loading ? (
              <div style={{ padding: "40px 20px", textAlign: "center", color: "#6B7280" }}>
                <Loader2 size={20} className="animate-spin" style={{ margin: "0 auto 8px" }} />
                <div style={{ fontSize: 13 }}>Loading filter tabs...</div>
              </div>
            ) : tabs.length === 0 ? (
              <div style={{ padding: "40px 20px", textAlign: "center", color: "#6B7280", fontSize: 13 }}>
                No filter tabs configured yet. Add your first tab above!
              </div>
            ) : (
              <div>
                {tabs.map((tab, idx) => {
                  const isAllTab = tab.tab_id === "all";

                  return (
                    <div
                      key={tab.id}
                      style={{
                        padding: "12px 16px",
                        borderBottom: idx === tabs.length - 1 ? "none" : "1px solid #F3F4F6",
                        display: "grid",
                        gridTemplateColumns: "50px 1fr 1.5fr 80px 90px",
                        alignItems: "center",
                        backgroundColor: editingTabId === tab.id ? "#FDF2F8" : "#FFFFFF",
                        transition: "background-color 0.15s ease",
                      }}
                    >
                      <span style={{ fontSize: 12, fontWeight: 700, color: "#9CA3AF" }}>
                        #{idx + 1}
                      </span>

                      <div>
                        <span style={{ fontWeight: 700, color: "#111827", fontSize: 13 }}>
                          {tab.label}
                        </span>
                        {isAllTab && (
                          <span style={{ marginLeft: 6, fontSize: 10, backgroundColor: "#E0E7FF", color: "#3730A3", padding: "1px 6px", borderRadius: 4, fontWeight: 700 }}>
                            Default
                          </span>
                        )}
                        {tab.description && (
                          <div style={{ fontSize: 11, color: "#6B7280", marginTop: 2 }}>
                            {tab.description}
                          </div>
                        )}
                      </div>

                      <div style={{ fontSize: 12, color: "#4B5563" }}>
                        {tab.keywords ? (
                          <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                            {tab.keywords.split(",").map((k, ki) => (
                              <span
                                key={ki}
                                style={{
                                  backgroundColor: "#F3F4F6",
                                  padding: "2px 6px",
                                  borderRadius: 4,
                                  fontSize: 11,
                                  color: "#374151",
                                }}
                              >
                                {k.trim()}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span style={{ color: "#9CA3AF", fontStyle: "italic" }}>
                            {isAllTab ? "Shows all products" : "Matches tab label"}
                          </span>
                        )}
                      </div>

                      <div style={{ display: "flex", justifyContent: "center", gap: 2 }}>
                        <button
                          type="button"
                          onClick={() => handleMoveOrder(idx, "up")}
                          disabled={idx === 0}
                          title="Move Up"
                          style={{
                            background: "none",
                            border: "1px solid #E5E7EB",
                            borderRadius: 4,
                            padding: 3,
                            cursor: idx === 0 ? "not-allowed" : "pointer",
                            color: idx === 0 ? "#D1D5DB" : "#4B5563",
                          }}
                        >
                          <ArrowUp size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveOrder(idx, "down")}
                          disabled={idx === tabs.length - 1}
                          title="Move Down"
                          style={{
                            background: "none",
                            border: "1px solid #E5E7EB",
                            borderRadius: 4,
                            padding: 3,
                            cursor: idx === tabs.length - 1 ? "not-allowed" : "pointer",
                            color: idx === tabs.length - 1 ? "#D1D5DB" : "#4B5563",
                          }}
                        >
                          <ArrowDown size={13} />
                        </button>
                      </div>

                      <div style={{ display: "flex", justifyContent: "flex-end", gap: 6 }}>
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(tab)}
                          title="Edit Tab"
                          style={{
                            background: "#F9FAFB",
                            border: "1px solid #D1D5DB",
                            borderRadius: 6,
                            padding: "4px 8px",
                            cursor: "pointer",
                            color: "#374151",
                          }}
                        >
                          <Edit2 size={13} />
                        </button>

                        {!isAllTab && (
                          <button
                            type="button"
                            onClick={() => handleDeleteTab(tab)}
                            title="Delete Tab"
                            style={{
                              background: "#FEF2F2",
                              border: "1px solid #FECACA",
                              borderRadius: 6,
                              padding: "4px 8px",
                              cursor: "pointer",
                              color: "#DC2626",
                            }}
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div
          style={{
            padding: "14px 24px",
            borderTop: "1px solid #E5E7EB",
            display: "flex",
            justifyContent: "flex-end",
            backgroundColor: "#F9FAFB",
          }}
        >
          <button
            type="button"
            onClick={onClose}
            style={{
              backgroundColor: "#DB2777",
              color: "#FFFFFF",
              border: "none",
              padding: "8px 22px",
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
