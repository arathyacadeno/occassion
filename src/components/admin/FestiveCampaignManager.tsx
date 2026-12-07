"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  Sparkles,
  Mail,
  Send,
  Plus,
  Search,
  Filter,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  Eye,
  Edit2,
  Trash2,
  Copy,
  Users,
  Download,
  Upload,
  Smartphone,
  Monitor,
  X,
  Loader2,
  Tag,
  Percent,
  ExternalLink,
  RefreshCw,
  Gift,
  Palette,
  MapPin,
} from "lucide-react";
import { generateFestiveEmailHtml, EMAIL_THEME_OPTIONS, formatOfferDateRange } from "@/lib/festiveEmailTemplate";
import { useStoreSettings } from "@/context/StoreSettingsContext";

interface Campaign {
  id: string;
  name: string;
  campaign_name?: string;
  festival_type: string;
  custom_festival?: string | null;
  subject: string;
  email_subject?: string;
  heading: string;
  email_heading?: string;
  message: string;
  email_content?: string;
  banner_image?: string | null;
  discount_percent?: number | null;
  discount_percentage?: number | null;
  coupon_code?: string | null;
  cta_text?: string | null;
  cta_url?: string | null;
  email_theme?: string | null;
  banner_bg?: string | null;
  footer_address?: string | null;
  offer_start_date?: string | null;
  offer_end_date?: string | null;
  status: "draft" | "scheduled" | "sending" | "sent" | "failed";
  scheduled_at?: string | null;
  sent_at?: string | null;
  recipient_count?: number;
  created_at?: string;
  updated_at?: string;
}

interface Subscriber {
  id: string;
  email: string;
  source: string;
  is_active: boolean;
  subscribed_at: string;
  unsubscribed_at?: string | null;
  consent_given: boolean;
}

const PREDEFINED_FESTIVALS = [
  "Valentine's Day",
  "New Year",
  "Christmas",
  "Onam",
  "Vishu",
  "Mother's Day",
  "Father's Day",
  "Women's Day",
  "Easter",
  "Diwali",
  "Black Friday",
  "Wedding Season",
  "Birthday Special",
  "Anniversary Special",
  "Custom Occasion",
];

