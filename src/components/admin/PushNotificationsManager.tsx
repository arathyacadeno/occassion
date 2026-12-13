"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { BellRing, Clock3, ImagePlus, Send } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import styles from "./PushNotificationsManager.module.css";

interface NotificationHistoryItem {
  id: string;
  title: string;
  message: string;
  image_url: string | null;
  click_url: string;
  category: string;
  emergency: boolean;
  emergency_reason: string | null;
  sent_count: number;
  success_count: number;
  failure_count: number;
  status: string;
  created_at: string;
}

interface NotificationAdminData {
  activeSubscribers: number;
  configured: boolean;
  history: NotificationHistoryItem[];
  nextStandardSendAt: string | null;
}

const categories = [
  "New arrivals",
  "Special offers",
  "Seasonal collections",
  "Festival offers",
  "Store updates",
  "Critical store update",
];

async function fetchNotificationAdminData(
  headers: HeadersInit
): Promise<NotificationAdminData> {
  const response = await fetch("/api/admin/push-notifications", {
    credentials: "include",
    headers,
    cache: "no-store",
  });
  const responseBody: unknown = await response.json();
  if (!responseBody || typeof responseBody !== "object") {
    throw new Error("Could not load notification data.");
  }
  const data = responseBody as Partial<NotificationAdminData> & {
    success?: boolean;
    error?: string;
  };
  if (!response.ok || !data.success) {
    throw new Error(data.error || "Could not load notification data.");
  }
  return {
    activeSubscribers: Number(data.activeSubscribers) || 0,
    configured: data.configured === true,
    history: Array.isArray(data.history) ? data.history : [],
    nextStandardSendAt:
      typeof data.nextStandardSendAt === "string" ? data.nextStandardSendAt : null,
  };
}

