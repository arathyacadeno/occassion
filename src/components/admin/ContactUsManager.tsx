"use client";

import React, { useEffect, useState } from "react";
import { AlertTriangle, Check, Contact, Save } from "lucide-react";
import { useStoreSettings } from "@/context/StoreSettingsContext";
import { DEFAULT_CONTACT_SETTINGS } from "@/lib/contactSettings";

type ContactForm = typeof DEFAULT_CONTACT_SETTINGS;
type ContactField = {
  key: keyof ContactForm;
  label: string;
  multiline?: boolean;
};

const CONTACT_FIELDS: ContactField[] = [
  { key: "contact_page_heading", label: "Page heading" },
  { key: "contact_page_description", label: "Page description", multiline: true },
  { key: "contact_address", label: "Address" },
  { key: "contact_map_url", label: "Map URL" },
  { key: "contact_whatsapp", label: "WhatsApp number (with country code)" },
  { key: "contact_phone", label: "Phone number" },
  { key: "contact_email", label: "Email address" },
  { key: "contact_working_hours", label: "Working hours", multiline: true },
];

export default function ContactUsManager() {
  const { updateLocalSettings } = useStoreSettings();
  const [form, setForm] = useState<ContactForm>(DEFAULT_CONTACT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let active = true;

    const loadSettings = async () => {
      try {
        const response = await fetch("/api/admin/settings", {
          credentials: "include",
          cache: "no-store",
        });
        const data = (await response.json()) as {
          success?: boolean;
          settings?: Partial<ContactForm>;
          error?: string;
        };
        if (!response.ok || !data.success || !data.settings) {
          throw new Error(data.error || "Failed to load Contact Us settings");
        }
        if (active) {
          setForm((current) => ({ ...current, ...data.settings }));
          setLoaded(true);
        }
      } catch (error) {
        if (active) {
          setErrorMessage(
            error instanceof Error ? error.message : "Failed to load Contact Us settings"
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadSettings();
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setSuccessMessage("");
    setErrorMessage("");

    try {
      const response = await fetch("/api/admin/settings", {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings: form }),
      });
      const data = (await response.json()) as {
        success?: boolean;
        error?: string;
      };
      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to save Contact Us settings");
      }

      updateLocalSettings(form);
      window.dispatchEvent(new CustomEvent("occasions:settings-updated"));
      try {
        localStorage.setItem("occasions_settings_updated", Date.now().toString());
      } catch (error) {
        console.warn("Could not notify other tabs about updated Contact Us settings:", error);
      }
      setSuccessMessage("Contact Us details saved successfully.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to save Contact Us settings"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleFieldChange = (key: keyof ContactForm, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const fieldStyle: React.CSSProperties = {
    width: "100%",
    boxSizing: "border-box",
    padding: "10px 12px",
    border: "1px solid #cbd5e1",
    borderRadius: 8,
    font: "inherit",
    color: "#0f172a",
  };

  if (loading) {
    return <p style={{ color: "#64748b" }}>Loading Contact Us details...</p>;
  }

  if (!loaded) {
    return (
      <p role="alert" style={{ color: "#b91c1c" }}>
        {errorMessage || "Contact Us details could not be loaded."}
      </p>
    );
  }

  return (
    <section
      style={{
        padding: 24,
        background: "#fff",
        border: "1px solid #f1f5f9",
        borderRadius: 16,
        boxShadow: "0 4px 20px rgba(0,0,0,0.04)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
        <Contact size={22} color="#be185d" />
        <h2 style={{ margin: 0, color: "#831843", fontSize: "1.3rem" }}>
          Contact Us Management
        </h2>
      </div>
      <p style={{ margin: "0 0 22px", color: "#64748b", lineHeight: 1.5 }}>
        Update the details displayed on the public Contact Us page.
      </p>

      {successMessage && (
        <div
          role="status"
          style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16, color: "#15803d" }}
        >
          <Check size={17} />
          {successMessage}
        </div>
      )}
      {errorMessage && (
        <div
          role="alert"
          style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16, color: "#b91c1c" }}
        >
          <AlertTriangle size={17} />
          {errorMessage}
        </div>
      )}

      <form onSubmit={handleSave}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: 18,
          }}
        >
          {CONTACT_FIELDS.map((field) => (
            <label
              key={field.key}
              htmlFor={field.key}
              style={{ display: "flex", flexDirection: "column", gap: 7, color: "#334155" }}
            >
              <span style={{ fontWeight: 600 }}>{field.label}</span>
              {field.multiline ? (
                <textarea
                  id={field.key}
                  name={field.key}
                  value={form[field.key]}
                  onChange={(event) => handleFieldChange(field.key, event.target.value)}
                  rows={field.key === "contact_working_hours" ? 4 : 3}
                  style={{ ...fieldStyle, resize: "vertical" }}
                />
              ) : (
                <input
                  id={field.key}
                  name={field.key}
                  value={form[field.key]}
                  onChange={(event) => handleFieldChange(field.key, event.target.value)}
                  style={fieldStyle}
                />
              )}
            </label>
          ))}
        </div>

        <button
          type="submit"
          disabled={saving}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            marginTop: 22,
            padding: "10px 18px",
            border: 0,
            borderRadius: 8,
            background: saving ? "#94a3b8" : "#be185d",
            color: "#fff",
            fontWeight: 600,
            cursor: saving ? "wait" : "pointer",
          }}
        >
          <Save size={16} />
          {saving ? "Saving..." : "Save Contact Details"}
        </button>
      </form>
    </section>
  );
}
