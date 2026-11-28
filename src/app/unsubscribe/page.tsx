"use client";

import React, { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { CheckCircle2, AlertCircle, Mail, ArrowLeft, Loader2 } from "lucide-react";

function UnsubscribeContent() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";
  const token = searchParams.get("token") || "";

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleUnsubscribe = async () => {
    if (!email || !token) {
      setErrorMessage("Invalid unsubscribe link. Missing email or authentication token.");
      return;
    }

    setLoading(true);
    setErrorMessage("");

    try {
      const res = await fetch("/api/newsletter/unsubscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, token }),
      });
      const data = await res.json();

      if (data.success) {
        setSuccess(true);
      } else {
        setErrorMessage(data.error || "Unable to process unsubscription. Please try again.");
      }
    } catch {
      setErrorMessage("Network error. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        maxWidth: 520,
        margin: "60px auto 100px",
        padding: "0 20px",
      }}
    >
      <div
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 24,
          padding: "40px 32px",
          boxShadow: "0 10px 40px rgba(0, 0, 0, 0.06)",
          border: "1px solid #FCE7F3",
          textAlign: "center",
        }}
      >
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: "50%",
            backgroundColor: success ? "#ECFDF5" : "#FDF2F8",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 20px",
          }}
        >
          {success ? (
            <CheckCircle2 size={32} color="#10B981" />
          ) : (
            <Mail size={30} color="#DB2777" />
          )}
        </div>

        <h1
          style={{
            fontSize: 24,
            fontWeight: 800,
            color: "#1F2937",
            marginBottom: 10,
          }}
        >
          {success ? "You're Unsubscribed" : "Newsletter Preferences"}
        </h1>

        {success ? (
          <div>
            <p
              style={{
                fontSize: 15,
                color: "#4B5563",
                lineHeight: 1.6,
                marginBottom: 24,
              }}
            >
              We’re sorry to see you go! <strong>{email}</strong> has been removed from our festive offers and promotional emails list.
            </p>
            <p style={{ fontSize: 13, color: "#9CA3AF", marginBottom: 30 }}>
              You will no longer receive marketing updates from Occasions with Flowers. You can resubscribe anytime in our website footer.
            </p>

            <Link
              href="/"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                backgroundColor: "#DB2777",
                color: "#FFFFFF",
                fontWeight: 700,
                fontSize: 14,
                padding: "12px 28px",
                borderRadius: 9999,
                textDecoration: "none",
                boxShadow: "0 4px 14px rgba(219, 39, 119, 0.25)",
              }}
            >
              <ArrowLeft size={16} /> Return to Storefront
            </Link>
          </div>
        ) : (
          <div>
            <p
              style={{
                fontSize: 15,
                color: "#4B5563",
                lineHeight: 1.6,
                marginBottom: 20,
              }}
            >
              Are you sure you want to opt out of festive offers, seasonal discounts, and flower collection updates from Occasions?
            </p>

            {email && (
              <div
                style={{
                  backgroundColor: "#F9FAFB",
                  border: "1px solid #E5E7EB",
                  borderRadius: 12,
                  padding: "10px 16px",
                  fontSize: 14,
                  fontWeight: 600,
                  color: "#374151",
                  marginBottom: 20,
                  wordBreak: "break-all",
                }}
              >
                {email}
              </div>
            )}

            {errorMessage && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  backgroundColor: "#FEF2F2",
                  border: "1px solid #FECACA",
                  borderRadius: 12,
                  padding: "10px 14px",
                  fontSize: 13,
                  color: "#DC2626",
                  marginBottom: 20,
                  textAlign: "left",
                }}
              >
                <AlertCircle size={18} style={{ flexShrink: 0 }} />
                <span>{errorMessage}</span>
              </div>
            )}

            <button
              onClick={handleUnsubscribe}
              disabled={loading}
              style={{
                width: "100%",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                backgroundColor: "#DC2626",
                color: "#FFFFFF",
                fontWeight: 700,
                fontSize: 14,
                padding: "12px 24px",
                borderRadius: 9999,
                border: "none",
                cursor: loading ? "not-allowed" : "pointer",
                opacity: loading ? 0.7 : 1,
                marginBottom: 14,
                boxShadow: "0 4px 14px rgba(220, 38, 38, 0.2)",
              }}
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" /> Unsubscribing...
                </>
              ) : (
                "Unsubscribe from Emails"
              )}
            </button>

            <Link
              href="/"
              style={{
                display: "inline-block",
                fontSize: 13,
                fontWeight: 600,
                color: "#6B7280",
                textDecoration: "underline",
              }}
            >
              Never mind, take me back to shopping
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default function UnsubscribePage() {
  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#FAF7F5", display: "flex", flexDirection: "column" }}>
      <Header />
      <main style={{ flex: 1 }}>
        <Suspense
          fallback={
            <div style={{ textAlign: "center", padding: "80px 20px", color: "#6B7280" }}>
              Loading preferences...
            </div>
          }
        >
          <UnsubscribeContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