export default function PushNotificationsManager() {
  const { getAuthHeaders } = useAuth();
  const [adminData, setAdminData] = useState<NotificationAdminData | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [clickUrl, setClickUrl] = useState("/");
  const [category, setCategory] = useState(categories[0]);
  const [isEmergency, setIsEmergency] = useState(false);
  const [emergencyReason, setEmergencyReason] = useState("");

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchNotificationAdminData(getAuthHeaders());
      setAdminData(data);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Could not load notification data."
      );
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders]);

  useEffect(() => {
    let active = true;
    fetchNotificationAdminData(getAuthHeaders())
      .then((data) => {
        if (active) setAdminData(data);
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load notification data."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [getAuthHeaders]);

  const handleSend = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (isEmergency && !window.confirm(
      "Send this critical store update immediately, bypassing the 24-hour standard broadcast interval?"
    )) {
      return;
    }
    if (!isEmergency && !window.confirm(
      `Send this notification to ${adminData?.activeSubscribers || 0} subscribed customers?`
    )) {
      return;
    }

    setSending(true);
    try {
      const response = await fetch("/api/admin/push-notifications", {
        method: "POST",
        credentials: "include",
        headers: {
          ...getAuthHeaders(),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          message,
          imageUrl,
          clickUrl,
          category,
          isEmergency,
          emergencyReason,
        }),
      });
      const data = await response.json();
      if (!response.ok || !data?.success) {
        throw new Error(data?.error || "The notification could not be sent.");
      }
      setSuccess(data.message);
      setTitle("");
      setMessage("");
      setImageUrl("");
      setClickUrl("/");
      if (isEmergency) {
        setCategory(categories[0]);
        setIsEmergency(false);
        setEmergencyReason("");
      }
      await loadAdminData();
    } catch (sendError) {
      setError(
        sendError instanceof Error
          ? sendError.message
          : "The notification could not be sent."
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <section className={styles.manager}>
      <header className={styles.header}>
        <div>
          <h2>Browser Push Notifications</h2>
          <p>Send occasional Occasions updates to customers who opted in.</p>
        </div>
        <button type="button" onClick={() => void loadAdminData()} disabled={loading}>
          Refresh
        </button>
      </header>

      <div className={styles.statsCard}>
        <span className={styles.statsIcon}><BellRing size={20} /></span>
        <div>
          <strong>{loading ? "…" : adminData?.activeSubscribers ?? 0}</strong>
          <span>Active subscribers</span>
        </div>
        {adminData?.nextStandardSendAt && (
          <div className={styles.cooldown}>
            <Clock3 size={15} />
            <span>
              Next standard broadcast after{" "}
              {new Date(adminData.nextStandardSendAt).toLocaleString("en-IN")}
            </span>
          </div>
        )}
      </div>

      {adminData && !adminData.configured && (
        <div className={styles.warning} role="status">
          Push sending is disabled until the server VAPID keys and subject are configured.
          The private key must remain server-side.
        </div>
      )}
      {error && <div className={styles.error} role="alert">{error}</div>}
      {success && <div className={styles.success} role="status">{success}</div>}

      <form className={styles.form} onSubmit={handleSend}>
        <h3>Create notification</h3>
        <label>
          Notification type
          <select
            value={category}
            onChange={(event) => {
              const nextCategory = event.target.value;
              setCategory(nextCategory);
              setIsEmergency(nextCategory === "Critical store update");
            }}
          >
            {categories.map((option) => <option key={option}>{option}</option>)}
          </select>
        </label>

        <label>
          Title
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={100}
            required
            placeholder="A short notification title"
          />
        </label>

        <label>
          Message
          <textarea
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            maxLength={400}
            rows={3}
            required
            placeholder="Write the update customers will see"
          />
        </label>

        <div className={styles.formRow}>
          <label>
            <span><ImagePlus size={15} /> Optional image URL</span>
            <input
              type="url"
              value={imageUrl}
              onChange={(event) => setImageUrl(event.target.value)}
              placeholder="https://…"
            />
          </label>
          <label>
            Click URL (same website)
            <input
              value={clickUrl}
              onChange={(event) => setClickUrl(event.target.value)}
              maxLength={500}
              placeholder="/special-occasions"
            />
          </label>
        </div>

        {isEmergency && (
          <label className={styles.emergencyReason}>
            Why is this a critical store update? (required for audit)
            <textarea
              value={emergencyReason}
              onChange={(event) => setEmergencyReason(event.target.value)}
              minLength={25}
              maxLength={500}
              rows={2}
              required
              placeholder="Explain the urgent service or delivery impact"
            />
          </label>
        )}

        {!isEmergency && (
          <p className={styles.frequencyNote}>
            Standard broadcasts are limited to one every 24 hours. Critical
            store updates can bypass this limit and require an audit reason.
          </p>
        )}

        <button
          className={styles.sendButton}
          type="submit"
          disabled={
            sending ||
            loading ||
            !adminData?.configured ||
            !adminData.activeSubscribers ||
            (isEmergency && emergencyReason.trim().length < 25)
          }
        >
          <Send size={16} />
          {sending ? "Sending…" : `Send to ${adminData?.activeSubscribers || 0} subscribers`}
        </button>
      </form>

      <section className={styles.historySection}>
        <h3>Notification history</h3>
        {loading ? (
          <p className={styles.empty}>Loading notification history…</p>
        ) : !adminData?.history.length ? (
          <p className={styles.empty}>No push notifications have been sent yet.</p>
        ) : (
          <div className={styles.historyList}>
            {adminData.history.map((item) => (
              <article className={styles.historyItem} key={item.id}>
                <div className={styles.historyTop}>
                  <strong>{item.title}</strong>
                  <span className={`${styles.status} ${styles[item.status] || ""}`}>
                    {item.status}
                  </span>
                </div>
                <p>{item.message}</p>
                <div className={styles.historyMeta}>
                  <span>{item.category}{item.emergency ? " · Emergency" : ""}</span>
                  <span>{item.success_count}/{item.sent_count} delivered · {item.failure_count} failed</span>
                  <time dateTime={item.created_at}>
                    {new Date(item.created_at).toLocaleString("en-IN")}
                  </time>
                </div>
                {item.emergency_reason && (
                  <p className={styles.reason}>Reason: {item.emergency_reason}</p>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </section>
  );
}
