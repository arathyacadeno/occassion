"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: "customer" | "admin";
  image?: string | null;
  isGoogleUser?: boolean;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  authToken: string | null;
  getAuthHeaders: () => Record<string, string>;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signup: (data: {
    name: string;
    email: string;
    phone?: string;
    password: string;
    confirmPassword?: string;
  }) => Promise<{ success: boolean; error?: string }>;
  loginWithGoogle: (data?: {
    email?: string;
    name?: string;
    credential?: string;
    image?: string;
    googleId?: string;
  }) => Promise<{ success: boolean; error?: string }>;
  loginWithPhone: (data: {
    phoneNumber: string;
    idToken?: string;
  }) => Promise<{ success: boolean; error?: string; user?: User }>;
  sendPhoneOtp: (phoneNumber: string) => Promise<{ success: boolean; error?: string; message?: string }>;
  verifyPhoneOtp: (phoneNumber: string, otp: string) => Promise<{ success: boolean; error?: string; user?: User }>;
  logout: () => Promise<void>;
  updateProfile: (data: {
    name?: string;
    phone?: string;
    email?: string;
    image?: string;
    currentPassword?: string;
    newPassword?: string;
  }) => Promise<{ success: boolean; error?: string; user?: User }>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
const SESSION_TOKEN_KEY = "occasions_session_token";

function readStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage.getItem(SESSION_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(() => readStoredToken());
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const persistAuthToken = useCallback((token: string | null | undefined) => {
    const clean = token ? String(token).trim() : null;
    setAuthToken(clean || null);
    if (typeof window !== "undefined") {
      try {
        if (clean) {
          window.sessionStorage.setItem(SESSION_TOKEN_KEY, clean);
        } else {
          window.sessionStorage.removeItem(SESSION_TOKEN_KEY);
        }
      } catch {
        // Ignore storage restrictions
      }
    }
  }, []);

  const getAuthHeaders = useCallback((): Record<string, string> => {
    const activeToken = authToken || readStoredToken();
    return activeToken ? { Authorization: `Bearer ${activeToken}` } : {};
  }, [authToken]);

  const refreshUser = useCallback(async () => {
    try {
      const stored = readStoredToken();
      const res = await fetch("/api/auth/profile", {
        credentials: "include",
        headers: stored ? { Authorization: `Bearer ${stored}` } : undefined,
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.user) {
          setUser(data.user);
        if (data.token) persistAuthToken(data.token);
          return;
        }
      }
      // If unauthorized or failed
      setUser(null);
    persistAuthToken(null);
    } catch {
      setUser(null);
    persistAuthToken(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email: string, password: string) => {
    try {
      const res = await fetch("/api/auth/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
        credentials: "include",
      });
      const data = await res.json();
      if (data.success && data.user) {
        setUser(data.user);
        if (data.token) persistAuthToken(data.token);
        return { success: true };
      }
      return { success: false, error: data.error || "Failed to sign in" };
    } catch {
      return { success: false, error: "Network error. Please try again." };
    }
  };

  const signup = async (formData: {
    name: string;
    email: string;
    phone?: string;
    password: string;
    confirmPassword?: string;
  }) => {
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
        credentials: "include",
      });
      const data = await res.json();
      if (data.success && data.user) {
        setUser(data.user);
        if (data.token) persistAuthToken(data.token);
        return { success: true };
      }
      return { success: false, error: data.error || "Failed to create account" };
    } catch {
      return { success: false, error: "Network error. Please try again." };
    }
  };

  const loginWithGoogle = async (googleData?: {
    email?: string;
    name?: string;
    credential?: string;
    image?: string;
    googleId?: string;
  }) => {
    try {
      const payload = googleData?.credential
        ? { credential: googleData.credential }
        : googleData || {
            email: "google.user@example.com",
            name: "Google Customer",
            image: "https://lh3.googleusercontent.com/a/default-user",
          };

      const res = await fetch("/api/auth/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        credentials: "include",
      });
      const data = await res.json();
      if (data.success && data.user) {
        setUser(data.user);
        if (data.token) persistAuthToken(data.token);
        return { success: true };
      }
      return { success: false, error: data.error || "Google authentication failed" };
    } catch {
      return { success: false, error: "Network error during Google authentication." };
    }
  };

  const loginWithPhone = async (phoneData: {
    phoneNumber: string;
    idToken?: string;
  }) => {
    try {
      const res = await fetch("/api/auth/phone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(phoneData),
        credentials: "include",
      });
      const data = await res.json();
      if (data.success && data.user) {
        setUser(data.user);
        if (data.token) persistAuthToken(data.token);
        return { success: true, user: data.user };
      }
      return { success: false, error: data.error || "Phone verification failed" };
    } catch {
      return { success: false, error: "Network error during phone authentication." };
    }
  };

  const sendPhoneOtp = async (phoneNumber: string) => {
    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phoneNumber }),
      });
      const data = await res.json();
      if (data.success) {
        return { success: true, message: data.message };
      }
      return { success: false, error: data.error || "Failed to send OTP" };
    } catch {
      return { success: false, error: "Network error sending OTP. Please try again." };
    }
  };

  const verifyPhoneOtp = async (phoneNumber: string, otp: string) => {
    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phoneNumber, otp }),
        credentials: "include",
      });
      const data = await res.json();
      if (data.success && data.user) {
        setUser(data.user);
        if (data.token) persistAuthToken(data.token);
        return { success: true, user: data.user };
      }
      return { success: false, error: data.error || "Invalid OTP code" };
    } catch {
      return { success: false, error: "Network error verifying OTP. Please try again." };
    }
  };

  const logout = async () => {
    // 1. Immediately reset user state in memory
    setUser(null);
    persistAuthToken(null);

    // 2. Clear client-accessible cookies immediately
    if (typeof document !== "undefined") {
      document.cookie = "occasions_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0;";
      document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0;";
      document.cookie = "occasions_auth_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0;";
    }

    // 3. Clear local storage cache and notify listeners
    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem("occassions_latest_order");
        localStorage.removeItem("occassions_order_history");
        window.dispatchEvent(new CustomEvent("occasions-auth-logout"));
      } catch {
        // ignore
      }
    }

    // 4. Request server-side HttpOnly cookie deletion
    try {
      await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    } catch {
      // ignore network errors
    }

    // 5. Non-blocking background Firebase signout if active
    if (typeof window !== "undefined") {
      import("@/lib/firebase")
        .then(({ auth }) => import("firebase/auth").then(({ signOut }) => signOut(auth)))
        .catch(() => {});
    }
  };

  const updateProfile = async (updates: {
    name?: string;
    phone?: string;
    email?: string;
    image?: string;
    currentPassword?: string;
    newPassword?: string;
  }) => {
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
        credentials: "include",
      });
      const data = await res.json();
      if (data.success && data.user) {
        setUser((prev) => (prev ? { ...prev, ...data.user } : data.user));
        return { success: true, user: data.user };
      }
      return { success: false, error: data.error || "Failed to update profile" };
    } catch {
      return { success: false, error: "Network error. Please try again." };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isAdmin: ["admin", "superadmin"].includes(String(user?.role || "").trim().toLowerCase()),
        authToken,
        getAuthHeaders,
        isLoading,
        login,
        signup,
        loginWithGoogle,
        loginWithPhone,
        sendPhoneOtp,
        verifyPhoneOtp,
        logout,
        updateProfile,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