export default function FestiveCampaignManager() {
  const { settings: storeSettings, updateLocalSettings } = useStoreSettings();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [stats, setStats] = useState({
    totalCampaigns: 0,
    scheduledCampaigns: 0,
    sentCampaigns: 0,
    activeSubscribers: 0,
  });
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [festivalFilter, setFestivalFilter] = useState("all");

  // Modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState<Campaign | null>(null);
  const [previewCampaign, setPreviewCampaign] = useState<Campaign | null>(null);
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">("desktop");
  const [testModalCampaign, setTestModalCampaign] = useState<Campaign | null>(null);
  const [testEmailAddress, setTestEmailAddress] = useState("");
  const [sendingTest, setSendingTest] = useState(false);
  const [isSubscribersOpen, setIsSubscribersOpen] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [sendConfirmCampaign, setSendConfirmCampaign] = useState<Campaign | null>(null);
  const [sendingCampaign, setSendingCampaign] = useState(false);

  // Subscribers state
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [subscribersLoading, setSubscribersLoading] = useState(false);
  const [subscriberSearch, setSubscriberSearch] = useState("");
  const [subscriberFilter, setSubscriberFilter] = useState("all");

  // Notification state
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Form inputs
  const [formData, setFormData] = useState({
    name: "",
    festival_type: "Valentine's Day",
    custom_festival: "",
    subject: "",
    heading: "",
    message: "",
    banner_image: "",
    discount_percent: "",
    coupon_code: "",
    cta_text: "Shop Festive Collection",
    cta_url: "https://occasionswithflowers.com",
    email_theme: "clean-white",
    banner_bg: "#FFFFFF",
    footer_address: "",
    offer_start_date: "",
    offer_end_date: "",
    updateStoreAddressGlobally: false,
    sendTiming: "immediate" as "immediate" | "scheduled",
    scheduled_at: "",
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [savingCampaign, setSavingCampaign] = useState(false);

  const fetchCampaigns = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/campaigns");
      const data = await res.json();
      if (data.success) {
        setCampaigns(data.campaigns || []);
        if (data.stats) {
          setStats(data.stats);
        }
      } else {
        showToast(data.error || "Failed to load campaigns", "error");
      }
    } catch {
      showToast("Network error loading campaigns", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCampaigns();
  }, [fetchCampaigns]);

  const fetchSubscribers = useCallback(async () => {
    setSubscribersLoading(true);
    try {
      const res = await fetch("/api/admin/subscribers");
      const data = await res.json();
      if (data.success) {
        setSubscribers(data.subscribers || []);
      }
    } catch {
      showToast("Error loading subscribers", "error");
    } finally {
      setSubscribersLoading(false);
    }
  }, []);

  const openCreateModal = () => {
    setEditingCampaign(null);
    setFieldErrors({});
    setFormData({
      name: "",
      festival_type: "Valentine's Day",
      custom_festival: "",
      subject: "",
      heading: "",
      message: "",
      banner_image: "",
      discount_percent: "",
      coupon_code: "",
      cta_text: "Shop Festive Collection",
      cta_url: "https://occasionswithflowers.com",
      email_theme: "clean-white",
      banner_bg: "#FFFFFF",
      footer_address: storeSettings.store_address || "",
      offer_start_date: "",
      offer_end_date: "",
      updateStoreAddressGlobally: false,
      sendTiming: "immediate",
      scheduled_at: "",
    });
    setIsFormOpen(true);
  };

  const openEditModal = (c: Campaign) => {
    setEditingCampaign(c);
    setFieldErrors({});
    setFormData({
      name: c.name || (c as any).campaign_name || "",
      festival_type: PREDEFINED_FESTIVALS.includes(c.festival_type) ? c.festival_type : "Custom Occasion",
      custom_festival: c.custom_festival || (PREDEFINED_FESTIVALS.includes(c.festival_type) ? "" : c.festival_type),
      subject: c.subject || (c as any).email_subject || "",
      heading: c.heading || (c as any).email_heading || "",
      message: c.message || (c as any).email_content || "",
      banner_image: c.banner_image || "",
      discount_percent: c.discount_percent != null ? String(c.discount_percent) : (c.discount_percentage != null ? String(c.discount_percentage) : ""),
      coupon_code: c.coupon_code || "",
      cta_text: c.cta_text || "Shop Festive Collection",
      cta_url: c.cta_url || "https://occasionswithflowers.com",
      email_theme: c.email_theme || "clean-white",
      banner_bg: c.banner_bg || "#FFFFFF",
      footer_address: c.footer_address || storeSettings.store_address || "",
      offer_start_date: c.offer_start_date ? String(c.offer_start_date).slice(0, 10) : "",
      offer_end_date: c.offer_end_date ? String(c.offer_end_date).slice(0, 10) : "",
      updateStoreAddressGlobally: false,
      sendTiming: c.scheduled_at ? "scheduled" : "immediate",
      scheduled_at: c.scheduled_at ? new Date(c.scheduled_at).toISOString().slice(0, 16) : "",
    });
    setIsFormOpen(true);
  };

  const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingBanner(true);
    const body = new FormData();
    body.append("file", file);

    try {
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body,
      });
      const data = await res.json();
      if (data.url) {
        setFormData((prev) => ({ ...prev, banner_image: data.url }));
        setFieldErrors((prev) => ({ ...prev, banner_image: "" }));
        showToast("Banner image uploaded successfully!");
      } else {
        showToast(data.error || "Image upload failed", "error");
      }
    } catch {
      showToast("Error uploading image", "error");
    } finally {
      setUploadingBanner(false);
    }
  };

  const handleSaveCampaign = async (asDraft = false) => {
    // If not saving as draft, perform field-level validation:
    if (!asDraft) {
      const newErrors: Record<string, string> = {};

      if (!formData.festival_type.trim()) {
        newErrors.festival_type = "Festival / Occasion is required.";
      } else if (formData.festival_type === "Custom Occasion" && !formData.custom_festival.trim()) {
        newErrors.custom_festival = "Custom Festival Name is required.";
      }
      if (!formData.subject.trim()) {
        newErrors.subject = "Email Subject Line is required.";
      }
      if (!formData.heading.trim()) {
        newErrors.heading = "Email Hero Heading is required.";
      }
      if (!formData.message.trim()) {
        newErrors.message = "Promotional Message is required.";
      }
      if (formData.offer_start_date && formData.offer_end_date && formData.offer_end_date < formData.offer_start_date) {
        newErrors.offer_end_date = "Offer end date must be on or after the start date.";
      }
      if (formData.sendTiming === "scheduled" && !formData.scheduled_at) {
        newErrors.scheduled_at = "Please select a date and time for scheduled dispatch.";
      }

      if (Object.keys(newErrors).length > 0) {
        setFieldErrors(newErrors);
        const firstKey = Object.keys(newErrors)[0];
        const el = document.getElementById(`field-${firstKey}`);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
          const input = el.querySelector<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>("input, textarea, select");
          input?.focus();
        }
        showToast("Please fill in all required fields marked below.", "error");
        return;
      }
    }

    setFieldErrors({});
    setSavingCampaign(true);

    const resolvedName =
      formData.name.trim() ||
      `${formData.festival_type === "Custom Occasion" ? (formData.custom_festival.trim() || "Festive Special") : formData.festival_type} - ${formData.heading.trim() || formData.subject.trim() || "Special Campaign"}`;

    const resolvedFestival =
      formData.festival_type === "Custom Occasion"
        ? (formData.custom_festival.trim() || "Festive Special")
        : formData.festival_type;

    const payload = {
      // Send both naming schemes for complete cross-version compatibility
      campaign_name: resolvedName,
      name: resolvedName,
      festival_type: resolvedFestival,
      custom_festival: formData.festival_type === "Custom Occasion" ? formData.custom_festival.trim() : null,
      email_subject: formData.subject.trim() || (asDraft ? `${resolvedFestival} Draft` : ""),
      subject: formData.subject.trim() || (asDraft ? `${resolvedFestival} Draft` : ""),
      email_heading: formData.heading.trim() || (asDraft ? `${resolvedFestival} Celebration` : ""),
      heading: formData.heading.trim() || (asDraft ? `${resolvedFestival} Celebration` : ""),
      email_content: formData.message.trim(),
      message: formData.message.trim(),
      banner_image: formData.banner_image.trim() || null,
      discount_percentage: formData.discount_percent ? parseInt(formData.discount_percent, 10) : null,
      discount_percent: formData.discount_percent ? Number(formData.discount_percent) : null,
      coupon_code: formData.coupon_code.trim() ? formData.coupon_code.trim().toUpperCase() : null,
      cta_text: formData.cta_text.trim() || "Shop Festive Collection",
      cta_url: formData.cta_url.trim() || "https://occasionswithflowers.com",
      email_theme: formData.email_theme || "clean-white",
      banner_bg: formData.banner_bg || "#FFFFFF",
      footer_address: formData.footer_address.trim() || null,
      offer_start_date: formData.offer_start_date.trim() || null,
      offer_end_date: formData.offer_end_date.trim() || null,
      status: asDraft ? "draft" : formData.sendTiming === "scheduled" && formData.scheduled_at ? "scheduled" : "draft",
      scheduled_at: !asDraft && formData.sendTiming === "scheduled" && formData.scheduled_at ? new Date(formData.scheduled_at).toISOString() : null,
      asDraft,
    };

    try {
      let res;
      if (editingCampaign) {
        res = await fetch(`/api/admin/campaigns/${editingCampaign.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch("/api/admin/campaigns", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      const data = await res.json();
      if (data.success) {
        if (formData.updateStoreAddressGlobally && formData.footer_address.trim()) {
          const newAddr = formData.footer_address.trim();
          try {
            await fetch("/api/admin/settings", {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              credentials: "include",
              body: JSON.stringify({ settings: { store_address: newAddr } }),
            });
            updateLocalSettings({ store_address: newAddr });
          } catch {
            // non-blocking
          }
        }
        showToast(
          asDraft
            ? "Campaign saved as draft successfully!"
            : editingCampaign
            ? "Campaign updated successfully"
            : "Campaign created successfully"
        );
        setIsFormOpen(false);
        fetchCampaigns();
      } else {
        if (data.missingFields && Array.isArray(data.missingFields)) {
          const apiErrors: Record<string, string> = {};
          data.missingFields.forEach((field: string) => {
            if (field.includes("Name")) apiErrors.name = `${field} is required.`;
            if (field.includes("Festival")) apiErrors.festival_type = `${field} is required.`;
            if (field.includes("Subject")) apiErrors.subject = `${field} is required.`;
            if (field.includes("Heading")) apiErrors.heading = `${field} is required.`;
            if (field.includes("Message")) apiErrors.message = `${field} is required.`;
          });
          setFieldErrors((prev) => ({ ...prev, ...apiErrors }));
          const firstKey = Object.keys(apiErrors)[0];
          if (firstKey) {
            const el = document.getElementById(`field-${firstKey}`);
            el?.scrollIntoView({ behavior: "smooth", block: "center" });
          }
        }
        showToast(data.error || "Failed to save campaign", "error");
      }
    } catch {
      showToast("Network error saving campaign", "error");
    } finally {
      setSavingCampaign(false);
    }
  };

  const handleDuplicate = async (c: Campaign) => {
    try {
      const res = await fetch(`/api/admin/campaigns/${c.id}?action=duplicate`, {
        method: "PUT",
      });
      const data = await res.json();
      if (data.success) {
        if (formData.updateStoreAddressGlobally && formData.footer_address.trim()) {
          const newAddr = formData.footer_address.trim();
          try {
            await fetch("/api/admin/settings", {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              credentials: "include",
              body: JSON.stringify({ settings: { store_address: newAddr } }),
            });
            updateLocalSettings({ store_address: newAddr });
          } catch {
            // non-blocking
          }
        }
        showToast(`Duplicated "${c.name}"`);
        fetchCampaigns();
      } else {
        showToast(data.error || "Failed to duplicate", "error");
      }
    } catch {
      showToast("Error duplicating campaign", "error");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/campaigns/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        if (formData.updateStoreAddressGlobally && formData.footer_address.trim()) {
          const newAddr = formData.footer_address.trim();
          try {
            await fetch("/api/admin/settings", {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              credentials: "include",
              body: JSON.stringify({ settings: { store_address: newAddr } }),
            });
            updateLocalSettings({ store_address: newAddr });
          } catch {
            // non-blocking
          }
        }
        showToast("Campaign deleted");
        setDeleteConfirmId(null);
        fetchCampaigns();
      } else {
        showToast(data.error || "Delete failed", "error");
      }
    } catch {
      showToast("Error deleting campaign", "error");
    }
  };

  const handleSendNow = async (c: Campaign) => {
    setSendingCampaign(true);
    showToast("Dispatching campaign emails in background...", "success");
    try {
      const res = await fetch(`/api/admin/campaigns/${c.id}/send`, {
        method: "POST",
      });
      const data = await res.json();
      if (data.success) {
        if (formData.updateStoreAddressGlobally && formData.footer_address.trim()) {
          const newAddr = formData.footer_address.trim();
          try {
            await fetch("/api/admin/settings", {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              credentials: "include",
              body: JSON.stringify({ settings: { store_address: newAddr } }),
            });
            updateLocalSettings({ store_address: newAddr });
          } catch {
            // non-blocking
          }
        }
        showToast(`Campaign sent to ${data.sentCount || 0} subscribers!`);
        setSendConfirmCampaign(null);
        fetchCampaigns();
      } else {
        showToast(data.error || "Failed to send campaign", "error");
      }
    } catch {
      showToast("Error sending campaign", "error");
    } finally {
      setSendingCampaign(false);
    }
  };

  const handleSendTestEmail = async () => {
    if (!testEmailAddress.trim() || !testModalCampaign) {
      showToast("Please enter a valid recipient email", "error");
      return;
    }

    setSendingTest(true);
    try {
      const res = await fetch(`/api/admin/campaigns/${testModalCampaign.id}/test`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ testEmail: testEmailAddress.trim() }),
      });
      const data = await res.json();
      if (data.success) {
        if (formData.updateStoreAddressGlobally && formData.footer_address.trim()) {
          const newAddr = formData.footer_address.trim();
          try {
            await fetch("/api/admin/settings", {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              credentials: "include",
              body: JSON.stringify({ settings: { store_address: newAddr } }),
            });
            updateLocalSettings({ store_address: newAddr });
          } catch {
            // non-blocking
          }
        }
        showToast(`Test email sent successfully to ${testEmailAddress}!`);
        setTestModalCampaign(null);
        setTestEmailAddress("");
      } else {
        showToast(data.error || "Test email delivery failed", "error");
      }
    } catch {
      showToast("Error sending test email", "error");
    } finally {
      setSendingTest(false);
    }
  };

  const handleToggleSubscriber = async (sub: Subscriber) => {
    try {
      const res = await fetch("/api/admin/subscribers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: sub.email, is_active: !sub.is_active }),
      });
      const data = await res.json();
      if (data.success) {
        setSubscribers((prev) =>
          prev.map((s) => (s.id === sub.id ? { ...s, is_active: !s.is_active } : s))
        );
        showToast(`Subscriber ${!sub.is_active ? "reactivated" : "unsubscribed"}`);
        fetchCampaigns();
      }
    } catch {
      showToast("Error updating subscriber", "error");
    }
  };

  // Filtered campaigns
  const filteredCampaigns = useMemo(() => {
    return campaigns.filter((c) => {
      const matchesSearch =
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.festival_type.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesFestival =
        festivalFilter === "all" ||
        c.festival_type.toLowerCase() === festivalFilter.toLowerCase();
      return matchesSearch && matchesFestival;
    });
  }, [campaigns, searchQuery, festivalFilter]);

  // Filtered subscribers
  const filteredSubscribers = useMemo(() => {
    return subscribers.filter((s) => {
      const matchesSearch = s.email.toLowerCase().includes(subscriberSearch.toLowerCase());
      const matchesFilter =
        subscriberFilter === "all" ||
        (subscriberFilter === "active" && s.is_active) ||
        (subscriberFilter === "inactive" && !s.is_active);
      return matchesSearch && matchesFilter;
    });
  }, [subscribers, subscriberSearch, subscriberFilter]);

  // Preview HTML generation
  const activePreviewHtml = useMemo(() => {
    if (previewCampaign) {
      return generateFestiveEmailHtml({
        campaignName: previewCampaign.name,
        festivalType: previewCampaign.festival_type,
        emailSubject: previewCampaign.subject,
        emailHeading: previewCampaign.heading,
        emailContent: previewCampaign.message,
        bannerImage: previewCampaign.banner_image,
        discountPercentage: previewCampaign.discount_percent,
        couponCode: previewCampaign.coupon_code,
        ctaText: previewCampaign.cta_text,
        ctaUrl: previewCampaign.cta_url,
        emailTheme: previewCampaign.email_theme || "clean-white",
        bannerBg: previewCampaign.banner_bg || "#FFFFFF",
        offerStartDate: previewCampaign.offer_start_date || null,
        offerEndDate: previewCampaign.offer_end_date || null,
        storeName: storeSettings.store_name ? `${storeSettings.store_name} Florist & Event Decor` : undefined,
        storeAddress: previewCampaign.footer_address || storeSettings.store_address,
        storePhone: storeSettings.store_phone,
        subscriberEmail: "customer@example.com",
        unsubscribeUrl: "https://occasionswithflowers.com/unsubscribe",
      });
    }
    return "";
  }, [previewCampaign, storeSettings]);

  return (
    <div style={{ padding: "0 4px 60px" }}>
      {/* Toast Notification */}
      {toast && (
        <div
          style={{
            position: "fixed",
            bottom: 24,
            right: 24,
            zIndex: 9999,
            backgroundColor: toast.type === "error" ? "#EF4444" : "#10B981",
            color: "#FFFFFF",
            padding: "12px 20px",
            borderRadius: 12,
            boxShadow: "0 10px 25px rgba(0,0,0,0.15)",
            fontSize: 14,
            fontWeight: 600,
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          {toast.type === "error" ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Header Banner */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 16,
          marginBottom: 28,
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                backgroundColor: "#FCE7F3",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#DB2777",
              }}
            >
              <Sparkles size={20} />
            </div>
            <h2 style={{ fontSize: 22, fontWeight: 800, color: "#111827", margin: 0 }}>
              Festive Email Campaigns
            </h2>
          </div>
          <p style={{ fontSize: 14, color: "#6B7280", margin: "6px 0 0" }}>
            Create, schedule, and send festival marketing newsletters to your subscribed customers.
          </p>
        </div>

        <div style={{ display: "flex", gap: 12 }}>
          <button
            onClick={() => {
              setIsSubscribersOpen(true);
              fetchSubscribers();
            }}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              backgroundColor: "#FFFFFF",
              color: "#374151",
              border: "1px solid #D1D5DB",
              padding: "10px 18px",
              borderRadius: 10,
              fontSize: 14,
              fontWeight: 600,
              cursor: "pointer",
              boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
            }}
          >
            <Users size={16} /> Manage Subscribers ({stats.activeSubscribers})
          </button>

          <button
            onClick={openCreateModal}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              backgroundColor: "#DB2777",
              color: "#FFFFFF",
              border: "none",
              padding: "10px 20px",
              borderRadius: 10,
              fontSize: 14,
              fontWeight: 700,
              cursor: "pointer",
              boxShadow: "0 4px 12px rgba(219, 39, 119, 0.25)",
            }}
          >
            <Plus size={18} /> Create Campaign
          </button>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
          gap: 16,
          marginBottom: 28,
        }}
      >
        <div
          style={{
            backgroundColor: "#FFFFFF",
            borderRadius: 16,
            padding: "20px 24px",
            border: "1px solid #E5E7EB",
            boxShadow: "0 2px 8px rgba(0,0,0,0.02)",
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 600, color: "#6B7280", marginBottom: 6 }}>
            Active Subscribers
          </div>
          <div style={{ fontSize: 28, fontWeight: 800, color: "#059669" }}>
            {stats.activeSubscribers}
          </div>
          <div style={{ fontSize: 12, color: "#9CA3AF", marginTop: 4 }}>
            Subscribed via store footer
          </div>
        </div>

        <div
          style={{
            backgroundColor: "#FFFFFF",
            borderRadius: 16,
            padding: "20px 24px",
            border: "1px solid #E5E7EB",
            boxShadow: "0 2px 8px rgba(0,0,0,0.02)",
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 600, color: "#6B7280", marginBottom: 6 }}>
            Total Campaigns
          </div>
          <div style={{ fontSize: 28, fontWeight: 800, color: "#111827" }}>
            {stats.totalCampaigns}
          </div>
          <div style={{ fontSize: 12, color: "#9CA3AF", marginTop: 4 }}>
            Drafts, scheduled &amp; sent
          </div>
        </div>

        <div
          style={{
            backgroundColor: "#FFFFFF",
            borderRadius: 16,
            padding: "20px 24px",
            border: "1px solid #E5E7EB",
            boxShadow: "0 2px 8px rgba(0,0,0,0.02)",
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 600, color: "#6B7280", marginBottom: 6 }}>
            Scheduled
          </div>
          <div style={{ fontSize: 28, fontWeight: 800, color: "#D97706" }}>
            {stats.scheduledCampaigns}
          </div>
          <div style={{ fontSize: 12, color: "#9CA3AF", marginTop: 4 }}>
            Pending automated dispatch
          </div>
        </div>

        <div
          style={{
            backgroundColor: "#FFFFFF",
            borderRadius: 16,
            padding: "20px 24px",
            border: "1px solid #E5E7EB",
            boxShadow: "0 2px 8px rgba(0,0,0,0.02)",
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 600, color: "#6B7280", marginBottom: 6 }}>
            Delivered Campaigns
          </div>
          <div style={{ fontSize: 28, fontWeight: 800, color: "#DB2777" }}>
            {stats.sentCampaigns}
          </div>
          <div style={{ fontSize: 12, color: "#9CA3AF", marginTop: 4 }}>
            Successfully dispatched
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 16,
          padding: "16px 20px",
          border: "1px solid #E5E7EB",
          marginBottom: 20,
          display: "flex",
          flexWrap: "wrap",
          gap: 14,
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", gap: 12, flex: 1, minWidth: 260 }}>
          <div style={{ position: "relative", flex: 1 }}>
            <Search
              size={16}
              style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#9CA3AF" }}
            />
            <input
              type="text"
              placeholder="Search campaigns by name, subject, or festival..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: "100%",
                padding: "8px 12px 8px 36px",
                borderRadius: 8,
                border: "1px solid #D1D5DB",
                fontSize: 14,
                outline: "none",
              }}
            />
          </div>

          <select
            value={festivalFilter}
            onChange={(e) => setFestivalFilter(e.target.value)}
            style={{
              padding: "8px 14px",
              borderRadius: 8,
              border: "1px solid #D1D5DB",
              fontSize: 14,
              backgroundColor: "#FFFFFF",
              color: "#374151",
            }}
          >
            <option value="all">All Festivals</option>
            {PREDEFINED_FESTIVALS.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={fetchCampaigns}
          title="Refresh campaigns"
          style={{
            backgroundColor: "#F3F4F6",
            border: "1px solid #E5E7EB",
            borderRadius: 8,
            padding: "8px 12px",
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            fontSize: 13,
            color: "#4B5563",
          }}
        >
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* Campaigns Table */}
      <div
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 16,
          border: "1px solid #E5E7EB",
          overflow: "hidden",
          boxShadow: "0 2px 8px rgba(0,0,0,0.02)",
        }}
      >
        {loading ? (
          <div style={{ padding: "60px 20px", textAlign: "center", color: "#6B7280" }}>
            <Loader2 size={24} className="animate-spin" style={{ margin: "0 auto 12px" }} />
            <div>Loading campaigns...</div>
          </div>
        ) : filteredCampaigns.length === 0 ? (
          <div style={{ padding: "60px 20px", textAlign: "center" }}>
            <Mail size={40} color="#D1D5DB" style={{ margin: "0 auto 12px" }} />
            <h3 style={{ fontSize: 16, fontWeight: 700, color: "#1F2937", margin: "0 0 6px" }}>
              No Campaigns Found
            </h3>
            <p style={{ fontSize: 14, color: "#6B7280", margin: "0 0 16px" }}>
              {campaigns.length === 0
                ? "You haven't created any festive email campaigns yet."
                : "No campaigns matched your search filter."}
            </p>
            {campaigns.length === 0 && (
              <button
                onClick={openCreateModal}
                style={{
                  backgroundColor: "#DB2777",
                  color: "#FFFFFF",
                  border: "none",
                  padding: "9px 20px",
                  borderRadius: 8,
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Create Your First Campaign
              </button>
            )}
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, textAlign: "left" }}>
              <thead>
                <tr style={{ backgroundColor: "#F9FAFB", borderBottom: "1px solid #E5E7EB", color: "#6B7280", fontWeight: 700 }}>
                  <th style={{ padding: "14px 20px" }}>Campaign Name</th>
                  <th style={{ padding: "14px 16px" }}>Festival / Occasion</th>
                  <th style={{ padding: "14px 16px" }}>Subject Line</th>
                  <th style={{ padding: "14px 16px" }}>Timing / Date</th>
                  <th style={{ padding: "14px 16px" }}>Recipients</th>
                  <th style={{ padding: "14px 16px" }}>Status</th>
                  <th style={{ padding: "14px 20px", textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCampaigns.map((c) => {
                  const isSent = c.status === "sent";
                  const isScheduled = c.status === "scheduled";
                  const isDraft = c.status === "draft";

                  return (
                    <tr
                      key={c.id}
                      style={{
                        borderBottom: "1px solid #F3F4F6",
                        transition: "background-color 0.15s ease",
                      }}
                    >
                      <td style={{ padding: "14px 20px", fontWeight: 700, color: "#111827" }}>
                        <div>{c.name}</div>
                        <div style={{ fontSize: 11, color: "#9CA3AF", fontWeight: 400, marginTop: 2 }}>
                          Created {c.created_at ? new Date(c.created_at).toLocaleDateString() : ""}
                        </div>
                      </td>

                      <td style={{ padding: "14px 16px" }}>
                        <span
                          style={{
                            display: "inline-block",
                            padding: "4px 10px",
                            borderRadius: 9999,
                            fontSize: 12,
                            fontWeight: 600,
                            backgroundColor: "#FDF2F8",
                            color: "#BE185D",
                            border: "1px solid #FCE7F3",
                          }}
                        >
                          {c.festival_type}
                        </span>
                      </td>

                      <td style={{ padding: "14px 16px", color: "#374151", maxWidth: 220 }}>
                        <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={c.subject}>
                          {c.subject}
                        </div>
                        {c.coupon_code && (
                          <div style={{ fontSize: 11, color: "#059669", fontWeight: 600, marginTop: 2 }}>
                            Code: {c.coupon_code} {c.discount_percent ? `(${c.discount_percent}% OFF)` : ""}
                          </div>
                        )}
                        {(c.offer_start_date || c.offer_end_date) && (
                          <div style={{ fontSize: 11, color: "#6B7280", marginTop: 2 }}>
                            {formatOfferDateRange(c.offer_start_date, c.offer_end_date)}
                          </div>
                        )}
                      </td>

                      <td style={{ padding: "14px 16px", color: "#6B7280" }}>
                        {c.sent_at ? (
                          <span title={new Date(c.sent_at).toLocaleString()}>
                            Sent {new Date(c.sent_at).toLocaleDateString()}
                          </span>
                        ) : c.scheduled_at ? (
                          <span style={{ color: "#D97706", fontWeight: 600 }}>
                            {new Date(c.scheduled_at).toLocaleString([], { dateStyle: "short", timeStyle: "short" })}
                          </span>
                        ) : (
                          <span style={{ color: "#9CA3AF" }}>Immediate</span>
                        )}
                      </td>

                      <td style={{ padding: "14px 16px", color: "#374151", fontWeight: 600 }}>
                        {isSent ? c.recipient_count || 0 : stats.activeSubscribers}
                      </td>

                      <td style={{ padding: "14px 16px" }}>
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 4,
                            padding: "4px 9px",
                            borderRadius: 6,
                            fontSize: 11.5,
                            fontWeight: 700,
                            textTransform: "capitalize",
                            backgroundColor:
                              c.status === "sent"
                                ? "#ECFDF5"
                                : c.status === "scheduled"
                                ? "#FEF3C7"
                                : c.status === "sending"
                                ? "#EFF6FF"
                                : "#F3F4F6",
                            color:
                              c.status === "sent"
                                ? "#065F46"
                                : c.status === "scheduled"
                                ? "#92400E"
                                : c.status === "sending"
                                ? "#1E40AF"
                                : "#4B5563",
                          }}
                        >
                          {c.status}
                        </span>
                      </td>

                      <td style={{ padding: "14px 20px", textAlign: "right" }}>
                        <div style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                          <button
                            onClick={() => setPreviewCampaign(c)}
                            title="Preview Email (Desktop & Mobile)"
                            style={{
                              backgroundColor: "#F9FAFB",
                              border: "1px solid #E5E7EB",
                              borderRadius: 6,
                              padding: "6px 8px",
                              cursor: "pointer",
                              color: "#374151",
                            }}
                          >
                            <Eye size={15} />
                          </button>

                          <button
                            onClick={() => {
                              setTestModalCampaign(c);
                              setTestEmailAddress("");
                            }}
                            title="Send Test Email"
                            style={{
                              backgroundColor: "#F0FDF4",
                              border: "1px solid #BBF7D0",
                              borderRadius: 6,
                              padding: "6px 8px",
                              cursor: "pointer",
                              color: "#16A34A",
                            }}
                          >
                            <Mail size={15} />
                          </button>

                          {!isSent && (
                            <button
                              onClick={() => setSendConfirmCampaign(c)}
                              title="Send Campaign Now to All Subscribers"
                              style={{
                                backgroundColor: "#FDF2F8",
                                border: "1px solid #FBCFE8",
                                borderRadius: 6,
                                padding: "6px 8px",
                                cursor: "pointer",
                                color: "#DB2777",
                              }}
                            >
                              <Send size={15} />
                            </button>
                          )}

                          <button
                            onClick={() => openEditModal(c)}
                            title="Edit Campaign"
                            style={{
                              backgroundColor: "#F9FAFB",
                              border: "1px solid #E5E7EB",
                              borderRadius: 6,
                              padding: "6px 8px",
                              cursor: "pointer",
                              color: "#4B5563",
                            }}
                          >
                            <Edit2 size={15} />
                          </button>

                          <button
                            onClick={() => handleDuplicate(c)}
                            title="Duplicate Campaign"
                            style={{
                              backgroundColor: "#F9FAFB",
                              border: "1px solid #E5E7EB",
                              borderRadius: 6,
                              padding: "6px 8px",
                              cursor: "pointer",
                              color: "#4B5563",
                            }}
                          >
                            <Copy size={15} />
                          </button>

                          <button
                            onClick={() => setDeleteConfirmId(c.id)}
                            title="Delete Campaign"
                            style={{
                              backgroundColor: "#FEF2F2",
                              border: "1px solid #FECACA",
                              borderRadius: 6,
                              padding: "6px 8px",
                              cursor: "pointer",
                              color: "#DC2626",
                            }}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ================= CREATE / EDIT MODAL ================= */}
      {isFormOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 999,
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
              maxWidth: 760,
              maxHeight: "90vh",
              overflowY: "auto",
              boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
              display: "flex",
              flexDirection: "column",
            }}
          >
            {/* Header */}
            <div
              style={{
                padding: "20px 24px",
                borderBottom: "1px solid #E5E7EB",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                position: "sticky",
                top: 0,
                backgroundColor: "#FFFFFF",
                zIndex: 10,
              }}
            >
              <div>
                <h3 style={{ fontSize: 18, fontWeight: 800, color: "#111827", margin: 0 }}>
                  {editingCampaign ? "Edit Festive Campaign" : "Create Festive Campaign"}
                </h3>
                <p style={{ fontSize: 13, color: "#6B7280", margin: "4px 0 0" }}>
                  Design promotional emails tailored for upcoming festivals and seasonal offers.
                </p>
              </div>
              <button
                onClick={() => setIsFormOpen(false)}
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

            {/* Form Fields */}
            <div style={{ padding: "24px", display: "flex", flexDirection: "column", gap: 18 }}>
              {/* Campaign Name */}
              <div id="field-name">
                <label style={{ display: "block", fontSize: 13, fontWeight: 700, color: "#374151", marginBottom: 6 }}>
                  Campaign Name (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. New Year 2027 Mega Flower Sale (auto-generated if left blank)"
                  value={formData.name}
                  onChange={(e) => {
                    setFormData({ ...formData, name: e.target.value });
                    if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: "" }));
                  }}
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    borderRadius: 8,
                    border: fieldErrors.name ? "1.5px solid #EF4444" : "1px solid #D1D5DB",
                    fontSize: 14,
                  }}
                />
                {fieldErrors.name && (
                  <div style={{ color: "#EF4444", fontSize: 12, marginTop: 4, display: "flex", alignItems: "center", gap: 4 }}>
                    <AlertCircle size={13} />
                    <span>{fieldErrors.name}</span>
                  </div>
                )}
              </div>

              {/* Festival Type Selection */}
              <div style={{ display: "grid", gridTemplateColumns: formData.festival_type === "Custom Occasion" ? "1fr 1fr" : "1fr", gap: 16 }}>
                <div id="field-festival_type">
                  <label style={{ display: "block", fontSize: 13, fontWeight: 700, color: "#374151", marginBottom: 6 }}>
                    Festival / Occasion *
                  </label>
                  <select
                    value={formData.festival_type}
                    onChange={(e) => {
                      setFormData({ ...formData, festival_type: e.target.value });
                      if (fieldErrors.festival_type) setFieldErrors((p) => ({ ...p, festival_type: "" }));
                    }}
                    style={{
                      width: "100%",
                      padding: "10px 14px",
                      borderRadius: 8,
                      border: fieldErrors.festival_type ? "1.5px solid #EF4444" : "1px solid #D1D5DB",
                      fontSize: 14,
                      backgroundColor: "#FFFFFF",
                    }}
                  >
                    {PREDEFINED_FESTIVALS.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.festival_type && (
                    <div style={{ color: "#EF4444", fontSize: 12, marginTop: 4, display: "flex", alignItems: "center", gap: 4 }}>
                      <AlertCircle size={13} />
                      <span>{fieldErrors.festival_type}</span>
                    </div>
                  )}
                </div>

                {formData.festival_type === "Custom Occasion" && (
                  <div id="field-custom_festival">
                    <label style={{ display: "block", fontSize: 13, fontWeight: 700, color: "#374151", marginBottom: 6 }}>
                      Custom Festival Name *
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Grand Reopening / Spring Bloom"
                      value={formData.custom_festival}
                      onChange={(e) => {
                        setFormData({ ...formData, custom_festival: e.target.value });
                        if (fieldErrors.custom_festival) setFieldErrors((p) => ({ ...p, custom_festival: "" }));
                      }}
                      style={{
                        width: "100%",
                        padding: "10px 14px",
                        borderRadius: 8,
                        border: fieldErrors.custom_festival ? "1.5px solid #EF4444" : "1px solid #D1D5DB",
                        fontSize: 14,
                      }}
                    />
                    {fieldErrors.custom_festival && (
                      <div style={{ color: "#EF4444", fontSize: 12, marginTop: 4, display: "flex", alignItems: "center", gap: 4 }}>
                        <AlertCircle size={13} />
                        <span>{fieldErrors.custom_festival}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Subject Line */}
              <div id="field-subject">
                <label style={{ display: "block", fontSize: 13, fontWeight: 700, color: "#374151", marginBottom: 6 }}>
                  Email Subject Line *
                </label>
                <input
                  type="text"
                  placeholder="e.g. 🌸 Celebrate New Year 2027 with Special Bloom Offers!"
                  value={formData.subject}
                  onChange={(e) => {
                    setFormData({ ...formData, subject: e.target.value });
                    if (fieldErrors.subject) setFieldErrors((p) => ({ ...p, subject: "" }));
                  }}
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    borderRadius: 8,
                    border: fieldErrors.subject ? "1.5px solid #EF4444" : "1px solid #D1D5DB",
                    fontSize: 14,
                  }}
                />
                {fieldErrors.subject && (
                  <div style={{ color: "#EF4444", fontSize: 12, marginTop: 4, display: "flex", alignItems: "center", gap: 4 }}>
                    <AlertCircle size={13} />
                    <span>{fieldErrors.subject}</span>
                  </div>
                )}
              </div>

              {/* Heading */}
              <div id="field-heading">
                <label style={{ display: "block", fontSize: 13, fontWeight: 700, color: "#374151", marginBottom: 6 }}>
                  Email Hero Heading *
                </label>
                <input
                  type="text"
                  placeholder="e.g. New Year 2027 Is Your Sign to Gift Fresh Blooms"
                  value={formData.heading}
                  onChange={(e) => {
                    setFormData({ ...formData, heading: e.target.value });
                    if (fieldErrors.heading) setFieldErrors((p) => ({ ...p, heading: "" }));
                  }}
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    borderRadius: 8,
                    border: fieldErrors.heading ? "1.5px solid #EF4444" : "1px solid #D1D5DB",
                    fontSize: 14,
                  }}
                />
                {fieldErrors.heading && (
                  <div style={{ color: "#EF4444", fontSize: 12, marginTop: 4, display: "flex", alignItems: "center", gap: 4 }}>
                    <AlertCircle size={13} />
                    <span>{fieldErrors.heading}</span>
                  </div>
                )}
              </div>

              {/* Promotional Message */}
              <div id="field-message">
                <label style={{ display: "block", fontSize: 13, fontWeight: 700, color: "#374151", marginBottom: 6 }}>
                  Promotional Message *
                </label>
                <textarea
                  rows={4}
                  placeholder="Welcome the special occasion with hand-picked roses, lilies, and custom luxury hampers crafted by Occasions Calicut..."
                  value={formData.message}
                  onChange={(e) => {
                    setFormData({ ...formData, message: e.target.value });
                    if (fieldErrors.message) setFieldErrors((p) => ({ ...p, message: "" }));
                  }}
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    borderRadius: 8,
                    border: fieldErrors.message ? "1.5px solid #EF4444" : "1px solid #D1D5DB",
                    fontSize: 14,
                    fontFamily: "inherit",
                  }}
                />
                {fieldErrors.message && (
                  <div style={{ color: "#EF4444", fontSize: 12, marginTop: 4, display: "flex", alignItems: "center", gap: 4 }}>
                    <AlertCircle size={13} />
                    <span>{fieldErrors.message}</span>
                  </div>
                )}
              </div>

              {/* Promotional Banner Upload */}
              <div id="field-banner_image">
                <label style={{ display: "block", fontSize: 13, fontWeight: 700, color: "#374151", marginBottom: 6 }}>
                  Promotional Banner Image (Desktop &amp; Mobile Responsive, Optional)
                </label>
                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <input
                    type="text"
                    placeholder="https://res.cloudinary.com/... or upload image"
                    value={formData.banner_image}
                    onChange={(e) => {
                      setFormData({ ...formData, banner_image: e.target.value });
                      if (fieldErrors.banner_image) setFieldErrors((p) => ({ ...p, banner_image: "" }));
                    }}
                    style={{
                      flex: 1,
                      padding: "10px 14px",
                      borderRadius: 8,
                      border: fieldErrors.banner_image ? "1.5px solid #EF4444" : "1px solid #D1D5DB",
                      fontSize: 14,
                    }}
                  />
                  <label
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      backgroundColor: "#F3F4F6",
                      color: "#374151",
                      border: "1px solid #D1D5DB",
                      padding: "10px 16px",
                      borderRadius: 8,
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    {uploadingBanner ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Upload size={16} />
                    )}
                    <span>{uploadingBanner ? "Uploading..." : "Upload Banner"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: "none" }}
                      onChange={handleBannerUpload}
                      disabled={uploadingBanner}
                    />
                  </label>
                </div>
                {fieldErrors.banner_image && (
                  <div style={{ color: "#EF4444", fontSize: 12, marginTop: 4, display: "flex", alignItems: "center", gap: 4 }}>
                    <AlertCircle size={13} />
                    <span>{fieldErrors.banner_image}</span>
                  </div>
                )}

                {formData.banner_image && (
                  <div
                    style={{
                      marginTop: 10,
                      position: "relative",
                      borderRadius: 12,
                      overflow: "hidden",
                      border: "1px solid #E5E7EB",
                      backgroundColor: formData.banner_bg || "#FFFFFF",
                      padding: 8,
                      maxHeight: 196,
                    }}
                  >
                    <img
                      src={formData.banner_image}
                      alt="Banner Preview"
                      style={{ width: "100%", height: 180, objectFit: "contain", display: "block" }}
                    />
                    <button
                      onClick={() => setFormData({ ...formData, banner_image: "" })}
                      style={{
                        position: "absolute",
                        top: 8,
                        right: 8,
                        backgroundColor: "rgba(0,0,0,0.6)",
                        color: "#FFFFFF",
                        border: "none",
                        borderRadius: "50%",
                        width: 24,
                        height: 24,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}
              </div>

              {/* Email Design & Theme Format Customization */}
              <div
                style={{
                  backgroundColor: "#F9FAFB",
                  border: "1px solid #E5E7EB",
                  borderRadius: 12,
                  padding: 16,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                  <Palette size={16} color="#DB2777" />
                  <span style={{ fontSize: 13, fontWeight: 700, color: "#374151" }}>
                    Email Design &amp; Color Format (No Dark/Black Background)
                  </span>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))", gap: 10, marginBottom: 14 }}>
                  {EMAIL_THEME_OPTIONS.map((opt) => {
                    const selected = formData.email_theme === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setFormData({ ...formData, email_theme: opt.value })}
                        style={{
                          textAlign: "left",
                          padding: "10px 12px",
                          borderRadius: 10,
                          border: selected ? "2px solid #DB2777" : "1px solid #D1D5DB",
                          backgroundColor: selected ? "#FDF2F8" : "#FFFFFF",
                          cursor: "pointer",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                          <span
                            style={{
                              width: 14,
                              height: 14,
                              borderRadius: "50%",
                              backgroundColor: opt.swatch,
                              border: "1px solid #CBD5E1",
                              flexShrink: 0,
                            }}
                          />
                          <span style={{ fontSize: 12.5, fontWeight: 700, color: "#111827" }}>
                            {opt.label}
                          </span>
                        </div>
                        <div style={{ fontSize: 11, color: "#6B7280", lineHeight: 1.35 }}>
                          {opt.description}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 12.5, fontWeight: 600, color: "#374151" }}>
                    Banner / Image Background:
                  </span>
                  {[
                    { label: "Pure White", color: "#FFFFFF" },
                    { label: "Soft Blush", color: "#FDF2F8" },
                    { label: "Soft Mint", color: "#F0FDF4" },
                    { label: "Warm Cream", color: "#FFFBEB" },
                  ].map((bg) => (
                    <button
                      key={bg.color}
                      type="button"
                      onClick={() => setFormData({ ...formData, banner_bg: bg.color })}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                        padding: "5px 10px",
                        borderRadius: 8,
                        border: formData.banner_bg === bg.color ? "1.5px solid #DB2777" : "1px solid #D1D5DB",
                        backgroundColor: "#FFFFFF",
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      <span
                        style={{
                          width: 12,
                          height: 12,
                          borderRadius: 3,
                          backgroundColor: bg.color,
                          border: "1px solid #CBD5E1",
                        }}
                      />
                      {bg.label}
                    </button>
                  ))}
                  <label style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, color: "#6B7280" }}>
                    Custom:
                    <input
                      type="color"
                      value={formData.banner_bg || "#FFFFFF"}
                      onChange={(e) => setFormData({ ...formData, banner_bg: e.target.value })}
                      style={{ width: 28, height: 24, border: "1px solid #D1D5DB", borderRadius: 4, padding: 0, cursor: "pointer" }}
                    />
                  </label>
                </div>

                {/* Editable Footer Location / Store Address */}
                <div style={{ marginTop: 16, paddingTop: 14, borderTop: "1px solid #E5E7EB" }}>
                  <label style={{ display: "block", fontSize: 12.5, fontWeight: 700, color: "#374151", marginBottom: 6 }}>
                    Email Footer Shop Location / Address
                  </label>
                  <div style={{ position: "relative" }}>
                    <MapPin
                      size={15}
                      style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)", color: "#9CA3AF" }}
                    />
                    <input
                      type="text"
                      placeholder={storeSettings.store_address || "Enter shop address for email footer"}
                      value={formData.footer_address}
                      onChange={(e) => setFormData({ ...formData, footer_address: e.target.value })}
                      style={{
                        width: "100%",
                        padding: "9px 12px 9px 34px",
                        borderRadius: 8,
                        border: "1px solid #D1D5DB",
                        fontSize: 13,
                        backgroundColor: "#FFFFFF",
                      }}
                    />
                  </div>
                  <label
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 7,
                      marginTop: 8,
                      fontSize: 12,
                      color: "#4B5563",
                      cursor: "pointer",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={formData.updateStoreAddressGlobally}
                      onChange={(e) =>
                        setFormData({ ...formData, updateStoreAddressGlobally: e.target.checked })
                      }
                    />
                    <span>
                      Also save as default shop location across Website &amp; All Emails (Store Branding)
                    </span>
                  </label>
                </div>
              </div>

              {/* Offer Details: Discount & Coupon */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <div>
                  <label style={{ display: "block", fontSize: 13, fontWeight: 700, color: "#374151", marginBottom: 6 }}>
                    Discount Percentage (Optional)
                  </label>
                  <div style={{ position: "relative" }}>
                    <Percent
                      size={16}
                      style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#9CA3AF" }}
                    />
                    <input
                      type="number"
                      min="0"
                      max="100"
                      placeholder="e.g. 20"
                      value={formData.discount_percent}
                      onChange={(e) => setFormData({ ...formData, discount_percent: e.target.value })}
                      style={{
                        width: "100%",
                        padding: "10px 14px 10px 36px",
                        borderRadius: 8,
                        border: "1px solid #D1D5DB",
                        fontSize: 14,
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 13, fontWeight: 700, color: "#374151", marginBottom: 6 }}>
                    Coupon Code (Optional)
                  </label>
                  <div style={{ position: "relative" }}>
                    <Tag
                      size={16}
                      style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#9CA3AF" }}
                    />
                    <input
                      type="text"
                      placeholder="e.g. NEWYEAR2027"
                      value={formData.coupon_code}
                      onChange={(e) => setFormData({ ...formData, coupon_code: e.target.value.toUpperCase() })}
                      style={{
                        width: "100%",
                        padding: "10px 14px 10px 36px",
                        borderRadius: 8,
                        border: "1px solid #D1D5DB",
                        fontSize: 14,
                        textTransform: "uppercase",
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Offer Validity Dates (Shown in Email & Enforced on Coupon) */}
              <div
                style={{
                  backgroundColor: "#FFFDF9",
                  border: "1px solid #FDE68A",
                  borderRadius: 12,
                  padding: 14,
                }}
              >
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                  <div>
                    <label style={{ display: "block", fontSize: 12.5, fontWeight: 700, color: "#374151", marginBottom: 6 }}>
                      Offer Start Date (Optional)
                    </label>
                    <input
                      type="date"
                      value={formData.offer_start_date}
                      onChange={(e) => {
                        setFormData({ ...formData, offer_start_date: e.target.value });
                        if (fieldErrors.offer_end_date) setFieldErrors((p) => ({ ...p, offer_end_date: "" }));
                      }}
                      style={{
                        width: "100%",
                        padding: "9px 12px",
                        borderRadius: 8,
                        border: "1px solid #D1D5DB",
                        fontSize: 13.5,
                        backgroundColor: "#FFFFFF",
                      }}
                    />
                  </div>

                  <div id="field-offer_end_date">
                    <label style={{ display: "block", fontSize: 12.5, fontWeight: 700, color: "#374151", marginBottom: 6 }}>
                      Offer End Date (Auto-expires after date)
                    </label>
                    <input
                      type="date"
                      value={formData.offer_end_date}
                      min={formData.offer_start_date || undefined}
                      onChange={(e) => {
                        setFormData({ ...formData, offer_end_date: e.target.value });
                        if (fieldErrors.offer_end_date) setFieldErrors((p) => ({ ...p, offer_end_date: "" }));
                      }}
                      style={{
                        width: "100%",
                        padding: "9px 12px",
                        borderRadius: 8,
                        border: fieldErrors.offer_end_date ? "1.5px solid #EF4444" : "1px solid #D1D5DB",
                        fontSize: 13.5,
                        backgroundColor: "#FFFFFF",
                      }}
                    />
                    {fieldErrors.offer_end_date && (
                      <div style={{ color: "#EF4444", fontSize: 11.5, marginTop: 4 }}>
                        {fieldErrors.offer_end_date}
                      </div>
                    )}
                  </div>
                </div>
                <div style={{ fontSize: 11.5, color: "#6B7280", marginTop: 8 }}>
                  {(formData.offer_start_date || formData.offer_end_date)
                    ? `Email Preview: "${formatOfferDateRange(formData.offer_start_date, formData.offer_end_date)}" — Coupon becomes invalid automatically after end date or if campaign is deleted.`
                    : "Choose start and end dates (e.g., Dec 1 to Dec 30) to show validity in the email and auto-expire the coupon afterward."}
                </div>
              </div>

              {/* CTA Details */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <div>
                  <label style={{ display: "block", fontSize: 13, fontWeight: 700, color: "#374151", marginBottom: 6 }}>
                    CTA Button Text
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Shop Festive Collection"
                    value={formData.cta_text}
                    onChange={(e) => setFormData({ ...formData, cta_text: e.target.value })}
                    style={{
                      width: "100%",
                      padding: "10px 14px",
                      borderRadius: 8,
                      border: "1px solid #D1D5DB",
                      fontSize: 14,
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 13, fontWeight: 700, color: "#374151", marginBottom: 6 }}>
                    Target Redirect URL
                  </label>
                  <input
                    type="url"
                    placeholder="https://occasionswithflowers.com"
                    value={formData.cta_url}
                    onChange={(e) => setFormData({ ...formData, cta_url: e.target.value })}
                    style={{
                      width: "100%",
                      padding: "10px 14px",
                      borderRadius: 8,
                      border: "1px solid #D1D5DB",
                      fontSize: 14,
                    }}
                  />
                </div>
              </div>

              {/* Timing Selection */}
              <div
                style={{
                  backgroundColor: "#F9FAFB",
                  border: "1px solid #E5E7EB",
                  borderRadius: 12,
                  padding: 16,
                }}
              >
                <div style={{ fontSize: 13, fontWeight: 700, color: "#374151", marginBottom: 10 }}>
                  Campaign Delivery Timing
                </div>

                <div style={{ display: "flex", gap: 20, marginBottom: formData.sendTiming === "scheduled" ? 14 : 0 }}>
                  <label style={{ display: "inline-flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: 14 }}>
                    <input
                      type="radio"
                      name="sendTiming"
                      value="immediate"
                      checked={formData.sendTiming === "immediate"}
                      onChange={() => setFormData({ ...formData, sendTiming: "immediate" })}
                    />
                    <span>Send Immediately upon trigger / Save as Draft</span>
                  </label>

                  <label style={{ display: "inline-flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: 14 }}>
                    <input
                      type="radio"
                      name="sendTiming"
                      value="scheduled"
                      checked={formData.sendTiming === "scheduled"}
                      onChange={() => setFormData({ ...formData, sendTiming: "scheduled" })}
                    />
                    <span>Schedule for Date &amp; Time</span>
                  </label>
                </div>

                {formData.sendTiming === "scheduled" && (
                  <div id="field-scheduled_at" style={{ marginTop: 8 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <Calendar size={18} color="#D97706" />
                      <input
                        type="datetime-local"
                        value={formData.scheduled_at}
                        onChange={(e) => {
                          setFormData({ ...formData, scheduled_at: e.target.value });
                          if (fieldErrors.scheduled_at) setFieldErrors((p) => ({ ...p, scheduled_at: "" }));
                        }}
                        style={{
                          padding: "8px 12px",
                          borderRadius: 8,
                          border: fieldErrors.scheduled_at ? "1.5px solid #EF4444" : "1px solid #D1D5DB",
                          fontSize: 14,
                        }}
                      />
                      <span style={{ fontSize: 12, color: "#6B7280" }}>
                        Emails will automatically trigger on scheduled date.
                      </span>
                    </div>
                    {fieldErrors.scheduled_at && (
                      <div style={{ color: "#EF4444", fontSize: 12, marginTop: 4, display: "flex", alignItems: "center", gap: 4 }}>
                        <AlertCircle size={13} />
                        <span>{fieldErrors.scheduled_at}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Footer Actions */}
            <div
              style={{
                padding: "16px 24px",
                borderTop: "1px solid #E5E7EB",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                backgroundColor: "#F9FAFB",
                position: "sticky",
                bottom: 0,
                zIndex: 10,
              }}
            >
              <button
                onClick={() => {
                  setPreviewCampaign({
                    id: "temp",
                    name: formData.name || "Preview Campaign",
                    festival_type: formData.festival_type === "Custom Occasion" ? formData.custom_festival || "Festive" : formData.festival_type,
                    subject: formData.subject || "Festive Greetings from Occasions",
                    heading: formData.heading || "Special Festive Celebration",
                    message: formData.message || "Celebrate the festival of joy with fresh blossoms and gifts from Occasions.",
                    banner_image: formData.banner_image,
                    discount_percent: formData.discount_percent ? Number(formData.discount_percent) : null,
                    coupon_code: formData.coupon_code,
                    cta_text: formData.cta_text,
                    cta_url: formData.cta_url,
                    email_theme: formData.email_theme,
                    banner_bg: formData.banner_bg,
                    footer_address: formData.footer_address.trim() || storeSettings.store_address || null,
                    offer_start_date: formData.offer_start_date || null,
                    offer_end_date: formData.offer_end_date || null,
                    status: "draft",
                  });
                }}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  backgroundColor: "#FFFFFF",
                  border: "1px solid #D1D5DB",
                  padding: "9px 16px",
                  borderRadius: 8,
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                <Eye size={16} /> Live Preview
              </button>

              <div style={{ display: "flex", gap: 10 }}>
                <button
                  onClick={() => handleSaveCampaign(true)}
                  disabled={savingCampaign}
                  style={{
                    backgroundColor: "#FFFFFF",
                    border: "1px solid #D1D5DB",
                    padding: "9px 18px",
                    borderRadius: 8,
                    fontSize: 14,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Save as Draft
                </button>

                <button
                  onClick={() => handleSaveCampaign(false)}
                  disabled={savingCampaign}
                  style={{
                    backgroundColor: "#DB2777",
                    color: "#FFFFFF",
                    border: "none",
                    padding: "9px 22px",
                    borderRadius: 8,
                    fontSize: 14,
                    fontWeight: 700,
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  {savingCampaign ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : formData.sendTiming === "scheduled" ? (
                    <Calendar size={16} />
                  ) : (
                    <CheckCircle2 size={16} />
                  )}
                  <span>{formData.sendTiming === "scheduled" ? "Schedule Campaign" : "Save Campaign"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= LIVE PREVIEW MODAL ================= */}
      {previewCampaign && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1000,
            backgroundColor: "rgba(0,0,0,0.65)",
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
              maxWidth: previewDevice === "desktop" ? 820 : 440,
              height: "90vh",
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
              boxShadow: "0 25px 50px rgba(0,0,0,0.25)",
              transition: "max-width 0.25s ease",
            }}
          >
            {/* Preview Toolbar */}
            <div
              style={{
                padding: "14px 20px",
                borderBottom: "1px solid #E5E7EB",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                backgroundColor: "#F9FAFB",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontSize: 14, fontWeight: 700, color: "#111827" }}>
                  Email Preview: {previewCampaign.name}
                </span>

                {/* Device switch buttons */}
                <div style={{ display: "inline-flex", backgroundColor: "#E5E7EB", borderRadius: 8, padding: 2 }}>
                  <button
                    onClick={() => setPreviewDevice("desktop")}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4,
                      padding: "4px 10px",
                      borderRadius: 6,
                      border: "none",
                      backgroundColor: previewDevice === "desktop" ? "#FFFFFF" : "transparent",
                      color: previewDevice === "desktop" ? "#111827" : "#6B7280",
                      fontWeight: 600,
                      fontSize: 12,
                      cursor: "pointer",
                    }}
                  >
                    <Monitor size={14} /> Desktop (600px)
                  </button>

                  <button
                    onClick={() => setPreviewDevice("mobile")}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4,
                      padding: "4px 10px",
                      borderRadius: 6,
                      border: "none",
                      backgroundColor: previewDevice === "mobile" ? "#FFFFFF" : "transparent",
                      color: previewDevice === "mobile" ? "#111827" : "#6B7280",
                      fontWeight: 600,
                      fontSize: 12,
                      cursor: "pointer",
                    }}
                  >
                    <Smartphone size={14} /> Mobile (375px)
                  </button>
                </div>
              </div>

              <button
                onClick={() => setPreviewCampaign(null)}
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

            {/* Subject preview pill */}
            <div
              style={{
                padding: "8px 20px",
                backgroundColor: "#F3F4F6",
                borderBottom: "1px solid #E5E7EB",
                fontSize: 12,
                color: "#4B5563",
              }}
            >
              <strong>Subject:</strong> {previewCampaign.subject}
            </div>

            {/* Iframe View */}
            <div
              style={{
                flex: 1,
                backgroundColor: "#E2E8F0",
                display: "flex",
                justifyContent: "center",
                padding: previewDevice === "mobile" ? "20px 0" : "0",
                overflowY: "auto",
              }}
            >
              <iframe
                title="Email Preview"
                srcDoc={activePreviewHtml}
                style={{
                  width: previewDevice === "mobile" ? 375 : "100%",
                  height: "100%",
                  border: previewDevice === "mobile" ? "12px solid #1E293B" : "none",
                  borderRadius: previewDevice === "mobile" ? 28 : 0,
                  backgroundColor: "#FFFFFF",
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* ================= SEND TEST EMAIL MODAL ================= */}
      {testModalCampaign && (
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
              maxWidth: 460,
              padding: 24,
              boxShadow: "0 20px 50px rgba(0,0,0,0.2)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Mail size={20} color="#16A34A" />
                <h3 style={{ fontSize: 17, fontWeight: 700, margin: 0, color: "#111827" }}>
                  Send Test Email
                </h3>
              </div>
              <button
                onClick={() => setTestModalCampaign(null)}
                style={{ background: "none", border: "none", cursor: "pointer", color: "#9CA3AF" }}
              >
                <X size={18} />
              </button>
            </div>

            <p style={{ fontSize: 13, color: "#6B7280", margin: "0 0 16px", lineHeight: 1.5 }}>
              Send a real preview of <strong>&quot;{testModalCampaign.name}&quot;</strong> to your inbox to check Gmail rendering, responsive layout, and links before sending to customers.
            </p>

            <div style={{ marginBottom: 18 }}>
              <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#374151", marginBottom: 6 }}>
                Recipient Test Email *
              </label>
              <input
                type="email"
                placeholder="your.email@gmail.com"
                value={testEmailAddress}
                onChange={(e) => setTestEmailAddress(e.target.value)}
                style={{
                  width: "100%",
                  padding: "10px 14px",
                  borderRadius: 8,
                  border: "1px solid #D1D5DB",
                  fontSize: 14,
                }}
              />
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
              <button
                onClick={() => setTestModalCampaign(null)}
                style={{
                  backgroundColor: "#FFFFFF",
                  border: "1px solid #D1D5DB",
                  padding: "8px 16px",
                  borderRadius: 8,
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>

              <button
                onClick={handleSendTestEmail}
                disabled={sendingTest}
                style={{
                  backgroundColor: "#16A34A",
                  color: "#FFFFFF",
                  border: "none",
                  padding: "8px 20px",
                  borderRadius: 8,
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                {sendingTest ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
                <span>{sendingTest ? "Sending..." : "Send Test Now"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= DELETE CONFIRM MODAL ================= */}
      {deleteConfirmId && (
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
              borderRadius: 16,
              width: "100%",
              maxWidth: 400,
              padding: 24,
              boxShadow: "0 20px 50px rgba(0,0,0,0.2)",
              textAlign: "center",
            }}
          >
            <AlertCircle size={40} color="#DC2626" style={{ margin: "0 auto 12px" }} />
            <h3 style={{ fontSize: 17, fontWeight: 700, color: "#111827", margin: "0 0 8px" }}>
              Delete Campaign?
            </h3>
            <p style={{ fontSize: 13, color: "#6B7280", margin: "0 0 20px" }}>
              Are you sure you want to delete this campaign? This action cannot be undone.
            </p>
            <div style={{ display: "flex", justifyContent: "center", gap: 12 }}>
              <button
                onClick={() => setDeleteConfirmId(null)}
                style={{
                  backgroundColor: "#FFFFFF",
                  border: "1px solid #D1D5DB",
                  padding: "8px 18px",
                  borderRadius: 8,
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirmId)}
                style={{
                  backgroundColor: "#DC2626",
                  color: "#FFFFFF",
                  border: "none",
                  padding: "8px 20px",
                  borderRadius: 8,
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= SEND CAMPAIGN CONFIRM MODAL ================= */}
      {sendConfirmCampaign && (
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
              borderRadius: 16,
              width: "100%",
              maxWidth: 440,
              padding: 26,
              boxShadow: "0 20px 50px rgba(0,0,0,0.22)",
              textAlign: "center",
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: "50%",
                backgroundColor: "#FDF2F8",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 14px",
              }}
            >
              <Send size={22} color="#DB2777" />
            </div>
            <h3 style={{ fontSize: 18, fontWeight: 700, color: "#111827", margin: "0 0 8px" }}>
              Send Campaign Now?
            </h3>
            <p style={{ fontSize: 13.5, color: "#4B5563", margin: "0 0 12px", lineHeight: 1.55 }}>
              Send campaign <strong>&ldquo;{sendConfirmCampaign.name}&rdquo;</strong> now to all{" "}
              <strong>{stats.activeSubscribers}</strong> active newsletter subscribers?
            </p>
            <div
              style={{
                backgroundColor: "#FDF2F8",
                border: "1px solid #FCE7F3",
                borderRadius: 10,
                padding: "10px 14px",
                fontSize: 12.5,
                color: "#831843",
                marginBottom: 20,
                wordBreak: "break-word",
              }}
            >
              <strong>Subject:</strong> {sendConfirmCampaign.subject}
            </div>
            <div style={{ display: "flex", justifyContent: "center", gap: 12 }}>
              <button
                onClick={() => setSendConfirmCampaign(null)}
                disabled={sendingCampaign}
                style={{
                  backgroundColor: "#FFFFFF",
                  border: "1px solid #D1D5DB",
                  color: "#374151",
                  padding: "9px 18px",
                  borderRadius: 8,
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: sendingCampaign ? "not-allowed" : "pointer",
                }}
              >
                Cancel
              </button>
              <button
                onClick={() => handleSendNow(sendConfirmCampaign)}
                disabled={sendingCampaign}
                style={{
                  backgroundColor: "#DB2777",
                  color: "#FFFFFF",
                  border: "none",
                  padding: "9px 22px",
                  borderRadius: 8,
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: sendingCampaign ? "not-allowed" : "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                {sendingCampaign ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
                <span>{sendingCampaign ? "Sending..." : "OK, Send Now"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= SUBSCRIBERS DRAWER / MODAL ================= */}
      {isSubscribersOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1000,
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            justifyContent: "flex-end",
          }}
        >
          <div
            style={{
              backgroundColor: "#FFFFFF",
              width: "100%",
              maxWidth: 680,
              height: "100%",
              display: "flex",
              flexDirection: "column",
              boxShadow: "-10px 0 30px rgba(0,0,0,0.15)",
            }}
          >
            {/* Drawer Header */}
            <div
              style={{
                padding: "20px 24px",
                borderBottom: "1px solid #E5E7EB",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Users size={18} color="#DB2777" />
                  <h3 style={{ fontSize: 17, fontWeight: 700, margin: 0, color: "#111827" }}>
                    Newsletter Subscribers ({subscribers.length})
                  </h3>
                </div>
                <p style={{ fontSize: 12, color: "#6B7280", margin: "4px 0 0" }}>
                  Customers subscribed via the website footer to receive promotional festive emails.
                </p>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <a
                  href="/api/admin/subscribers?export=csv"
                  download="newsletter_subscribers.csv"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    backgroundColor: "#ECFDF5",
                    color: "#059669",
                    border: "1px solid #A7F3D0",
                    padding: "7px 14px",
                    borderRadius: 8,
                    fontSize: 12,
                    fontWeight: 700,
                    textDecoration: "none",
                  }}
                >
                  <Download size={14} /> Export CSV
                </a>

                <button
                  onClick={() => setIsSubscribersOpen(false)}
                  style={{ background: "none", border: "none", cursor: "pointer", color: "#9CA3AF", padding: 4 }}
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Filter toolbar */}
            <div
              style={{
                padding: "12px 24px",
                backgroundColor: "#F9FAFB",
                borderBottom: "1px solid #E5E7EB",
                display: "flex",
                gap: 12,
              }}
            >
              <div style={{ position: "relative", flex: 1 }}>
                <Search
                  size={15}
                  style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#9CA3AF" }}
                />
                <input
                  type="text"
                  placeholder="Filter by email address..."
                  value={subscriberSearch}
                  onChange={(e) => setSubscriberSearch(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "6px 12px 6px 32px",
                    borderRadius: 6,
                    border: "1px solid #D1D5DB",
                    fontSize: 13,
                  }}
                />
              </div>

              <select
                value={subscriberFilter}
                onChange={(e) => setSubscriberFilter(e.target.value)}
                style={{
                  padding: "6px 12px",
                  borderRadius: 6,
                  border: "1px solid #D1D5DB",
                  fontSize: 13,
                  backgroundColor: "#FFFFFF",
                }}
              >
                <option value="all">All Subscribers</option>
                <option value="active">Active Only</option>
                <option value="inactive">Unsubscribed Only</option>
              </select>
            </div>

            {/* Subscribers Table */}
            <div style={{ flex: 1, overflowY: "auto" }}>
              {subscribersLoading ? (
                <div style={{ padding: "60px 20px", textAlign: "center", color: "#6B7280" }}>
                  <Loader2 size={24} className="animate-spin" style={{ margin: "0 auto 10px" }} />
                  <div>Loading subscribers...</div>
                </div>
              ) : filteredSubscribers.length === 0 ? (
                <div style={{ padding: "60px 20px", textAlign: "center", color: "#6B7280" }}>
                  <Users size={36} color="#D1D5DB" style={{ margin: "0 auto 10px" }} />
                  <div>No subscribers found.</div>
                </div>
              ) : (
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, textAlign: "left" }}>
                  <thead>
                    <tr style={{ backgroundColor: "#F9FAFB", borderBottom: "1px solid #E5E7EB", color: "#6B7280", fontWeight: 700 }}>
                      <th style={{ padding: "10px 20px" }}>Email</th>
                      <th style={{ padding: "10px 14px" }}>Subscribed</th>
                      <th style={{ padding: "10px 14px" }}>Status</th>
                      <th style={{ padding: "10px 20px", textAlign: "right" }}>Toggle</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSubscribers.map((sub) => (
                      <tr key={sub.id} style={{ borderBottom: "1px solid #F3F4F6" }}>
                        <td style={{ padding: "12px 20px", fontWeight: 600, color: "#111827" }}>
                          <div>{sub.email}</div>
                          <div style={{ fontSize: 11, color: "#9CA3AF", fontWeight: 400 }}>
                            via {sub.source} • consent: {sub.consent_given ? "Yes" : "No"}
                          </div>
                        </td>

                        <td style={{ padding: "12px 14px", color: "#6B7280", fontSize: 12 }}>
                          {sub.subscribed_at ? new Date(sub.subscribed_at).toLocaleDateString() : ""}
                        </td>

                        <td style={{ padding: "12px 14px" }}>
                          <span
                            style={{
                              display: "inline-block",
                              padding: "3px 8px",
                              borderRadius: 4,
                              fontSize: 11,
                              fontWeight: 700,
                              backgroundColor: sub.is_active ? "#ECFDF5" : "#FEF2F2",
                              color: sub.is_active ? "#065F46" : "#DC2626",
                            }}
                          >
                            {sub.is_active ? "Active" : "Unsubscribed"}
                          </span>
                        </td>

                        <td style={{ padding: "12px 20px", textAlign: "right" }}>
                          <button
                            onClick={() => handleToggleSubscriber(sub)}
                            style={{
                              backgroundColor: sub.is_active ? "#FEF2F2" : "#ECFDF5",
                              color: sub.is_active ? "#DC2626" : "#059669",
                              border: sub.is_active ? "1px solid #FECACA" : "1px solid #A7F3D0",
                              borderRadius: 6,
                              padding: "4px 10px",
                              fontSize: 11.5,
                              fontWeight: 600,
                              cursor: "pointer",
                            }}
                          >
                            {sub.is_active ? "Deactivate" : "Reactivate"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
