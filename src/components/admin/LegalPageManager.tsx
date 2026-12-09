"use client";

import React, { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Save } from "lucide-react";
import {
  DEFAULT_LEGAL_PAGE_CONTENT,
  parseLegalPageContent,
  type LegalContentBlock,
  type LegalPageContent,
  type LegalPageKey,
} from "@/lib/legalPageContent";

const fieldStyle: React.CSSProperties = {
  width: "100%",
  boxSizing: "border-box",
  padding: "9px 11px",
  border: "1px solid #cbd5e1",
  borderRadius: 8,
  font: "inherit",
  color: "#0f172a",
};

const pageLabels: Record<LegalPageKey, string> = {
  "privacy-policy": "Privacy & Policy",
  "terms-of-service": "Terms of Service",
};

export default function LegalPageManager({ page }: { page: LegalPageKey }) {
  const [content, setContent] = useState<LegalPageContent>(DEFAULT_LEGAL_PAGE_CONTENT[page]);
  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const label = pageLabels[page];

  useEffect(() => {
    let active = true;
    const loadContent = async () => {
      try {
        const response = await fetch(`/api/legal-content?page=${page}`, { cache: "no-store" });
        const data = (await response.json()) as {
          success?: boolean;
          content?: unknown;
          error?: string;
        };
        if (!response.ok || !data.success) {
          throw new Error(data.error || `Failed to load ${label}`);
        }
        if (active) {
          setContent(parseLegalPageContent(data.content, page));
          setLoaded(true);
        }
      } catch (error) {
        if (active) {
          setErrorMessage(error instanceof Error ? error.message : `Failed to load ${label}`);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadContent();
    return () => {
      active = false;
    };
  }, [label, page]);

  const updateSectionHeading = (sectionIndex: number, heading: string) => {
    setContent((current) => ({
      ...current,
      sections: current.sections.map((section, index) =>
        index === sectionIndex ? { ...section, heading } : section
      ),
    }));
  };

  const updateBlock = (
    sectionIndex: number,
    blockIndex: number,
    update: (block: LegalContentBlock) => LegalContentBlock
  ) => {
    setContent((current) => ({
      ...current,
      sections: current.sections.map((section, currentSectionIndex) =>
        currentSectionIndex === sectionIndex
          ? {
              ...section,
              blocks: section.blocks.map((block, currentBlockIndex) =>
                currentBlockIndex === blockIndex ? update(block) : block
              ),
            }
          : section
      ),
    }));
  };

  const saveContent = async () => {
    setErrorMessage("");
    setSuccessMessage("");
    setSaving(true);
    try {
      const settingKey = `${page.replaceAll("-", "_")}_content`;
      const response = await fetch("/api/admin/settings", {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          settings: { [settingKey]: JSON.stringify(content) },
        }),
      });
      const data = (await response.json()) as { success?: boolean; error?: string };
      if (!response.ok || !data.success) {
        throw new Error(data.error || `Failed to save ${label}`);
      }
      setSuccessMessage(`${label} content saved successfully.`);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : `Failed to save ${label}`);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p style={{ color: "#64748b" }}>Loading {label} content...</p>;
  if (!loaded) {
    return (
      <p role="alert" style={{ color: "#b91c1c" }}>
        {errorMessage || `${label} content could not be loaded.`}
      </p>
    );
  }

  return (
    <div style={{ display: "grid", gap: 18 }}>
      {errorMessage && (
        <div role="alert" style={{ display: "flex", alignItems: "center", gap: 8, color: "#b91c1c" }}>
          <AlertCircle size={17} />
          {errorMessage}
        </div>
      )}
      {successMessage && (
        <div role="status" style={{ display: "flex", alignItems: "center", gap: 8, color: "#15803d" }}>
          <CheckCircle2 size={17} />
          {successMessage}
        </div>
      )}

      <label style={{ display: "grid", gap: 6, color: "#334155", fontWeight: 600, fontSize: "0.84rem" }}>
        Page title
        <input
          type="text"
          value={content.title}
          onChange={(event) =>
            setContent((current) => ({ ...current, title: event.target.value }))
          }
          style={fieldStyle}
        />
      </label>

      {content.sections.map((section, sectionIndex) => (
        <section
          key={sectionIndex}
          style={{
            display: "grid",
            gap: 15,
            padding: 18,
            background: "#fff",
            border: "1px solid #e2e8f0",
            borderRadius: 12,
            boxShadow: "0 2px 12px rgba(15, 23, 42, 0.04)",
          }}
        >
          <label style={{ display: "grid", gap: 6, color: "#334155", fontWeight: 600, fontSize: "0.84rem" }}>
            Section {sectionIndex + 1} heading
            <input
              type="text"
              value={section.heading}
              onChange={(event) => updateSectionHeading(sectionIndex, event.target.value)}
              style={fieldStyle}
            />
          </label>

          {section.blocks.map((block, blockIndex) => (
            <div
              key={`${sectionIndex}-${blockIndex}`}
              style={{ display: "grid", gap: 10, padding: 14, background: "#f8fafc", borderRadius: 9 }}
            >
              {block.type === "paragraph" || block.type === "subheading" ? (
                <label style={{ display: "grid", gap: 6, color: "#475569", fontWeight: 600, fontSize: "0.82rem" }}>
                  {block.type === "paragraph" ? "Paragraph" : "Subheading"}
                  {block.type === "paragraph" ? (
                    <textarea
                      value={block.text}
                      rows={4}
                      onChange={(event) =>
                        updateBlock(sectionIndex, blockIndex, (current) =>
                          current.type === "paragraph"
                            ? { ...current, text: event.target.value }
                            : current
                        )
                      }
                      style={{ ...fieldStyle, resize: "vertical", lineHeight: 1.5 }}
                    />
                  ) : (
                    <input
                      type="text"
                      value={block.text}
                      onChange={(event) =>
                        updateBlock(sectionIndex, blockIndex, (current) =>
                          current.type === "subheading"
                            ? { ...current, text: event.target.value }
                            : current
                        )
                      }
                      style={fieldStyle}
                    />
                  )}
                </label>
              ) : null}

              {block.type === "list" && (
                <div style={{ display: "grid", gap: 12 }}>
                  <strong style={{ color: "#475569", fontSize: "0.82rem" }}>List items</strong>
                  {block.items.map((item, itemIndex) => (
                    <div key={itemIndex} style={{ display: "grid", gap: 8 }}>
                      <input
                        type="text"
                        aria-label={`Section ${sectionIndex + 1} list item ${itemIndex + 1} label`}
                        placeholder="Optional bold label"
                        value={item.label || ""}
                        onChange={(event) =>
                          updateBlock(sectionIndex, blockIndex, (current) =>
                            current.type === "list"
                              ? {
                                  ...current,
                                  items: current.items.map((currentItem, currentItemIndex) =>
                                    currentItemIndex === itemIndex
                                      ? { ...currentItem, label: event.target.value }
                                      : currentItem
                                  ),
                                }
                              : current
                          )
                        }
                        style={fieldStyle}
                      />
                      <textarea
                        aria-label={`Section ${sectionIndex + 1} list item ${itemIndex + 1} text`}
                        value={item.text}
                        rows={2}
                        onChange={(event) =>
                          updateBlock(sectionIndex, blockIndex, (current) =>
                            current.type === "list"
                              ? {
                                  ...current,
                                  items: current.items.map((currentItem, currentItemIndex) =>
                                    currentItemIndex === itemIndex
                                      ? { ...currentItem, text: event.target.value }
                                      : currentItem
                                  ),
                                }
                              : current
                          )
                        }
                        style={{ ...fieldStyle, resize: "vertical", lineHeight: 1.5 }}
                      />
                    </div>
                  ))}
                </div>
              )}

              {block.type === "contact" && (
                <div style={{ display: "grid", gap: 10 }}>
                  <strong style={{ color: "#475569", fontSize: "0.82rem" }}>Contact details</strong>
                  {Object.entries(block)
                    .filter(([key]) => key !== "type" && key !== "style")
                    .map(([key, value]) => (
                      <label key={key} style={{ display: "grid", gap: 6, color: "#475569", fontWeight: 600, fontSize: "0.82rem" }}>
                        {key === "brandName"
                          ? "Business name"
                          : key === "whatsapp"
                            ? "WhatsApp number"
                            : key.charAt(0).toUpperCase() + key.slice(1)}
                        <input
                          type="text"
                          value={value}
                          onChange={(event) =>
                            updateBlock(sectionIndex, blockIndex, (current) =>
                              current.type === "contact"
                                ? { ...current, [key]: event.target.value }
                                : current
                            )
                          }
                          style={fieldStyle}
                        />
                      </label>
                    ))}
                </div>
              )}
            </div>
          ))}
        </section>
      ))}

      <button
        type="button"
        onClick={saveContent}
        disabled={saving}
        style={{
          display: "inline-flex",
          justifySelf: "start",
          alignItems: "center",
          gap: 8,
          padding: "10px 16px",
          color: "#fff",
          background: saving ? "#94a3b8" : "#be185d",
          border: 0,
          borderRadius: 8,
          fontWeight: 600,
          cursor: saving ? "wait" : "pointer",
        }}
      >
        <Save size={16} />
        {saving ? "Saving..." : `Save ${label}`}
      </button>
    </div>
  );
}
