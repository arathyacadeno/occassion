"use client";

import React, { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Save, Upload } from "lucide-react";
import {
  DEFAULT_ABOUT_DELIVERY_TIERS,
  DEFAULT_ABOUT_PAGE_CONTENT,
  parseAboutPageContent,
  type AboutImageContent,
  type AboutPageContent,
  type AboutPurposeContent,
  type AboutTextFeature,
} from "@/lib/aboutPageContent";
import type { DeliveryTierEval } from "@/lib/delivery/config";

type EditableSection = "introduction" | "whyChoose" | "missionVision" | "deliveryCoverage";

function TextField({
  label,
  value,
  onChange,
  multiline = false,
  rows = 3,
  large = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
  rows?: number;
  large?: boolean;
}) {
  const controlStyle: React.CSSProperties = {
    width: "100%",
    boxSizing: "border-box",
    padding: large ? "13px 15px" : "9px 11px",
    border: "1px solid #cbd5e1",
    borderRadius: 8,
    font: "inherit",
    fontSize: large ? "1rem" : undefined,
    color: "#0f172a",
  };

  return (
    <label style={{ display: "flex", flexDirection: "column", gap: large ? 8 : 6, color: "#334155" }}>
      <span style={{ fontSize: large ? "0.9rem" : "0.84rem", fontWeight: 600 }}>{label}</span>
      {multiline ? (
        <textarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          rows={rows}
          style={{ ...controlStyle, resize: "vertical", lineHeight: large ? 1.65 : 1.5 }}
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          style={controlStyle}
        />
      )}
    </label>
  );
}

function ImageEditor({
  label,
  image,
  onChange,
}: {
  label: string;
  image: AboutImageContent;
  onChange: (image: AboutImageContent) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setUploading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "occasions/about");

      const response = await fetch("/api/admin/upload", {
        method: "POST",
        credentials: "include",
        body: formData,
      });
      const data = (await response.json()) as {
        success?: boolean;
        url?: string;
        error?: string;
      };
      if (!response.ok || !data.success || !data.url) {
        throw new Error(data.error || "Failed to upload About Us image");
      }

      onChange({ ...image, src: data.url });
    } catch (uploadError) {
      setError(
        uploadError instanceof Error ? uploadError.message : "Failed to upload About Us image"
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 10,
        padding: 14,
        border: "1px solid #e2e8f0",
        borderRadius: 10,
        background: "#f8fafc",
      }}
    >
      <strong style={{ color: "#334155", fontSize: "0.9rem" }}>{label}</strong>
      {image.src && (
        <img
          src={image.src}
          alt={image.alt}
          style={{
            width: "100%",
            maxWidth: 360,
            height: 170,
            objectFit: "cover",
            borderRadius: 8,
            background: "#e2e8f0",
          }}
        />
      )}
      <label
        style={{
          display: "inline-flex",
          alignItems: "center",
          alignSelf: "flex-start",
          gap: 7,
          padding: "8px 11px",
          color: "#be185d",
          background: "#fdf2f8",
          border: "1px solid #fbcfe8",
          borderRadius: 8,
          fontSize: "0.83rem",
          fontWeight: 600,
          cursor: uploading ? "wait" : "pointer",
        }}
      >
        <Upload size={15} />
        {uploading ? "Uploading..." : "Upload or replace image"}
        <input
          type="file"
          accept="image/*"
          disabled={uploading}
          onChange={handleUpload}
          style={{ display: "none" }}
        />
      </label>
      <TextField
        label="Image URL"
        value={image.src}
        onChange={(src) => onChange({ ...image, src })}
      />
      <TextField
        label="Image alt text"
        value={image.alt}
        onChange={(alt) => onChange({ ...image, alt })}
      />
      {error && <p role="alert" style={{ margin: 0, color: "#b91c1c", fontSize: "0.82rem" }}>{error}</p>}
    </div>
  );
}

