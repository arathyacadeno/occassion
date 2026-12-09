"use client";

import React, { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Plus, Save } from "lucide-react";
import { DEFAULT_FAQ_ITEMS, type FaqItem } from "@/lib/faqContent";

const fieldStyle: React.CSSProperties = {
  width: "100%",
  boxSizing: "border-box",
  padding: "9px 11px",
  border: "1px solid #cbd5e1",
  borderRadius: 8,
  font: "inherit",
  color: "#0f172a",
};

export default function FaqManager() {
  const [faqs, setFaqs] = useState<FaqItem[]>(DEFAULT_FAQ_ITEMS);
  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    let active = true;
    const loadFaqs = async () => {
      try {
        const response = await fetch("/api/faq", { cache: "no-store" });
        const data = (await response.json()) as {
          success?: boolean;
          faqs?: FaqItem[];
          error?: string;
        };
        if (!response.ok || !data.success || !Array.isArray(data.faqs)) {
          throw new Error(data.error || "Failed to load FAQ content");
        }
        if (active) {
          setFaqs(data.faqs);
          setLoaded(true);
        }
      } catch (error) {
        if (active) {
          setErrorMessage(error instanceof Error ? error.message : "Failed to load FAQ content");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadFaqs();
    return () => {
      active = false;
    };
  }, []);

  const updateFaq = (index: number, field: "question" | "answer", value: string) => {
    setFaqs((current) =>
      current.map((faq, faqIndex) =>
        faqIndex === index ? { ...faq, [field]: value } : faq
      )
    );
  };

  const addFaq = () => {
    const id =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? `faq-${crypto.randomUUID()}`
        : `faq-${Date.now()}`;
    setFaqs((current) => [...current, { id, question: "", answer: "" }]);
  };

  const saveFaqs = async () => {
    setErrorMessage("");
    setSuccessMessage("");
    const incompleteIndex = faqs.findIndex(
      (faq) => !faq.question.trim() || !faq.answer.trim()
    );
    if (incompleteIndex !== -1) {
      setErrorMessage(`Complete both fields for FAQ ${incompleteIndex + 1} before saving.`);
      return;
    }

    setSaving(true);
    try {
      const response = await fetch("/api/admin/settings", {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          settings: { faq_page_content: JSON.stringify(faqs) },
        }),
      });
      const data = (await response.json()) as { success?: boolean; error?: string };
      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to save FAQ content");
      }
      setSuccessMessage("FAQ content saved successfully.");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Failed to save FAQ content");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p style={{ color: "#64748b" }}>Loading FAQ content...</p>;
  if (!loaded) {
    return (
      <p role="alert" style={{ color: "#b91c1c" }}>
        {errorMessage || "FAQ content could not be loaded."}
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

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <div>
          <h2 style={{ margin: "0 0 6px", color: "#831843" }}>FAQ Management</h2>
          <p style={{ margin: 0, color: "#64748b" }}>
            Edit the questions and answers shown on the public FAQ page.
          </p>
        </div>
        <button
          type="button"
          onClick={addFaq}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 7,
            padding: "9px 13px",
            color: "#831843",
            background: "#fdf2f8",
            border: "1px solid #fbcfe8",
            borderRadius: 8,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          <Plus size={16} />
          Add FAQ
        </button>
      </div>

      {faqs.map((faq, index) => (
        <section
          key={faq.id}
          style={{
            display: "grid",
            gap: 14,
            padding: 18,
            background: "#fff",
            border: "1px solid #e2e8f0",
            borderRadius: 12,
            boxShadow: "0 2px 12px rgba(15, 23, 42, 0.04)",
          }}
        >
          <h3 style={{ margin: 0, color: "#334155", fontSize: "0.96rem" }}>
            FAQ {index + 1}
          </h3>
          <label style={{ display: "grid", gap: 6, color: "#334155", fontWeight: 600, fontSize: "0.84rem" }}>
            Question
            <input
              type="text"
              value={faq.question}
              onChange={(event) => updateFaq(index, "question", event.target.value)}
              style={fieldStyle}
            />
          </label>
          <label style={{ display: "grid", gap: 6, color: "#334155", fontWeight: 600, fontSize: "0.84rem" }}>
            Answer
            <textarea
              value={faq.answer}
              onChange={(event) => updateFaq(index, "answer", event.target.value)}
              rows={4}
              style={{ ...fieldStyle, resize: "vertical", lineHeight: 1.5 }}
            />
          </label>
        </section>
      ))}

      <button
        type="button"
        onClick={saveFaqs}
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
        {saving ? "Saving..." : "Save FAQ"}
      </button>
    </div>
  );
}
