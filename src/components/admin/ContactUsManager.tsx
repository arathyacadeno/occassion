"use client";

import React, { useEffect, useState } from "react";
import { AlertTriangle, Check, Contact, Save } from "lucide-react";
import { useStoreSettings } from "@/context/StoreSettingsContext";
import { DEFAULT_CONTACT_SETTINGS } from "@/lib/contactSettings";
import styles from "./ContactUsManager.module.css";

type ContactForm = typeof DEFAULT_CONTACT_SETTINGS;
type ContactField = {
  key: keyof ContactForm;
  label: string;
  multiline?: boolean;
};

const PAGE_FIELDS: ContactField[] = [
  { key: "contact_page_heading", label: "Page heading" },
  { key: "contact_page_description", label: "Page description", multiline: true },
];

const CONTACT_FIELDS: ContactField[] = [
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

  const renderFields = (fields: ContactField[]) =>
    fields.map((field) => (
      <label
        key={field.key}
        htmlFor={field.key}
        className={`${styles.field} ${
          field.multiline || field.key === "contact_address" || field.key === "contact_map_url"
            ? styles.fieldFull
            : ""
        }`}
      >
        <span className={styles.label}>{field.label}</span>
        {field.multiline ? (
          <textarea
            id={field.key}
            name={field.key}
            value={form[field.key]}
            onChange={(event) => handleFieldChange(field.key, event.target.value)}
            rows={field.key === "contact_working_hours" ? 4 : 3}
            className={`${styles.control} ${styles.textarea}`}
          />
        ) : (
          <input
            id={field.key}
            name={field.key}
            value={form[field.key]}
            onChange={(event) => handleFieldChange(field.key, event.target.value)}
            className={styles.control}
          />
        )}
      </label>
    ));

  const renderStatus = (message: string, isError = false) => {
    if (!message) return null;
    const StatusIcon = isError ? AlertTriangle : Check;

    return (
      <div
        className={`${styles.status} ${isError ? styles.statusError : styles.statusSuccess}`}
        role={isError ? "alert" : "status"}
      >
        <StatusIcon size={17} />
        <span>{message}</span>
      </div>
    );
  };

  if (loading) {
    return <p className={styles.loading}>Loading Contact Us details...</p>;
  }

  if (!loaded) {
    return <p role="alert" className={styles.loadError}>{errorMessage || "Contact Us details could not be loaded."}</p>;
  }

  return (
    <section className={styles.panel}>
      <header className={styles.header}>
        <div className={styles.headerIcon}>
          <Contact size={22} />
        </div>
        <div>
          <h2 className={styles.title}>Contact Us Management</h2>
          <p className={styles.subtitle}>Update the details displayed on the public Contact Us page.</p>
        </div>
      </header>

      {renderStatus(successMessage)}
      {renderStatus(errorMessage, true)}

      <form onSubmit={handleSave} className={styles.form}>
        <section className={styles.formSection} aria-labelledby="contact-page-content-heading">
          <div className={styles.sectionHeading}>
            <h3 id="contact-page-content-heading">Page content</h3>
            <p>Set the heading and introduction visitors see first.</p>
          </div>
          <div className={styles.grid}>{renderFields(PAGE_FIELDS)}</div>
        </section>

        <section className={styles.formSection} aria-labelledby="contact-details-heading">
          <div className={styles.sectionHeading}>
            <h3 id="contact-details-heading">Contact details</h3>
            <p>Manage your location, contact methods, and opening hours.</p>
          </div>
          <div className={styles.grid}>{renderFields(CONTACT_FIELDS)}</div>
        </section>

        <div className={styles.actions}>
          <button type="submit" disabled={saving} className={styles.saveButton}>
            <Save size={17} />
            {saving ? "Saving..." : "Save Contact Details"}
          </button>
        </div>
      </form>
    </section>
  );
}