export default function AboutUsManager() {
  const [content, setContent] = useState<AboutPageContent>(DEFAULT_ABOUT_PAGE_CONTENT);
  const [deliveryTiers, setDeliveryTiers] = useState<DeliveryTierEval[]>(
    DEFAULT_ABOUT_DELIVERY_TIERS
  );
  const [maxDeliveryKm, setMaxDeliveryKm] = useState(50);
  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [savingSection, setSavingSection] = useState<EditableSection | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    let active = true;
    const loadAboutContent = async () => {
      try {
        const response = await fetch("/api/about", { cache: "no-store" });
        const data = (await response.json()) as {
          success?: boolean;
          content?: unknown;
          deliveryTiers?: DeliveryTierEval[];
          maxDeliveryKm?: number;
          error?: string;
        };
        if (!response.ok || !data.success) {
          throw new Error(data.error || "Failed to load About Us content");
        }
        if (active) {
          setContent(parseAboutPageContent(data.content));
          if (Array.isArray(data.deliveryTiers) && data.deliveryTiers.length > 0) {
            setDeliveryTiers(data.deliveryTiers);
          }
          if (typeof data.maxDeliveryKm === "number") {
            setMaxDeliveryKm(data.maxDeliveryKm);
          }
          setLoaded(true);
        }
      } catch (error) {
        if (active) {
          setErrorMessage(
            error instanceof Error ? error.message : "Failed to load About Us content"
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadAboutContent();
    return () => {
      active = false;
    };
  }, []);

  const saveSection = async (section: EditableSection, label: string) => {
    setSavingSection(section);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      const response = await fetch("/api/admin/settings", {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          settings: { about_page_content: JSON.stringify(content) },
        }),
      });
      const data = (await response.json()) as { success?: boolean; error?: string };
      if (!response.ok || !data.success) {
        throw new Error(data.error || `Failed to save ${label}`);
      }
      setSuccessMessage(`${label} saved successfully.`);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : `Failed to save ${label}`);
    } finally {
      setSavingSection(null);
    }
  };

  const updateStory = <K extends keyof AboutPageContent["story"]>(
    key: K,
    value: AboutPageContent["story"][K]
  ) => {
    setContent((current) => ({ ...current, story: { ...current.story, [key]: value } }));
  };

  const updateStoryFeature = (
    index: number,
    key: keyof AboutTextFeature,
    value: string
  ) => {
    const features = content.story.features.map((feature, featureIndex) =>
      featureIndex === index ? { ...feature, [key]: value } : feature
    );
    updateStory("features", features);
  };

  const updateWhyFeature = (
    index: number,
    key: keyof AboutTextFeature,
    value: string
  ) => {
    setContent((current) => ({
      ...current,
      whyChoose: {
        ...current.whyChoose,
        features: current.whyChoose.features.map((feature, featureIndex) =>
          featureIndex === index ? { ...feature, [key]: value } : feature
        ),
      },
    }));
  };

  const updatePurpose = (
    key: "mission" | "vision",
    update: (purpose: AboutPurposeContent) => AboutPurposeContent
  ) => {
    setContent((current) => ({
      ...current,
      missionVision: {
        ...current.missionVision,
        [key]: update(current.missionVision[key]),
      },
    }));
  };

  const saveButton = (section: EditableSection, label: string) => (
    <button
      type="button"
      onClick={() => saveSection(section, label)}
      disabled={savingSection !== null}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        padding: "10px 16px",
        color: "#fff",
        background: savingSection ? "#94a3b8" : "#be185d",
        border: 0,
        borderRadius: 8,
        fontWeight: 600,
        cursor: savingSection ? "wait" : "pointer",
      }}
    >
      <Save size={16} />
      {savingSection === section ? "Saving..." : `Save ${label}`}
    </button>
  );

  const sectionStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    gap: 18,
    marginBottom: 22,
    padding: 24,
    background: "#fff",
    border: "1px solid #e2e8f0",
    borderRadius: 14,
    boxShadow: "0 2px 12px rgba(15, 23, 42, 0.04)",
  };
  const gridStyle: React.CSSProperties = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
    gap: 16,
  };
  const sectionHeadingStyle: React.CSSProperties = {
    margin: 0,
    color: "#831843",
    fontSize: "1.1rem",
  };
  const groupHeadingStyle: React.CSSProperties = {
    margin: "4px 0 0",
    color: "#334155",
    fontSize: "0.96rem",
  };

  if (loading) {
    return <p style={{ color: "#64748b" }}>Loading About Us content...</p>;
  }
  if (!loaded) {
    return (
      <p role="alert" style={{ color: "#b91c1c" }}>
        {errorMessage || "About Us content could not be loaded."}
      </p>
    );
  }

  return (
    <div>
      {errorMessage && (
        <div role="alert" style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16, color: "#b91c1c" }}>
          <AlertCircle size={17} />
          {errorMessage}
        </div>
      )}
      {successMessage && (
        <div role="status" style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16, color: "#15803d" }}>
          <CheckCircle2 size={17} />
          {successMessage}
        </div>
      )}

      <section style={sectionStyle}>
        <h2 style={sectionHeadingStyle}>About Us Introduction &amp; Our Story</h2>
        <div style={gridStyle}>
          <TextField
            label="Main heading"
            value={content.hero.title}
            onChange={(title) =>
              setContent((current) => ({ ...current, hero: { ...current.hero, title } }))
            }
            large
          />
          <TextField
            label="Story section label"
            value={content.story.badge}
            onChange={(badge) => updateStory("badge", badge)}
            large
          />
          <TextField
            label="Story heading (first line)"
            value={content.story.headingLineOne}
            onChange={(headingLineOne) => updateStory("headingLineOne", headingLineOne)}
            large
          />
          <TextField
            label="Story heading (second line)"
            value={content.story.headingLineTwo}
            onChange={(headingLineTwo) => updateStory("headingLineTwo", headingLineTwo)}
            large
          />
          <div style={{ gridColumn: "1 / -1" }}>
            <TextField
              label="Story description"
              value={content.story.description}
              onChange={(description) => updateStory("description", description)}
              multiline
              rows={14}
              large
            />
          </div>
          <TextField
            label="Story quote"
            value={content.story.quote}
            onChange={(quote) => updateStory("quote", quote)}
            multiline
            rows={5}
            large
          />
          <TextField
            label="Rating display"
            value={content.story.rating}
            onChange={(rating) => updateStory("rating", rating)}
            large
          />
        </div>

        <h3 style={groupHeadingStyle}>Story images</h3>
        <div style={gridStyle}>
          <ImageEditor
            label="Workshop image"
            image={content.story.images.workshop}
            onChange={(workshop) =>
              updateStory("images", { ...content.story.images, workshop })
            }
          />
          <ImageEditor
            label="Florists image"
            image={content.story.images.florists}
            onChange={(florists) =>
              updateStory("images", { ...content.story.images, florists })
            }
          />
        </div>

        <h3 style={groupHeadingStyle}>Story highlights</h3>
        <div style={gridStyle}>
          {content.story.features.map((feature, index) => (
            <div key={index} style={{ display: "grid", gap: 12, padding: 14, border: "1px solid #e2e8f0", borderRadius: 10 }}>
              <TextField
                label={`Highlight ${index + 1} heading`}
                value={feature.title}
                onChange={(value) => updateStoryFeature(index, "title", value)}
                large
              />
              <TextField
                label={`Highlight ${index + 1} description`}
                value={feature.description}
                onChange={(value) => updateStoryFeature(index, "description", value)}
                multiline
                rows={5}
                large
              />
            </div>
          ))}
        </div>
        {saveButton("introduction", "Introduction & Story")}
      </section>

      <section style={sectionStyle}>
        <h2 style={sectionHeadingStyle}>Why Choose Occasions?</h2>
        <TextField
          label="Section heading"
          value={content.whyChoose.heading}
          onChange={(heading) =>
            setContent((current) => ({
              ...current,
              whyChoose: { ...current.whyChoose, heading },
            }))
          }
        />
        <div style={gridStyle}>
          {content.whyChoose.features.map((feature, index) => (
            <div key={index} style={{ display: "grid", gap: 12, padding: 14, border: "1px solid #e2e8f0", borderRadius: 10 }}>
              <TextField
                label={`Feature ${index + 1} heading`}
                value={feature.title}
                onChange={(value) => updateWhyFeature(index, "title", value)}
              />
              <TextField
                label={`Feature ${index + 1} description`}
                value={feature.description}
                onChange={(value) => updateWhyFeature(index, "description", value)}
                multiline
              />
            </div>
          ))}
        </div>
        {saveButton("whyChoose", "Why Choose")}
      </section>

      <section style={sectionStyle}>
        <h2 style={sectionHeadingStyle}>Mission &amp; Vision</h2>
        <TextField
          label="Section heading"
          value={content.missionVision.heading}
          onChange={(heading) =>
            setContent((current) => ({
              ...current,
              missionVision: { ...current.missionVision, heading },
            }))
          }
        />
        <div style={gridStyle}>
          {(["mission", "vision"] as const).map((purposeKey) => {
            const purpose = content.missionVision[purposeKey];
            const label = purposeKey === "mission" ? "Mission" : "Vision";

            return (
              <div key={purposeKey} style={{ display: "flex", flexDirection: "column", gap: 14, padding: 16, border: "1px solid #e2e8f0", borderRadius: 10 }}>
                <h3 style={{ ...groupHeadingStyle, margin: 0 }}>Our {label}</h3>
                <TextField
                  label="Tab heading"
                  value={purpose.tabLabel}
                  onChange={(tabLabel) =>
                    updatePurpose(purposeKey, (current) => ({ ...current, tabLabel }))
                  }
                />
                <TextField
                  label={`${label} quote`}
                  value={purpose.quote}
                  onChange={(quote) =>
                    updatePurpose(purposeKey, (current) => ({ ...current, quote }))
                  }
                  multiline
                />
                <TextField
                  label={`${label} description`}
                  value={purpose.description}
                  onChange={(description) =>
                    updatePurpose(purposeKey, (current) => ({ ...current, description }))
                  }
                  multiline
                  rows={5}
                />
                {purpose.points.map((point, index) => (
                  <TextField
                    key={index}
                    label={`Supporting point ${index + 1}`}
                    value={point}
                    onChange={(value) =>
                      updatePurpose(purposeKey, (current) => ({
                        ...current,
                        points: current.points.map((item, pointIndex) =>
                          pointIndex === index ? value : item
                        ),
                      }))
                    }
                  />
                ))}
                <ImageEditor
                  label={`${label} image`}
                  image={purpose.image}
                  onChange={(image) =>
                    updatePurpose(purposeKey, (current) => ({ ...current, image }))
                  }
                />
              </div>
            );
          })}
        </div>
        {saveButton("missionVision", "Mission & Vision")}
      </section>

      <section style={sectionStyle}>
        <h2 style={sectionHeadingStyle}>Delivery Coverage</h2>
        <div style={gridStyle}>
          <TextField
            label="Section heading"
            value={content.deliveryCoverage.heading}
            onChange={(heading) =>
              setContent((current) => ({
                ...current,
                deliveryCoverage: { ...current.deliveryCoverage, heading },
              }))
            }
          />
          <TextField
            label="Section description"
            value={content.deliveryCoverage.description}
            onChange={(description) =>
              setContent((current) => ({
                ...current,
                deliveryCoverage: { ...current.deliveryCoverage, description },
              }))
            }
            multiline
            rows={3}
          />
          <TextField
            label="Unavailable distance label ({max} is replaced with the configured maximum)"
            value={content.deliveryCoverage.unavailableDistanceLabel}
            onChange={(unavailableDistanceLabel) =>
              setContent((current) => ({
                ...current,
                deliveryCoverage: { ...current.deliveryCoverage, unavailableDistanceLabel },
              }))
            }
          />
          <TextField
            label="Unavailable delivery label"
            value={content.deliveryCoverage.unavailablePriceLabel}
            onChange={(unavailablePriceLabel) =>
              setContent((current) => ({
                ...current,
                deliveryCoverage: { ...current.deliveryCoverage, unavailablePriceLabel },
              }))
            }
          />
        </div>
        <div style={{ padding: 14, background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 10 }}>
          <strong style={{ color: "#334155" }}>Configured delivery pricing</strong>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10, marginTop: 12 }}>
            {deliveryTiers.map((tier, index) => (
              <div key={tier.id || index} style={{ padding: 12, background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8 }}>
                <div style={{ color: "#64748b", fontSize: "0.83rem" }}>
                  {tier.min_km === 0
                    ? `Up to ${tier.max_km} km`
                    : `Above ${tier.min_km}–${tier.max_km} km`}
                </div>
                <strong style={{ display: "block", marginTop: 4, color: "#831843" }}>
                  {tier.charge === 0 ? "Free" : `₹${tier.charge}`}
                </strong>
              </div>
            ))}
            <div style={{ padding: 12, background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8 }}>
              <div style={{ color: "#64748b", fontSize: "0.83rem" }}>
                Beyond {maxDeliveryKm} km
              </div>
              <strong style={{ display: "block", marginTop: 4, color: "#831843" }}>
                {content.deliveryCoverage.unavailablePriceLabel}
              </strong>
            </div>
          </div>
          <p style={{ margin: "12px 0 0", color: "#64748b", fontSize: "0.82rem" }}>
            Slab distances and charges come from Delivery Settings to keep the About page and checkout in sync.
          </p>
        </div>
        {saveButton("deliveryCoverage", "Delivery Coverage")}
      </section>
    </div>
  );
}
