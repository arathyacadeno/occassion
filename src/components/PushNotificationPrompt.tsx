"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Image from "next/image";
import styles from "./PushNotificationPrompt.module.css";

const CHOICE_STORAGE_KEY = "occassions_push_choice_v1";

function decodeVapidKey(value: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (value.length % 4)) % 4);
  const base64 = (value + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = window.atob(base64);
  const bytes = new Uint8Array(new ArrayBuffer(raw.length));
  for (let index = 0; index < raw.length; index += 1) {
    bytes[index] = raw.charCodeAt(index);
  }
  return bytes;
}

export default function PushNotificationPrompt() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [publicKey, setPublicKey] = useState("");
  const [registration, setRegistration] = useState<ServiceWorkerRegistration | null>(null);
  const [pushReady, setPushReady] = useState(false);
  const [hasSubscription, setHasSubscription] = useState(false);

  useEffect(() => {
    if (
      !window.isSecureContext ||
      !("serviceWorker" in navigator) ||
      !("PushManager" in window) ||
      !("Notification" in window)
    ) {
      return;
    }

    let active = true;
    let choice = "";
    try {
      choice = localStorage.getItem(CHOICE_STORAGE_KEY) || "";
    } catch (storageError) {
      console.warn("Could not read push notification preference:", storageError);
    }

    const initializePush = async () => {
      try {
        const keyResponse = await fetch("/api/push/public-key", { cache: "no-store" });
        const keyData = await keyResponse.json();
        if (!keyResponse.ok || !keyData?.success || !keyData.publicKey) return;
        if (!active) return;
        setPublicKey(keyData.publicKey);

        const worker = await navigator.serviceWorker.register("/push-sw.js", {
          scope: "/",
          updateViaCache: "none",
        });
        if (!active) return;
        setRegistration(worker);
        setPushReady(true);

        if (Notification.permission === "denied") return;
        let subscription = await worker.pushManager.getSubscription();
        if (subscription) {
          setHasSubscription(true);
          const response = await fetch("/api/push/subscriptions", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ subscription: subscription.toJSON() }),
          });
          if (!response.ok) {
            console.warn("Could not refresh the browser push subscription.");
          }
          return;
        }

        if (choice === "allowed" && Notification.permission === "granted") {
          subscription = await worker.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: decodeVapidKey(keyData.publicKey),
          });
          const response = await fetch("/api/push/subscriptions", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ subscription: subscription.toJSON() }),
          });
          if (!response.ok) {
            console.warn("Could not restore the browser push subscription.");
          }
          setHasSubscription(true);
          return;
        }
      } catch (registrationError) {
        console.warn("Browser push notifications are unavailable:", registrationError);
      }
    };

    void initializePush();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (
      !pushReady ||
      hasSubscription ||
      pathname.startsWith("/admin") ||
      pathname === "/checkout" ||
      pathname === "/payment" ||
      pathname === "/thank-you" ||
      Notification.permission === "denied"
    ) {
      return;
    }

    let choice = "";
    try {
      choice = localStorage.getItem(CHOICE_STORAGE_KEY) || "";
    } catch (storageError) {
      console.warn("Could not read push notification preference:", storageError);
    }
    if (choice) return;

    const promptTimer = setTimeout(() => setVisible(true), 10000);
    return () => clearTimeout(promptTimer);
  }, [pathname, pushReady, hasSubscription]);

  const rememberChoice = (choice: "allowed" | "declined") => {
    try {
      localStorage.setItem(CHOICE_STORAGE_KEY, choice);
    } catch (storageError) {
      console.warn("Could not store push notification preference:", storageError);
    }
  };

  const decline = () => {
    rememberChoice("declined");
    setVisible(false);
    setError("");
  };

  const allow = async () => {
    if (!registration || !publicKey || busy) return;
    setBusy(true);
    setError("");
    try {
      const permission =
        Notification.permission === "default"
          ? await Notification.requestPermission()
          : Notification.permission;

      if (permission !== "granted") {
        rememberChoice("declined");
        setVisible(false);
        return;
      }

      const subscription =
        (await registration.pushManager.getSubscription()) ||
        (await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: decodeVapidKey(publicKey),
        }));
      const response = await fetch("/api/push/subscriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ subscription: subscription.toJSON() }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || !data?.success) {
        throw new Error(data?.error || "Could not save your notification subscription.");
      }

      rememberChoice("allowed");
      setVisible(false);
    } catch (subscriptionError) {
      setError(
        subscriptionError instanceof Error
          ? subscriptionError.message
          : "Could not enable notifications. Please try again."
      );
    } finally {
      setBusy(false);
    }
  };

  if (
    !visible ||
    pathname.startsWith("/admin") ||
    pathname === "/checkout" ||
    pathname === "/payment" ||
    pathname === "/thank-you"
  ) {
    return null;
  }

  return (
    <div className={styles.overlay}>
      <section
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="push-prompt-title"
        aria-describedby="push-prompt-description"
      >
        <Image
          src="/images/occasions-logo.png"
          alt=""
          width={76}
          height={76}
          className={styles.logo}
          priority
        />
        <div className={styles.content}>
          <h2 id="push-prompt-title">Stay Updated with Occasions!</h2>
          <p id="push-prompt-description">
            Get notified about our latest flower collections, special offers,
            new arrivals and exclusive updates.
          </p>
          <p className={styles.privacyNote}>
            You can turn off notifications anytime from your browser settings.
          </p>
          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}
          <div className={styles.actions}>
            <button type="button" onClick={decline} disabled={busy}>
              Don&apos;t Allow
            </button>
            <button
              type="button"
              onClick={allow}
              disabled={busy}
              className={styles.allowButton}
            >
              {busy ? "Enabling..." : "Allow"}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
