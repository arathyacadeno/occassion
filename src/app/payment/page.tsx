"use client";

import React, { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Breadcrumb from "@/components/Breadcrumb";
import TimeSlotModal from "@/components/TimeSlotModal";
import DateModal from "@/components/DateModal";
import {
  resolveDeliverySchedule,
  SUNDAY_REASON_MESSAGE,
  SUNDAY_CLOSED_MESSAGE,
  SUNDAY_TIME_SLOTS,
  validateDeliveryScheduleOrder,
  parseDateString,
  isSpecificOrCustomSlot,
  CUSTOM_DELIVERY_FEE,
} from "@/lib/delivery/schedule";
import { useCheckout } from "@/context/CheckoutContext";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import Script from "next/script";
import { loadRazorpayScript } from "@/components/RazorpayPayButton";
import {
  Smartphone,
  CreditCard,
  Building2,
  Star,
  Lock,
  CheckCircle2,
  AlertCircle,
  Truck,
  ChevronDown,
  Clock,
  Calendar,
  MapPin,
  Home,
  Plus,
  ExternalLink,
  X,
} from "lucide-react";
import styles from "./payment.module.css";

type PaymentTabType = "upi" | "card" | "netbanking";

const KERALA_CITIES = [
  "Kozhikode (Calicut)",
  "Kochi (Cochin)",
  "Thiruvananthapuram",
  "Thrissur",
  "Kannur",
  "Kollam",
  "Palakkad",
  "Alappuzha",
  "Malappuram",
  "Kottayam",
  "Wayanad",
];

const POPULAR_BANKS = [
  "HDFC Bank",
  "State Bank of India (SBI)",
  "ICICI Bank",
  "Axis Bank",
  "Kotak Mahindra Bank",
  "Federal Bank",
  "Punjab National Bank",
  "Bank of Baroda",
];

export default function SinglePageCheckoutPayment() {
  const router = useRouter();
  const { clearCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const {
    checkoutItem,
    checkoutItems,
    completeOrder,
  } = useCheckout();

  const [mounted, setMounted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delivery Form State
  const [senderName, setSenderName] = useState("");
  const [senderMobile, setSenderMobile] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [senderHouseBuilding, setSenderHouseBuilding] = useState("");
  const [senderStreet, setSenderStreet] = useState("");
  const [senderLandmark, setSenderLandmark] = useState("");
  const [senderCity, setSenderCity] = useState("Kozhikode (Calicut)");
  const [senderState, setSenderState] = useState("Kerala");
  const [senderPinCode, setSenderPinCode] = useState("");

  const [receiverName, setReceiverName] = useState("");
  const [receiverMobile, setReceiverMobile] = useState("");
  const [houseBuilding, setHouseBuilding] = useState("");
  const [street, setStreet] = useState("");
  const [landmark, setLandmark] = useState("");
  const [city, setCity] = useState("Kozhikode (Calicut)");
  const [state, setState] = useState("Kerala");
  const [pinCode, setPinCode] = useState("");

  // Saved Addresses State
  const [savedAddresses, setSavedAddresses] = useState<any[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [saveToProfile, setSaveToProfile] = useState<boolean>(true);
  const [loadingAddresses, setLoadingAddresses] = useState<boolean>(false);
  const [isSameAsSender, setIsSameAsSender] = useState<boolean>(false);

  const handleSelectSavedAddress = (addr: any) => {
    setIsSameAsSender(false);
    setSelectedAddressId(addr.id);
    setReceiverName(addr.fullName || "");
    setReceiverMobile((addr.phone || "").replace(/^\+91\s*/, ""));
    setHouseBuilding(addr.house || "");
    setStreet(addr.street || "");
    setLandmark(addr.area || "");
    setCity(addr.city || "Kozhikode (Calicut)");
    setState(addr.state || "Kerala");
    const addrPin = addr.pinCode || "";
    setPinCode(addrPin);
    if (addrPin && addrPin.length === 6) {
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem("occassions_delivery_pincode", addrPin);
        } catch {}
      }
      checkDeliveryPin(addrPin, {
        houseBuilding: addr.house,
        street: addr.street,
        landmark: addr.area,
        city: addr.city,
        state: addr.state,
        pinCode: addrPin,
      });
    }
  };

  const handleUseNewAddress = () => {
    setIsSameAsSender(false);
    setSelectedAddressId("new");
    setReceiverName("");
    setReceiverMobile("");
    setHouseBuilding("");
    setStreet("");
    setLandmark("");
    setCity("Kozhikode (Calicut)");
    setState("Kerala");
    setPinCode("");
    setDeliveryStatus({
      loading: false,
      serviceable: null,
      distance_km: null,
      delivery_charge: null,
      area: null,
      district: null,
      tier_label: null,
      message: null,
    });
    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem("occassions_delivery_pincode");
        localStorage.removeItem("occassions_delivery_area");
      } catch {}
    }
  };

  const [deliveryDate, setDeliveryDate] = useState("");
  const [deliveryTime, setDeliveryTime] = useState("");
  const [isCustomDelivery, setIsCustomDelivery] = useState(false);
  const [sundayAdjustmentReason, setSundayAdjustmentReason] = useState<string | null>(null);
  const [showTimeSlotModal, setShowTimeSlotModal] = useState(false);
  const [showDateModal, setShowDateModal] = useState(false);
  const [deliveryPrefError, setDeliveryPrefError] = useState<{ date?: string; time?: string } | null>(null);

  // Payment Method State
  const [activeTab, setActiveTab] = useState<PaymentTabType>("card");
  const [cardHolder, setCardHolder] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [upiId, setUpiId] = useState("");
  const [selectedBank, setSelectedBank] = useState("HDFC Bank");
  const [showQrCode, setShowQrCode] = useState(false);
  const [pendingOrderId, setPendingOrderId] = useState<string | null>(null);
  const [qrLoading, setQrLoading] = useState(false);
  const [qrError, setQrError] = useState<string | null>(null);
  const [qrUnavailableCode, setQrUnavailableCode] = useState<string | null>(null);
  const [qrPaymentData, setQrPaymentData] = useState<{
    orderId: string;
    qrId: string;
    razorpayOrderId: string;
    imageUrl: string;
    amount: number;
    closeBy: number | null;
    status: "active" | "pending" | "paid" | "expired" | "failed";
  } | null>(null);
  const [qrSecondsLeft, setQrSecondsLeft] = useState<number | null>(null);

  // Coupon State
  const [couponCode, setCouponCode] = useState("");
  const [couponApplied, setCouponApplied] = useState(false);
  const [appliedCouponCode, setAppliedCouponCode] = useState("");
  const [couponError, setCouponError] = useState<string | null>(null);
  const [couponSuccess, setCouponSuccess] = useState<string | null>(null);
  const [couponDiscount, setCouponDiscount] = useState(0);

  // Load cart / product items or fallback to mockup reference
  const primaryItem =
    checkoutItems.length > 0
      ? checkoutItems[0]
      : checkoutItem || {
        id: "sunshine-rose-basket",
        name: "Sunshine Golden Rose Basket",
        subtitle: "Premium Preserved Roses · Limited Edition",
        price: 649,
        originalPrice: 749,
        image: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647365/occasions/products/flower-basket/flower-basket-pastel-rose-wicker-basket.jpg",
        quantity: 1,
      };

  const displayCheckoutItems =
    checkoutItems.length > 0 ? checkoutItems : [primaryItem];

  const totalItemCount = displayCheckoutItems.reduce(
    (acc, it) => acc + (it.quantity || 1),
    0
  );
  const subtotal = displayCheckoutItems.reduce(
    (acc, it) => acc + (it.price || 0) * (it.quantity || 1),
    0
  );
  const quantity = totalItemCount;
  const unitPrice = primaryItem.price;

  // Order summary dropdown expansion state
  const [showAllItems, setShowAllItems] = useState(false);
  const visibleCheckoutItems = showAllItems
    ? displayCheckoutItems
    : displayCheckoutItems.slice(0, 2);

  // Delivery check state
  const [deliveryStatus, setDeliveryStatus] = useState<{
    loading: boolean;
    serviceable: boolean | null;
    distance_km: number | null;
    delivery_charge: number | null;
    area: string | null;
    district: string | null;
    tier_label: string | null;
    message: string | null;
  }>({
    loading: false,
    serviceable: null,
    distance_km: null,
    delivery_charge: null,
    area: null,
    district: null,
    tier_label: null,
    message: null,
  });

  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const addressRef = useRef({
    houseBuilding,
    street,
    landmark,
    city,
    state,
  });
  useEffect(() => {
    addressRef.current = { houseBuilding, street, landmark, city, state };
  }, [houseBuilding, street, landmark, city, state]);

  const checkDeliveryPin = useCallback((pin: string, addrOverride?: any) => {
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    const cleanPin = pin.replace(/\D/g, "");

    if (cleanPin.length !== 6) {
      setDeliveryStatus({
        loading: false,
        serviceable: null,
        distance_km: null,
        delivery_charge: null,
        area: null,
        district: null,
        tier_label: null,
        message: cleanPin.length > 0 ? "Please enter a valid 6-digit PIN code." : null,
      });
      return;
    }

    setDeliveryStatus((prev) => ({ ...prev, loading: true }));

    debounceTimerRef.current = setTimeout(async () => {
      try {
        const addressPayload = addrOverride || {
          houseBuilding: addressRef.current.houseBuilding,
          street: addressRef.current.street,
          landmark: addressRef.current.landmark,
          city: addressRef.current.city,
          state: addressRef.current.state,
          pinCode: cleanPin,
        };

        const res = await fetch("/api/delivery/check", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            pinCode: cleanPin,
            address: addressPayload,
          }),
        });
        const data = await res.json();
        setDeliveryStatus({
          loading: false,
          serviceable: data.serviceable,
          distance_km: data.distance_km,
          delivery_charge: data.delivery_charge,
          area: data.area,
          district: data.district,
          tier_label: data.tier_label,
          message: data.message,
        });
        if (data.serviceable && cleanPin) {
          try {
            localStorage.setItem("occassions_delivery_pincode", cleanPin);
          } catch {}
        }
      } catch {
        setDeliveryStatus({
          loading: false,
          serviceable: false,
          distance_km: null,
          delivery_charge: null,
          area: null,
          district: null,
          tier_label: null,
          message:
            "Sorry, delivery is not available to this location. Please enter another delivery location.",
        });
      }
    }, 350);
  }, []);

  // Check initial PIN code & delivery date on mount
  useEffect(() => {
    setMounted(true);
    try {
      const storedDate = localStorage.getItem("occassions_delivery_date");
      const storedTime = localStorage.getItem("occassions_delivery_time");
      const storedIsCustom = localStorage.getItem("occassions_delivery_is_custom");

      if (storedDate) {
        const parsedStored = parseDateString(storedDate);
        const todayZero = new Date();
        todayZero.setHours(0, 0, 0, 0);

        if (parsedStored < todayZero) {
          localStorage.removeItem("occassions_delivery_date");
          localStorage.removeItem("occassions_delivery_time");
          localStorage.removeItem("occassions_delivery_is_custom");
        } else {
          const schedule = resolveDeliverySchedule(storedDate);
          setDeliveryDate(schedule.effectiveDate);
          if (schedule.wasAutoAdjusted) {
            setSundayAdjustmentReason(schedule.reason || SUNDAY_REASON_MESSAGE);
            localStorage.setItem("occassions_delivery_date", schedule.effectiveDate);
          }
          if (storedTime) {
            const isSundaySlot = SUNDAY_TIME_SLOTS.includes(storedTime) || storedTime === "8:00 AM – 10:00 AM";
            const isCompatible = schedule.isSunday ? SUNDAY_TIME_SLOTS.includes(storedTime) : !isSundaySlot;
            if (isCompatible) {
              setDeliveryTime(storedTime);
              setIsCustomDelivery(storedIsCustom === "true" || isSpecificOrCustomSlot(storedTime));
            } else {
              setDeliveryTime("");
              setIsCustomDelivery(false);
              localStorage.removeItem("occassions_delivery_time");
              localStorage.removeItem("occassions_delivery_is_custom");
            }
          }
        }
      }
    } catch {}
    let activePin = "";
    try {
      const storedPin = localStorage.getItem("occassions_delivery_pincode");
      if (storedPin && /^\d{6}$/.test(storedPin)) {
        activePin = storedPin;
      }
    } catch {}
    if (!activePin) {
      const itemWithPin = checkoutItems.find((i) => i.deliveryPin && /^\d{6}$/.test(i.deliveryPin)) || (checkoutItem?.deliveryPin && /^\d{6}$/.test(checkoutItem.deliveryPin) ? checkoutItem : null);
      if (itemWithPin?.deliveryPin) {
        activePin = itemWithPin.deliveryPin;
      }
    }
    if (activePin) {
      setPinCode(activePin);
      checkDeliveryPin(activePin);
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem("occassions_delivery_pincode", activePin);
        } catch {}
      }
      return;
    }
    if (pinCode && pinCode.length === 6) {
      checkDeliveryPin(pinCode);
    }
  }, [checkDeliveryPin, checkoutItems, checkoutItem]);

  // Auto-populate sender details from authenticated user profile
  useEffect(() => {
    if (user) {
      if (!senderName && user.name) {
        setSenderName(user.name);
      }
      if (!senderEmail && user.email && !user.email.endsWith("@phone.occasions.in")) {
        setSenderEmail(user.email);
      }
      if (!senderMobile && user.phone) {
        setSenderMobile(user.phone.replace(/^\+91\s*/, ""));
      }
    }
  }, [user]);

  // Load saved addresses and populate receiver details once on mount
  const addressLoadedRef = useRef(false);
  useEffect(() => {
    if (isAuthenticated && !addressLoadedRef.current) {
      addressLoadedRef.current = true;
      setLoadingAddresses(true);
      fetch("/api/addresses", { credentials: "include" })
        .then((res) => res.json())
        .then((data) => {
          if (data && data.success && Array.isArray(data.addresses) && data.addresses.length > 0) {
            setSavedAddresses(data.addresses);

            // Check if there is already a customer-selected delivery PIN (from product page, cart, or localStorage)
            let existingDeliveryPin = "";
            try {
              const stored = localStorage.getItem("occassions_delivery_pincode");
              if (stored && /^\d{6}$/.test(stored)) {
                existingDeliveryPin = stored;
              }
            } catch {}
            if (!existingDeliveryPin) {
              const itemPin = checkoutItems.find((i) => i.deliveryPin)?.deliveryPin || checkoutItem?.deliveryPin;
              if (itemPin && /^\d{6}$/.test(itemPin)) {
                existingDeliveryPin = itemPin;
              }
            }

            // If customer has a chosen PIN:
            if (existingDeliveryPin) {
              // 1. Check if one of their saved addresses matches this PIN
              const matchingAddr = data.addresses.find((a: any) => String(a.pinCode).replace(/\D/g, "") === existingDeliveryPin);
              if (matchingAddr) {
                setSelectedAddressId(matchingAddr.id);
                setReceiverName(matchingAddr.fullName || "");
                setReceiverMobile((matchingAddr.phone || "").replace(/^\+91\s*/, ""));
                setHouseBuilding(matchingAddr.house || "");
                setStreet(matchingAddr.street || "");
                setLandmark(matchingAddr.area || "");
                setCity(matchingAddr.city || "Kozhikode (Calicut)");
                setState(matchingAddr.state || "Kerala");
                setPinCode(existingDeliveryPin);
                checkDeliveryPin(existingDeliveryPin, {
                  houseBuilding: matchingAddr.house,
                  street: matchingAddr.street,
                  landmark: matchingAddr.area,
                  city: matchingAddr.city,
                  state: matchingAddr.state,
                  pinCode: existingDeliveryPin,
                });
              } else {
                // 2. PIN was chosen for a different location/recipient: Keep the chosen PIN and delivery calculation!
                setSelectedAddressId(null);
                setPinCode(existingDeliveryPin);
                const defaultAddr = data.addresses.find((a: any) => a.isDefault) || data.addresses[0];
                if (defaultAddr) {
                  // Pre-fill receiver name and phone if empty for convenience, but NOT address/pin
                  setReceiverName((prev) => prev || defaultAddr.fullName || "");
                  setReceiverMobile((prev) => prev || (defaultAddr.phone || "").replace(/^\+91\s*/, ""));
                }
                checkDeliveryPin(existingDeliveryPin);
              }
            } else {
              // No pre-selected PIN: use default address
              const defaultAddr = data.addresses.find((a: any) => a.isDefault) || data.addresses[0];
              if (defaultAddr) {
                setSelectedAddressId(defaultAddr.id);
                setReceiverName(defaultAddr.fullName || "");
                setReceiverMobile((defaultAddr.phone || "").replace(/^\+91\s*/, ""));
                setHouseBuilding(defaultAddr.house || "");
                setStreet(defaultAddr.street || "");
                setLandmark(defaultAddr.area || "");
                setCity(defaultAddr.city || "Kozhikode (Calicut)");
                setState(defaultAddr.state || "Kerala");
                setPinCode(defaultAddr.pinCode || "");
                if (defaultAddr.pinCode) {
                  checkDeliveryPin(defaultAddr.pinCode, {
                    houseBuilding: defaultAddr.house,
                    street: defaultAddr.street,
                    landmark: defaultAddr.area,
                    city: defaultAddr.city,
                    state: defaultAddr.state,
                    pinCode: defaultAddr.pinCode,
                  });
                }
              }
            }
          }
        })
        .catch((err) => console.warn("Failed to load saved addresses in payment:", err))
        .finally(() => setLoadingAddresses(false));
    }
  }, [isAuthenticated, checkDeliveryPin, checkoutItems, checkoutItem]);

  // Handle "Same as Sender" toggle
  const handleToggleSameAsSender = (checked: boolean) => {
    setIsSameAsSender(checked);
    if (checked) {
      setSelectedAddressId(null);
      setReceiverName(senderName);
      setReceiverMobile(senderMobile);
      setHouseBuilding(senderHouseBuilding);
      setStreet(senderStreet);
      setLandmark(senderLandmark);
      setCity(senderCity);
      setState(senderState);
      setPinCode(senderPinCode);
      if (senderPinCode && senderPinCode.length === 6) {
        checkDeliveryPin(senderPinCode, {
          houseBuilding: senderHouseBuilding,
          street: senderStreet,
          landmark: senderLandmark,
          city: senderCity,
          state: senderState,
          pinCode: senderPinCode,
        });
      }
    } else {
      setReceiverName("");
      setReceiverMobile("");
      setHouseBuilding("");
      setStreet("");
      setLandmark("");
      setCity("Kozhikode (Calicut)");
      setState("Kerala");
      let restoredPin = "";
      try {
        const stored = localStorage.getItem("occassions_delivery_pincode");
        if (stored && /^\d{6}$/.test(stored)) restoredPin = stored;
      } catch {}
      setPinCode(restoredPin);
      if (restoredPin) {
        checkDeliveryPin(restoredPin);
      } else {
        setDeliveryStatus({
          loading: false,
          serviceable: null,
          distance_km: null,
          delivery_charge: null,
          area: null,
          district: null,
          tier_label: null,
          message: null,
        });
      }
    }
  };

  // Automatically sync to receiver whenever sender inputs change while sameAsSender is active
  useEffect(() => {
    if (isSameAsSender) {
      setReceiverName(senderName);
      setReceiverMobile(senderMobile);
      setHouseBuilding(senderHouseBuilding);
      setStreet(senderStreet);
      setLandmark(senderLandmark);
      setCity(senderCity);
      setState(senderState);
      setPinCode(senderPinCode);
      if (senderPinCode && senderPinCode.length === 6) {
        checkDeliveryPin(senderPinCode, {
          houseBuilding: senderHouseBuilding,
          street: senderStreet,
          landmark: senderLandmark,
          city: senderCity,
          state: senderState,
          pinCode: senderPinCode,
        });
      }
    }
  }, [
    isSameAsSender,
    senderName,
    senderMobile,
    senderHouseBuilding,
    senderStreet,
    senderLandmark,
    senderCity,
    senderState,
    senderPinCode,
    checkDeliveryPin,
  ]);

  // Compute discount and final total with verified delivery charge (Strictly within 50 km)
  const discountAmount = couponApplied ? couponDiscount : 0;
  const isWithinLimit =
    deliveryStatus.serviceable === true &&
    deliveryStatus.delivery_charge !== null &&
    (deliveryStatus.distance_km === null || deliveryStatus.distance_km <= 50);
  const baseDeliveryCharge = isWithinLimit ? deliveryStatus.delivery_charge! : 0;
  const customDeliveryFee = isCustomDelivery && isWithinLimit ? CUSTOM_DELIVERY_FEE : 0;
  const deliveryCharge = isWithinLimit ? baseDeliveryCharge + customDeliveryFee : 0;
  const finalTotal = Math.max(0, subtotal - discountAmount) + deliveryCharge;

  // Invalidate generated QR if order total, pincode, delivery slot, or coupon changes
  useEffect(() => {
    setQrPaymentData(null);
    setQrError(null);
    setQrUnavailableCode(null);
    setShowQrCode(false);
  }, [finalTotal, pinCode, deliveryDate, deliveryTime, appliedCouponCode]);

  // Countdown timer for active QR code expiration
  useEffect(() => {
    if (!qrPaymentData?.closeBy || qrPaymentData.status === "paid" || qrPaymentData.status === "expired") {
      setQrSecondsLeft(null);
      return;
    }
    const updateRemaining = () => {
      const secs = Math.max(0, Math.floor(qrPaymentData.closeBy! - Date.now() / 1000));
      setQrSecondsLeft(secs);
      if (secs === 0) {
        setQrPaymentData((prev) => (prev && prev.status !== "paid" ? { ...prev, status: "expired" } : prev));
        setQrError("This UPI QR code has expired. Click 'Regenerate QR' to generate a fresh code.");
      }
    };
    updateRemaining();
    const timer = setInterval(updateRemaining, 1000);
    return () => clearInterval(timer);
  }, [qrPaymentData?.closeBy, qrPaymentData?.status]);

  const formatCountdown = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const rem = seconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  };

  // Helper: Check QR payment status on backend (polling & manual verify)
  const checkQrPaymentStatus = useCallback(async () => {
    if (!qrPaymentData || (qrPaymentData.status !== "active" && qrPaymentData.status !== "pending")) {
      return;
    }
    try {
      const res = await fetch(
        `/api/payment/razorpay/qr/status?orderId=${encodeURIComponent(qrPaymentData.orderId)}&qrId=${encodeURIComponent(qrPaymentData.qrId)}`,
        { cache: "no-store" }
      );
      const data = await res.json();
      if (!res.ok) return;

      if (data.status === "paid") {
        setQrPaymentData((prev) => (prev ? { ...prev, status: "paid" } : prev));
        const formattedDelivery =
          deliveryDate && deliveryTime
            ? `${new Date(deliveryDate).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })} (${deliveryTime})`
            : undefined;
        completeOrder("UPI", qrPaymentData.orderId, formattedDelivery);
        clearCart();
        setIsSubmitting(false);
        router.push(`/thank-you?orderId=${qrPaymentData.orderId}`);
      } else if (data.status === "expired" || data.status === "failed") {
        setQrPaymentData((prev) => (prev ? { ...prev, status: data.status } : prev));
        setQrError(
          data.error ||
            (data.status === "expired"
              ? "This UPI QR code has expired. Please regenerate a new QR code."
              : "UPI payment failed. Please regenerate QR or try another payment method.")
        );
      }
    } catch {
      // Non-blocking poll error; next tick will retry
    }
  }, [qrPaymentData, deliveryDate, deliveryTime, completeOrder, clearCart, router]);

  useEffect(() => {
    if (!qrPaymentData || (qrPaymentData.status !== "active" && qrPaymentData.status !== "pending")) {
      return;
    }
    const poll = setInterval(() => {
      checkQrPaymentStatus();
    }, 3000);
    return () => clearInterval(poll);
  }, [qrPaymentData, checkQrPaymentStatus]);

  // Format Card Number into groups of 4
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, "").slice(0, 16);
    const formatted = raw.replace(/(\d{4})(?=\d)/g, "$1 ").trim();
    setCardNumber(formatted);
  };

  // Format Expiry as MM/YY
  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let raw = e.target.value.replace(/\D/g, "").slice(0, 4);
    if (raw.length >= 3) {
      raw = `${raw.slice(0, 2)}/${raw.slice(2)}`;
    }
    setCardExpiry(raw);
  };

  // Apply Coupon Logic via Database API
  const handleApplyCoupon = async (e: React.MouseEvent) => {
    e.preventDefault();
    const clean = couponCode.trim().toUpperCase();

    if (!clean) {
      setCouponError("Please enter a coupon code.");
      setCouponSuccess(null);
      return;
    }

    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: clean, subtotal }),
      });
      const data = await res.json();

      if (data.success && data.valid) {
        setCouponApplied(true);
        setAppliedCouponCode(clean);
        setCouponDiscount(Number(data.discount) || 0);
        setCouponError(null);
        setCouponSuccess(data.message || `Coupon '${clean}' applied successfully!`);
      } else {
        setCouponApplied(false);
        setCouponDiscount(0);
        setCouponError(data.error || "Invalid coupon code.");
        setCouponSuccess(null);
      }
    } catch {
      setCouponError("Network error validating coupon code.");
      setCouponSuccess(null);
    }
  };

  // Shared validation before order creation or QR generation
  const validateCheckoutBeforePayment = (options?: { skipCardCheck?: boolean }): boolean => {
    if (!isAuthenticated) {
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("show-signin-modal"));
      }
      return false;
    }

    if (!options?.skipCardCheck && activeTab === "card" && cardNumber.trim().length > 0) {
      const cleanDigits = cardNumber.replace(/\D/g, "");
      if (cleanDigits.length < 15) {
        alert("Please enter a valid 16-digit card number.");
        return false;
      }
      if (!cardExpiry.includes("/") || cardExpiry.length < 5) {
        alert("Please enter a valid card expiry date (MM/YY).");
        return false;
      }
      if (cardCvv.length < 3) {
        alert("Please enter a valid 3-digit CVV.");
        return false;
      }
    }

    if (!pinCode || pinCode.length !== 6) {
      alert("Please enter a valid 6-digit delivery PIN code.");
      return false;
    }

    if (deliveryStatus.loading) {
      alert("Please wait while we verify delivery serviceability for your address.");
      return false;
    }

    if (
      deliveryStatus.serviceable !== true ||
      deliveryStatus.delivery_charge === null ||
      deliveryStatus.distance_km === null ||
      deliveryStatus.distance_km > 50
    ) {
      alert(
        deliveryStatus.distance_km !== null && deliveryStatus.distance_km > 50
          ? "Sorry! Delivery is currently available only within 50 km of Calicut."
          : deliveryStatus.message ||
            "Sorry, delivery is not available to this location. Delivery is currently available only within 50 km of Calicut."
      );
      return false;
    }

    if (senderPinCode && senderPinCode.replace(/\D/g, "").length !== 6) {
      alert("Please enter a valid 6-digit sender PIN code.");
      return false;
    }

    if (!receiverName.trim()) {
      alert("Please enter the receiver's full name.");
      return false;
    }

    if (!receiverMobile.replace(/\D/g, "") || receiverMobile.replace(/\D/g, "").length < 10) {
      alert("Please enter a valid 10-digit mobile number for the receiver.");
      return false;
    }

    if (!houseBuilding.trim() || !street.trim()) {
      alert("Please enter the complete delivery address (House/Building and Street).");
      return false;
    }

    // Sunday cutoff validation (orders on Sunday after 9:00 AM IST cannot be placed for same-day Sunday)
    const currentSchedule = resolveDeliverySchedule(deliveryDate);
    if (currentSchedule.wasAutoAdjusted) {
      setDeliveryDate(currentSchedule.effectiveDate);
      setSundayAdjustmentReason(currentSchedule.reason || SUNDAY_CLOSED_MESSAGE);
      if (deliveryTime && (SUNDAY_TIME_SLOTS.includes(deliveryTime) || deliveryTime === "8:00 AM – 10:00 AM")) {
        setDeliveryTime("");
        setIsCustomDelivery(false);
        try {
          localStorage.removeItem("occassions_delivery_time");
          localStorage.removeItem("occassions_delivery_is_custom");
        } catch {}
      }
      alert(currentSchedule.reason || SUNDAY_CLOSED_MESSAGE);
      const prefSection = document.getElementById("delivery-preference-section");
      if (prefSection) {
        prefSection.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return false;
    }

    const prefErrors: { date?: string; time?: string } = {};
    if (!deliveryDate) {
      prefErrors.date = "Delivery date is mandatory. Please select a date.";
    }
    if (!deliveryTime) {
      prefErrors.time = "Delivery time slot is mandatory. Please select a time slot.";
    }

    if (prefErrors.date || prefErrors.time) {
      setDeliveryPrefError(prefErrors);
      const prefSection = document.getElementById("delivery-preference-section");
      if (prefSection) {
        prefSection.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return false;
    }

    const scheduleValidation = validateDeliveryScheduleOrder(deliveryDate, deliveryTime);
    if (!scheduleValidation.isValid) {
      const errMsg = scheduleValidation.error || SUNDAY_CLOSED_MESSAGE;
      if (scheduleValidation.isSundayWindowClosed) {
        setSundayAdjustmentReason(errMsg);
      }
      setDeliveryPrefError({
        date: scheduleValidation.isSundayWindowClosed ? errMsg : undefined,
        time: !scheduleValidation.isSundayWindowClosed ? errMsg : undefined,
      });
      alert(errMsg);
      const prefSection = document.getElementById("delivery-preference-section");
      if (prefSection) {
        prefSection.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return false;
    }

    return true;
  };

  // Shared helper: creates (or reuses unpaid) backend order in Neon PostgreSQL
  const createOrReuseBackendOrder = async (): Promise<string> => {
    const deliveryPayload = {
      senderName,
      senderMobile: `+91 ${senderMobile}`,
      senderEmail,
      receiverName,
      receiverMobile: `+91 ${receiverMobile}`,
      houseBuilding,
      street,
      landmark,
      city,
      state,
      pinCode,
      deliveryDate,
      deliveryTime,
      isCustomDelivery,
    };

    const paymentPayload = {
      type: activeTab,
      bank: activeTab === "netbanking" ? selectedBank : undefined,
      upiId: activeTab === "upi" ? upiId : undefined,
      cardholder: activeTab === "card" ? cardHolder : undefined,
      cardLast4:
        activeTab === "card"
          ? cardNumber.replace(/\s/g, "").slice(-4)
          : undefined,
    };

    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        reuseOrderId: pendingOrderId || undefined,
        delivery: deliveryPayload,
        paymentMethod: paymentPayload,
        couponCode: couponApplied ? appliedCouponCode : null,
        total: finalTotal,
        items: (checkoutItems.length > 0 ? checkoutItems : [primaryItem]).map((it: any) => ({
          id: it.id,
          productId: it.id,
          name: it.name,
          quantity: it.quantity || 1,
          price: it.price,
          image: it.image,
        })),
      }),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(
        data.error ||
          "Sorry, delivery is not available to this location. Please enter another delivery location."
      );
    }

    setPendingOrderId(data.orderId);

    // Sync address to user profile if logged in and saveToProfile is enabled
    if (isAuthenticated && saveToProfile) {
      try {
        const addrPayload = {
          fullName: receiverName,
          phone: `+91 ${receiverMobile}`,
          house: houseBuilding,
          street,
          area: landmark,
          city,
          state,
          pinCode,
          type: "Home",
          isDefault: savedAddresses.length === 0,
        };
        if (selectedAddressId && selectedAddressId !== "new" && !isSameAsSender) {
          fetch(`/api/addresses/${selectedAddressId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify(addrPayload),
          }).catch(() => {});
        } else {
          fetch("/api/addresses", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify(addrPayload),
          }).catch(() => {});
        }
      } catch (e) {
        console.warn("Could not sync address to profile:", e);
      }
    }

    return data.orderId;
  };

  // Shared Razorpay Standard Checkout launcher (also used for UPI QR modal checkout)
  const launchRazorpayCheckout = async (orderId: string, prioritizeUpi: boolean = false) => {
    const paymentMethodTitle =
      activeTab === "upi"
        ? "UPI"
        : activeTab === "card"
          ? "Credit / Debit Card"
          : `Net Banking (${selectedBank})`;

    const formattedDelivery =
      deliveryDate && deliveryTime
        ? `${new Date(deliveryDate).toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })} (${deliveryTime})`
        : undefined;

    const rzpOrderRes = await fetch("/api/create-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: Math.round(finalTotal * 100),
        currency: "INR",
        receipt: `rcpt_${orderId}`,
        appOrderId: orderId,
        notes: {
          appOrderId: orderId,
        },
      }),
    });

    const rzpOrderData = await rzpOrderRes.json();
    if (!rzpOrderRes.ok || !rzpOrderData.order_id) {
      throw new Error(rzpOrderData.error || "Failed to initialize Razorpay payment order");
    }

    await loadRazorpayScript();

    const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "";

    const rzpOptions: Record<string, any> = {
      key: keyId,
      amount: rzpOrderData.amount,
      currency: rzpOrderData.currency,
      name: "Occasions Flowers & Gifts",
      description: `Order #${orderId} - Floral Arrangement & Gift Delivery`,
      order_id: rzpOrderData.order_id,
      prefill: {
        name: senderName || receiverName,
        email: senderEmail,
        contact: (senderMobile || receiverMobile || "").replace(/\D/g, "").slice(-10),
        method: activeTab === "upi" || prioritizeUpi ? "upi" : undefined,
      },
      theme: {
        color: "#e11d48",
      },
      modal: {
        ondismiss: function () {
          setIsSubmitting(false);
          console.log("Razorpay checkout modal closed by user");
        },
      },
      handler: async function (paymentResponse: {
        razorpay_payment_id: string;
        razorpay_order_id: string;
        razorpay_signature: string;
      }) {
        try {
          const verifyRes = await fetch("/api/verify-payment", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              razorpay_order_id: paymentResponse.razorpay_order_id,
              razorpay_payment_id: paymentResponse.razorpay_payment_id,
              razorpay_signature: paymentResponse.razorpay_signature,
              app_order_id: orderId,
            }),
          });

          const verifyData = await verifyRes.json();
          if (!verifyRes.ok || !verifyData.success) {
            alert(verifyData.error || "Payment signature verification failed. Please contact support.");
            setIsSubmitting(false);
            return;
          }

          completeOrder(paymentMethodTitle, orderId, formattedDelivery);
          clearCart();
          setIsSubmitting(false);
          router.push(`/thank-you?orderId=${orderId}`);
        } catch (verErr: any) {
          console.error("Signature verification error:", verErr);
          alert(`Payment verification failed: ${verErr.message || "Failed to verify signature"}`);
          setIsSubmitting(false);
        }
      },
    };

    if (activeTab === "upi" || prioritizeUpi) {
      rzpOptions.config = {
        display: {
          blocks: {
            upi: {
              name: "Pay via UPI QR / Apps",
              instruments: [{ method: "upi" }],
            },
          },
          sequence: ["block.upi"],
          preferences: {
            show_default_blocks: true,
          },
        },
      };
    }

    const rzp = new (window as any).Razorpay(rzpOptions);
    rzp.on("payment.failed", function (response: any) {
      console.error("Payment failed:", response.error);
      fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "fail",
          paymentStatus: "failed",
          notes: `Payment failed: ${response.error?.description || "Transaction declined"} (Code: ${response.error?.code || "unknown"})`,
        }),
      }).catch((err) => console.error("Failed to report payment failure:", err));
      alert(`Payment failed: ${response.error?.description || "Transaction declined"}`);
      setIsSubmitting(false);
    });

    rzp.open();
  };

  // Generate dynamic Razorpay UPI QR tied to backend order ID & amount
  const handleGenerateUpiQr = async (forceRegenerate: boolean = false) => {
    if (!validateCheckoutBeforePayment({ skipCardCheck: true })) return;

    setQrLoading(true);
    setQrError(null);
    setQrUnavailableCode(null);

    try {
      const orderId = await createOrReuseBackendOrder();
      const qrRes = await fetch("/api/payment/razorpay/qr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ orderId, forceRegenerate }),
      });

      const qrData = await qrRes.json();

      if (!qrRes.ok || !qrData.success) {
        if (qrData.alreadyPaid) {
          completeOrder("UPI", orderId);
          clearCart();
          router.push(`/thank-you?orderId=${orderId}`);
          return;
        }
        if (qrData.code === "RAZORPAY_QR_NOT_ENABLED") {
          setQrUnavailableCode(qrData.code);
        }
        setQrError(qrData.error || "Unable to generate Razorpay UPI QR code.");
        return;
      }

      setQrPaymentData({
        orderId: qrData.orderId,
        qrId: qrData.qrId,
        razorpayOrderId: qrData.razorpayOrderId,
        imageUrl: qrData.imageUrl,
        amount: qrData.amount,
        closeBy: qrData.closeBy || null,
        status: "active",
      });
      setShowQrCode(true);
    } catch (err: any) {
      setQrError(err?.message || "Failed to generate UPI QR code.");
    } finally {
      setQrLoading(false);
    }
  };

  // Fallback action: open Razorpay Checkout pre-configured for UPI QR when merchant QR Codes API is unavailable
  const handleOpenRazorpayUpiCheckout = async () => {
    if (!validateCheckoutBeforePayment({ skipCardCheck: true })) return;
    setIsSubmitting(true);
    try {
      const orderId = pendingOrderId || (await createOrReuseBackendOrder());
      await launchRazorpayCheckout(orderId, true);
    } catch (err: any) {
      alert(`Payment error: ${err.message || "Could not open Razorpay UPI Checkout"}`);
      setIsSubmitting(false);
    }
  };

  // Master Form Submission (Delivery + Payment)
  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateCheckoutBeforePayment()) return;

    if (activeTab === "upi" && qrPaymentData?.status === "paid") {
      completeOrder("UPI", qrPaymentData.orderId);
      clearCart();
      router.push(`/thank-you?orderId=${qrPaymentData.orderId}`);
      return;
    }

    setIsSubmitting(true);

    try {
      const orderId = await createOrReuseBackendOrder();
      await launchRazorpayCheckout(orderId, activeTab === "upi");
    } catch (err: any) {
      console.error("Order submission error:", err);
      alert(`Payment error: ${err.message || "Could not process order"}`);
      setIsSubmitting(false);
    }
  };

  if (!mounted) {
    return null;
  }

  return (
    <div className={styles.pageWrapper}>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      <Navbar />

      <main className={styles.mainContainer}>
        {/* Breadcrumb Navigation: Home > Cart > Delivery Information */}
        <Breadcrumb
          items={[
            { label: "Cart", href: "/cart" },
            { label: "Delivery Information" },
          ]}
        />

        {/* Centered Heading */}
        <div className={styles.headerSection}>
          <h1 className={styles.pageTitle}>Delivery Information</h1>
          <p className={styles.pageSubtitle}>
            Where should we deliver your golden roses?
          </p>
        </div>

        {/* Unified Checkout Form */}
        <form onSubmit={handleSubmitOrder} className={styles.checkoutGrid}>
          {/* ================= LEFT COLUMN ================= */}
          <div className={styles.leftColumn}>
            {!isAuthenticated && (
              <div className={styles.authNoticeBanner}>
                <div className={styles.authNoticeLeft}>
                  <div className={styles.authNoticeIconWrap}>
                    <Lock size={18} className={styles.authNoticeIcon} />
                  </div>
                  <div>
                    <h3 className={styles.authNoticeTitle}>Checkout as Member or Guest</h3>
                    <p className={styles.authNoticeSub}>
                      Sign in to auto-fill your details, track real-time delivery, and earn rewards.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (typeof window !== "undefined") {
                      window.dispatchEvent(new CustomEvent("show-signin-modal"));
                    }
                  }}
                  className={styles.authNoticeBtn}
                >
                  Sign In
                </button>
              </div>
            )}

            {/* Sender Details */}
            <div className={styles.sectionHeader} style={{ marginTop: 0 }}>
              <h2 className={styles.sectionTitle}>Sender Details</h2>
            </div>

            <div className={`${styles.formRow} ${styles.threeCols}`}>
              <div className={styles.fieldGroup}>
                <label htmlFor="senderName" className={styles.fieldLabel}>
                  Sender Name
                </label>
                <input
                  id="senderName"
                  type="text"
                  required
                  placeholder="Your full name"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  className={styles.inputField}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="senderMobile" className={styles.fieldLabel}>
                  Sender Mobile
                </label>
                <div className={styles.phoneInputWrapper}>
                  <span className={styles.phonePrefix}>+91</span>
                  <input
                    id="senderMobile"
                    type="tel"
                    required
                    maxLength={10}
                    placeholder="10-digit mobile"
                    pattern="[6-9][0-9]{9}"
                    title="Enter a valid 10-digit Indian mobile number"
                    value={senderMobile}
                    onChange={(e) =>
                      setSenderMobile(e.target.value.replace(/\D/g, ""))
                    }
                    className={styles.phoneInputField}
                  />
                </div>
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="senderEmail" className={styles.fieldLabel}>
                  Email Address
                </label>
                <input
                  id="senderEmail"
                  type="email"
                  required
                  placeholder="your.email@example.com"
                  value={senderEmail}
                  onChange={(e) => setSenderEmail(e.target.value)}
                  className={styles.inputField}
                />
              </div>
            </div>

            <div className={`${styles.formRow} ${styles.threeCols}`}>
              <div className={styles.fieldGroup}>
                <label htmlFor="senderHouseBuilding" className={styles.fieldLabel}>
                  House / Building Name
                </label>
                <input
                  id="senderHouseBuilding"
                  type="text"
                  required
                  placeholder="Flat, House no."
                  value={senderHouseBuilding}
                  onChange={(e) => setSenderHouseBuilding(e.target.value)}
                  className={styles.inputField}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="senderStreet" className={styles.fieldLabel}>
                  Street
                </label>
                <input
                  id="senderStreet"
                  type="text"
                  required
                  placeholder="Street, Area name"
                  value={senderStreet}
                  onChange={(e) => setSenderStreet(e.target.value)}
                  className={styles.inputField}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="senderLandmark" className={styles.fieldLabel}>
                  Landmark
                </label>
                <input
                  id="senderLandmark"
                  type="text"
                  placeholder="Near something (optional)"
                  value={senderLandmark}
                  onChange={(e) => setSenderLandmark(e.target.value)}
                  className={styles.inputField}
                />
              </div>
            </div>

            <div className={`${styles.formRow} ${styles.threeCols}`}>
              <div className={styles.fieldGroup}>
                <label htmlFor="senderCity" className={styles.fieldLabel}>
                  City
                </label>
                <select
                  id="senderCity"
                  required
                  value={senderCity}
                  onChange={(e) => setSenderCity(e.target.value)}
                  className={styles.selectField}
                >
                  {KERALA_CITIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="senderState" className={styles.fieldLabel}>
                  State
                </label>
                <input
                  id="senderState"
                  type="text"
                  required
                  value={senderState}
                  readOnly
                  className={`${styles.inputField} ${styles.readOnlyField}`}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="senderPinCode" className={styles.fieldLabel}>
                  PIN Code
                </label>
                <input
                  id="senderPinCode"
                  type="text"
                  required
                  maxLength={6}
                  pattern="[0-9]{6}"
                  title="6-digit PIN code"
                  placeholder="e.g. 673001"
                  value={senderPinCode}
                  onChange={(e) => setSenderPinCode(e.target.value.replace(/\D/g, ""))}
                  className={styles.inputField}
                />
              </div>
            </div>

            <hr className={styles.divider} />

            {/* Receiver Details */}
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Receiver Details & Address</h2>
            </div>

            {/* Saved Delivery Addresses Selector */}
            {savedAddresses.length > 0 && (
              <div className={styles.savedAddressSection}>
                <div className={styles.savedAddressHeader}>
                  <div className={styles.savedAddressTitle}>
                    <MapPin size={18} color="#e4004b" />
                    <span>Select Saved Delivery Address</span>
                  </div>
                  <Link href="/profile" className={styles.savedAddressManageLink}>
                    <span>Manage in Profile</span>
                    <ExternalLink size={13} />
                  </Link>
                </div>

                <div className={styles.savedAddressGrid}>
                  {savedAddresses.map((addr) => {
                    const isSelected = selectedAddressId === addr.id;
                    return (
                      <div
                        key={addr.id}
                        onClick={() => handleSelectSavedAddress(addr)}
                        className={`${styles.savedAddressCard} ${isSelected ? styles.savedAddressCardActive : ""
                          }`}
                      >
                        <div className={styles.savedAddressCardTop}>
                          <span className={styles.savedAddressBadge}>
                            {addr.type || "Home"} {addr.isDefault ? "• Default" : ""}
                          </span>
                          <input
                            type="radio"
                            name="selectedSavedAddress"
                            checked={isSelected}
                            onChange={() => handleSelectSavedAddress(addr)}
                            className={styles.savedAddressRadio}
                          />
                        </div>
                        <p className={styles.savedAddressName}>{addr.fullName}</p>
                        <p className={styles.savedAddressText}>
                          {addr.house}, {addr.street}
                          {addr.area ? `, ${addr.area}` : ""}
                        </p>
                        <p className={styles.savedAddressText}>
                          {addr.city}, {addr.state} - {addr.pinCode}
                        </p>
                        <p className={styles.savedAddressPhone}>{addr.phone}</p>
                      </div>
                    );
                  })}

                  <div
                    onClick={handleUseNewAddress}
                    className={`${styles.savedAddressCard} ${styles.newAddressCard} ${selectedAddressId === "new" ? styles.newAddressCardActive : ""
                      }`}
                  >
                    <Plus size={16} />
                    <span>Enter New Address</span>
                  </div>
                </div>
              </div>
            )}

            <div style={{ backgroundColor: "#fdf2f5", padding: "12px 16px", borderRadius: "8px", marginBottom: "24px" }}>
              <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.95rem", cursor: "pointer", color: "#3b2a22", fontWeight: 500 }}>
                <input
                  type="checkbox"
                  checked={isSameAsSender}
                  onChange={(e) => handleToggleSameAsSender(e.target.checked)}
                  style={{ accentColor: "#e4004b", width: "18px", height: "18px", cursor: "pointer" }}
                />
                <span>Same as Sender</span>
              </label>
            </div>

            <div className={`${styles.formRow} ${styles.twoCols}`}>
              <div className={styles.fieldGroup}>
                <label htmlFor="receiverName" className={styles.fieldLabel}>
                  Receiver Name
                </label>
                <input
                  id="receiverName"
                  type="text"
                  required
                  placeholder="Recipient's full name"
                  value={receiverName}
                  onChange={(e) => setReceiverName(e.target.value)}
                  className={styles.inputField}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="receiverMobile" className={styles.fieldLabel}>
                  Receiver Mobile
                </label>
                <div className={styles.phoneInputWrapper}>
                  <span className={styles.phonePrefix}>+91</span>
                  <input
                    id="receiverMobile"
                    type="tel"
                    required
                    maxLength={10}
                    placeholder="10-digit mobile"
                    pattern="[6-9][0-9]{9}"
                    title="Enter a valid 10-digit Indian mobile number"
                    value={receiverMobile}
                    onChange={(e) =>
                      setReceiverMobile(e.target.value.replace(/\D/g, ""))
                    }
                    className={styles.phoneInputField}
                  />
                </div>
              </div>
            </div>

            <div className={`${styles.formRow} ${styles.threeCols}`}>
              <div className={styles.fieldGroup}>
                <label htmlFor="houseBuilding" className={styles.fieldLabel}>
                  House / Building Name
                </label>
                <input
                  id="houseBuilding"
                  type="text"
                  required
                  placeholder="Flat, House no., Apartment name"
                  value={houseBuilding}
                  onChange={(e) => setHouseBuilding(e.target.value)}
                  onBlur={() => {
                    if (pinCode && pinCode.length === 6) checkDeliveryPin(pinCode);
                  }}
                  className={styles.inputField}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="street" className={styles.fieldLabel}>
                  Street
                </label>
                <input
                  id="street"
                  type="text"
                  required
                  placeholder="Street, Area name"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  onBlur={() => {
                    if (pinCode && pinCode.length === 6) checkDeliveryPin(pinCode);
                  }}
                  className={styles.inputField}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="landmark" className={styles.fieldLabel}>
                  Landmark
                </label>
                <input
                  id="landmark"
                  type="text"
                  placeholder="Near something (optional)"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  onBlur={() => {
                    if (pinCode && pinCode.length === 6) checkDeliveryPin(pinCode);
                  }}
                  className={styles.inputField}
                />
              </div>
            </div>

            <div className={`${styles.formRow} ${styles.threeCols}`}>
              <div className={styles.fieldGroup}>
                <label htmlFor="city" className={styles.fieldLabel}>
                  City
                </label>
                <select
                  id="city"
                  required
                  value={city}
                  onChange={(e) => {
                    setCity(e.target.value);
                    if (pinCode && pinCode.length === 6) checkDeliveryPin(pinCode);
                  }}
                  className={styles.selectField}
                >
                  {KERALA_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="state" className={styles.fieldLabel}>
                  State
                </label>
                <input
                  id="state"
                  type="text"
                  required
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className={styles.inputField}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="pinCode" className={styles.fieldLabel}>
                  PIN Code
                </label>
                <div className={styles.pinInputWrapper}>
                  <input
                    id="pinCode"
                    type="text"
                    required
                    maxLength={6}
                    pattern="[0-9]{6}"
                    title="Enter 6-digit postal PIN code"
                    placeholder="6 digits"
                    value={pinCode}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, "").slice(0, 6);
                      setPinCode(val);
                      if (typeof window !== "undefined") {
                        try {
                          if (val.length === 6) {
                            localStorage.setItem("occassions_delivery_pincode", val);
                          } else if (!val) {
                            localStorage.removeItem("occassions_delivery_pincode");
                            localStorage.removeItem("occassions_delivery_area");
                          }
                        } catch {}
                      }
                      checkDeliveryPin(val);
                    }}
                    className={`${styles.inputField} ${deliveryStatus.serviceable === true
                        ? styles.inputSuccess
                        : deliveryStatus.serviceable === false
                          ? styles.inputError
                          : ""
                      }`}
                  />
                  {deliveryStatus.loading && (
                    <span className={styles.pinLoadingSpinner}>…</span>
                  )}
                </div>

                {/* Serviceability feedback note */}
                {deliveryStatus.loading && (
                  <p className={styles.pinCheckingText}>
                    Calculating road distance from shop...
                  </p>
                )}

                {!deliveryStatus.loading && deliveryStatus.serviceable === true && deliveryStatus.distance_km !== null && (
                  <p style={{ fontSize: "0.82rem", color: "#059669", marginTop: "6px", display: "flex", alignItems: "center", gap: "6px" }}>
                    <CheckCircle2 size={14} color="#059669" />
                    <span>
                      {deliveryStatus.area ? `${deliveryStatus.area}: ` : ""}
                      Road distance {deliveryStatus.distance_km} km ({deliveryStatus.delivery_charge === 0 ? "Free delivery" : `₹${deliveryStatus.delivery_charge} delivery`})
                    </span>
                  </p>
                )}

                {!deliveryStatus.loading && deliveryStatus.serviceable === false && (
                  <div className={styles.pinErrorText} role="alert">
                    <AlertCircle size={14} className={styles.feedbackIcon} />
                    <span>
                      {deliveryStatus.message ||
                        "Sorry, delivery is not available to this location. Please enter another delivery location."}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {isAuthenticated && (
              <label className={styles.saveAddressCheckboxRow}>
                <input
                  type="checkbox"
                  checked={saveToProfile}
                  onChange={(e) => setSaveToProfile(e.target.checked)}
                  style={{ accentColor: "#e4004b", width: "18px", height: "18px", cursor: "pointer" }}
                />
                <span>Save / update this delivery address in My Profile for express checkout next time</span>
              </label>
            )}

            {/* Delivery Date & Time (Mandatory) */}
            <div id="delivery-preference-section" className={styles.deliveryTimeSection}>
              <h2 className={styles.deliveryTimeHeading}>
                Delivery Preference <span className={styles.requiredStar}>*</span>
              </h2>

              {/* Sunday Adjustment Reason Notice */}
              {sundayAdjustmentReason && (
                <div className={styles.sundayNoticeCard}>
                  <AlertCircle size={16} className={styles.sundayNoticeIcon} />
                  <div>
                    <strong>Sunday Order Window Closed:</strong> {sundayAdjustmentReason}
                  </div>
                </div>
              )}

              <div className={styles.deliveryDropdownsRow}>
                <div className={styles.deliveryDropdownCol}>
                  <label className={styles.dropdownLabel}>
                    Delivery Date <span className={styles.requiredStar}>*</span>
                  </label>
                  <div
                    className={`${styles.dropdownPill} ${deliveryPrefError?.date ? styles.dropdownPillError : ""
                      }`}
                    onClick={() => {
                      setShowDateModal(true);
                      if (deliveryPrefError?.date) {
                        setDeliveryPrefError((prev) => (prev ? { ...prev, date: undefined } : null));
                      }
                    }}
                    style={{ cursor: "pointer" }}
                  >
                    <div className={styles.dropdownSelect} style={{ display: "flex", alignItems: "center" }}>
                      {deliveryDate
                        ? new Date(deliveryDate).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })
                        : "Select Date"}
                    </div>
                    {deliveryDate ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeliveryDate("");
                          setSundayAdjustmentReason(null);
                          try {
                            localStorage.removeItem("occassions_delivery_date");
                          } catch {}
                        }}
                        style={{ background: "none", border: "none", cursor: "pointer", color: "#94a3b8", display: "flex", padding: 0 }}
                        title="Clear delivery date"
                        aria-label="Clear delivery date"
                      >
                        <X size={14} />
                      </button>
                    ) : (
                      <Calendar size={14} className={styles.dropdownChevron} />
                    )}
                  </div>
                  {deliveryPrefError?.date && (
                    <span className={styles.fieldErrorText}>
                      <AlertCircle size={13} />
                      {deliveryPrefError.date}
                    </span>
                  )}
                </div>

                <div className={styles.deliveryDropdownCol}>
                  <label className={styles.dropdownLabel}>
                    Delivery Time Slot <span className={styles.requiredStar}>*</span>
                  </label>
                  <div
                    className={`${styles.dropdownPill} ${deliveryPrefError?.time ? styles.dropdownPillError : ""
                      }`}
                    onClick={() => {
                      setShowTimeSlotModal(true);
                      if (deliveryPrefError?.time) {
                        setDeliveryPrefError((prev) => (prev ? { ...prev, time: undefined } : null));
                      }
                    }}
                    style={{ cursor: "pointer" }}
                  >
                    <div className={styles.dropdownSelect} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      {deliveryTime ? (
                        <>
                          <span>{deliveryTime}</span>
                          {isCustomDelivery && (
                            <span style={{ fontSize: "0.72rem", color: "#e4004b", fontWeight: 700, backgroundColor: "#fff1f2", padding: "1px 6px", borderRadius: "4px" }}>
                              +₹100
                            </span>
                          )}
                        </>
                      ) : (
                        "Select Time"
                      )}
                    </div>
                    {deliveryTime ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeliveryTime("");
                          setIsCustomDelivery(false);
                          try {
                            localStorage.removeItem("occassions_delivery_time");
                            localStorage.removeItem("occassions_delivery_is_custom");
                          } catch {}
                        }}
                        style={{ background: "none", border: "none", cursor: "pointer", color: "#94a3b8", display: "flex", padding: 0 }}
                        title="Clear time slot"
                        aria-label="Clear time slot"
                      >
                        <X size={14} />
                      </button>
                    ) : (
                      <Clock size={14} className={styles.dropdownChevron} />
                    )}
                  </div>
                  {deliveryPrefError?.time && (
                    <span className={styles.fieldErrorText}>
                      <AlertCircle size={13} />
                      {deliveryPrefError.time}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Time Slot Modal */}
            <TimeSlotModal
              isOpen={showTimeSlotModal}
              onClose={() => setShowTimeSlotModal(false)}
              selectedDate={deliveryDate}
              currentSlot={deliveryTime}
              onConfirm={(deliveryType, slot, price) => {
                setDeliveryTime(slot);
                const isCustom = deliveryType === "Specific" || price === 100 || isSpecificOrCustomSlot(slot);
                setIsCustomDelivery(isCustom);
                try {
                  localStorage.setItem("occassions_delivery_time", slot);
                  localStorage.setItem("occassions_delivery_is_custom", String(isCustom));
                } catch {}
                setDeliveryPrefError((prev) => (prev ? { ...prev, time: undefined } : null));
                setShowTimeSlotModal(false);
              }}
            />

            {/* Date Modal */}
            <DateModal
              isOpen={showDateModal}
              onClose={() => setShowDateModal(false)}
              selectedDate={deliveryDate}
              onConfirm={(date) => {
                const schedule = resolveDeliverySchedule(date);
                setDeliveryDate(schedule.effectiveDate);
                if (schedule.wasAutoAdjusted) {
                  setSundayAdjustmentReason(schedule.reason || SUNDAY_REASON_MESSAGE);
                } else {
                  setSundayAdjustmentReason(null);
                }
                if (deliveryTime) {
                  const isSundaySlot = SUNDAY_TIME_SLOTS.includes(deliveryTime) || deliveryTime === "8:00 AM – 10:00 AM";
                  const isCompatible = schedule.isSunday ? SUNDAY_TIME_SLOTS.includes(deliveryTime) : !isSundaySlot;
                  if (!isCompatible) {
                    setDeliveryTime("");
                    setIsCustomDelivery(false);
                    try {
                      localStorage.removeItem("occassions_delivery_time");
                      localStorage.removeItem("occassions_delivery_is_custom");
                    } catch {}
                  }
                }
                try {
                  localStorage.setItem("occassions_delivery_date", schedule.effectiveDate);
                } catch {}
                setDeliveryPrefError((prev) => (prev ? { ...prev, date: undefined } : null));
                setShowDateModal(false);
              }}
            />

            {/* Payment Method Section */}
            <div className={styles.paymentSection}>
              <h2 className={styles.paymentHeading}>Payment Method</h2>
              <p className={styles.paymentSubnote}>
                All transactions are encrypted and secure.
              </p>

              {/* 3 Tabs: UPI, Card, Net Bank */}
              <div className={styles.paymentTabsRow}>
                <button
                  type="button"
                  onClick={() => setActiveTab("upi")}
                  className={`${styles.paymentTabBtn} ${activeTab === "upi" ? styles.activeTabBtn : ""
                    }`}
                  aria-label="Pay with UPI"
                >
                  <Smartphone size={20} className={styles.tabIcon} />
                  <span>UPI</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("card")}
                  className={`${styles.paymentTabBtn} ${activeTab === "card" ? styles.activeTabBtn : ""
                    }`}
                  aria-label="Pay with Credit or Debit Card"
                >
                  <CreditCard size={20} className={styles.tabIcon} />
                  <span>Card</span>
                </button>
              </div>

              {/* White Rounded Card showing fields for active tab */}
              <div className={styles.paymentCardBox}>
                {activeTab === "card" && (
                  <div>
                    <h3 className={styles.cardBoxHeader}>Credit / Debit Card</h3>

                    <div className={styles.formRow}>
                      <div className={styles.fieldGroup}>
                        <label className={styles.fieldLabel}>Cardholder Name</label>
                        <input
                          type="text"
                          required={activeTab === "card"}
                          placeholder="Name printed on card"
                          value={cardHolder}
                          onChange={(e) => setCardHolder(e.target.value)}
                          className={styles.inputField}
                        />
                      </div>
                    </div>

                    <div className={styles.formRow}>
                      <div className={styles.fieldGroup}>
                        <label className={styles.fieldLabel}>Card Number</label>
                        <div className={styles.cardInputWithIcon}>
                          <input
                            type="text"
                            required={activeTab === "card"}
                            maxLength={19}
                            placeholder="4532 •••• •••• 8892"
                            value={cardNumber}
                            onChange={handleCardNumberChange}
                            className={styles.inputField}
                          />
                          <CreditCard size={18} className={styles.cardBrandIcon} />
                        </div>
                      </div>
                    </div>

                    <div className={`${styles.formRow} ${styles.twoCols}`}>
                      <div className={styles.fieldGroup}>
                        <label className={styles.fieldLabel}>Expiry</label>
                        <input
                          type="text"
                          required={activeTab === "card"}
                          maxLength={5}
                          placeholder="MM/YY"
                          value={cardExpiry}
                          onChange={handleExpiryChange}
                          className={styles.inputField}
                        />
                      </div>

                      <div className={styles.fieldGroup}>
                        <label className={styles.fieldLabel}>CVV</label>
                        <input
                          type="password"
                          required={activeTab === "card"}
                          maxLength={4}
                          placeholder="•••"
                          value={cardCvv}
                          onChange={(e) =>
                            setCardCvv(e.target.value.replace(/\D/g, ""))
                          }
                          className={styles.inputField}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "upi" && (
                  <div>
                    <h3 className={styles.upiBoxHeader}>Pay by any UPI App</h3>
                    <div className={styles.upiInterfaceWrapper}>
                      <div
                        className={`${styles.qrBox} ${
                          showQrCode && qrPaymentData?.imageUrl ? styles.qrBoxActive : ""
                        }`}
                      >
                        {qrLoading ? (
                          <div className={styles.qrLoadingState}>
                            <span>Generating QR...</span>
                          </div>
                        ) : showQrCode && qrPaymentData?.imageUrl ? (
                          <img
                            src={qrPaymentData.imageUrl}
                            alt={`Scan to pay ₹${finalTotal.toFixed(2)} for Order #${qrPaymentData.orderId}`}
                            className={styles.qrImageRendered}
                          />
                        ) : (
                          <div className={styles.qrImagePlaceholder}>
                            <div className={styles.showQrOverlay}>
                              <button
                                type="button"
                                className={styles.showQrBtn}
                                onClick={() => handleGenerateUpiQr(false)}
                                disabled={qrLoading}
                              >
                                SHOW QR
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                      <div className={styles.upiAppsSection}>
                        <p className={styles.upiAppsText}>
                          Scan QR code with any upi app to proceed with payment of ₹{finalTotal.toFixed(2)}
                        </p>
                        <div className={styles.upiAppsGrid}>
                          <div className={styles.upiAppIcon}><img src="/images/phonepe.png" alt="PhonePe" /></div>
                          <div className={styles.upiAppIcon}><img src="/images/gpay.png" alt="GPay" /></div>
                          <div className={styles.upiAppIcon}><img src="/images/paytm.png" alt="Paytm" /></div>
                        </div>

                        {qrPaymentData && (qrPaymentData.status === "active" || qrPaymentData.status === "pending") && (
                          <div className={styles.qrStatusBox}>
                            <span>
                              Order #{qrPaymentData.orderId} · Waiting for UPI payment verification
                              {qrSecondsLeft !== null ? ` (${formatCountdown(qrSecondsLeft)})` : ""}
                            </span>
                            <div className={styles.qrActionsRow}>
                              <button
                                type="button"
                                className={styles.qrSecondaryBtn}
                                onClick={checkQrPaymentStatus}
                              >
                                Verify Payment Status
                              </button>
                              <button
                                type="button"
                                className={styles.qrSecondaryBtn}
                                onClick={() => handleGenerateUpiQr(true)}
                                disabled={qrLoading}
                              >
                                Regenerate QR
                              </button>
                            </div>
                          </div>
                        )}

                        {qrError && (
                          <div className={styles.qrErrorBox}>
                            <p>{qrError}</p>
                            <div className={styles.qrActionsRow}>
                              {qrUnavailableCode === "RAZORPAY_QR_NOT_ENABLED" ? (
                                <button
                                  type="button"
                                  className={styles.showQrBtn}
                                  onClick={handleOpenRazorpayUpiCheckout}
                                  disabled={isSubmitting}
                                >
                                  Open Razorpay UPI QR
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  className={styles.showQrBtn}
                                  onClick={() => handleGenerateUpiQr(true)}
                                  disabled={qrLoading}
                                >
                                  Regenerate QR
                                </button>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ================= RIGHT COLUMN: STICKY ORDER SUMMARY ================= */}
          <aside className={styles.orderSummaryCard}>
            <h2 className={styles.summaryTitle}>Order Summary</h2>

            {/* Product Thumbnail & Details */}
            <div className={styles.productSnippetList}>
              {visibleCheckoutItems.map((item, idx) => (
                <div key={`${item.id}-${idx}`} className={styles.productSnippet}>
                  <img
                    src={item.image}
                    alt={item.name}
                    className={styles.productThumbnail}
                  />
                  <div className={styles.productMeta}>
                    <h3 className={styles.productName}>{item.name}</h3>
                    <p className={styles.productSubtitle}>
                      {item.subtitle || "Premium Preserved Item"} {item.quantity && item.quantity > 1 ? `· Qty: ${item.quantity}` : ""}
                    </p>
                    <div className={styles.itemPriceRow}>
                      <span className={styles.itemPriceVal}>
                        ₹{((item.price || 0) * (item.quantity || 1)).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {displayCheckoutItems.length > 2 && (
              <div className={styles.viewMoreContainer}>
                <button
                  type="button"
                  className={styles.viewMoreDropdownBtn}
                  onClick={() => setShowAllItems((prev) => !prev)}
                  aria-expanded={showAllItems}
                >
                  <span>
                    {showAllItems
                      ? "Show Less"
                      : `View More (${displayCheckoutItems.length - 2} more item${displayCheckoutItems.length - 2 > 1 ? "s" : ""})`}
                  </span>
                  <ChevronDown
                    size={16}
                    className={`${styles.viewMoreChevron} ${showAllItems ? styles.chevronRotated : ""}`}
                  />
                </button>
              </div>
            )}

            {/* Breakdown Rows */}
            <div className={styles.breakdownList}>
              <div className={styles.breakdownRow}>
                <span>Price</span>
                <span className={styles.breakdownValue}>
                  ₹{unitPrice.toFixed(2)}
                </span>
              </div>
              <div className={styles.breakdownRow}>
                <span>Quantity</span>
                <span className={styles.breakdownValue}>x {quantity}</span>
              </div>
              {isCustomDelivery ? (
                <>
                  <div className={styles.breakdownRow}>
                    <span>Base Delivery</span>
                    <span className={styles.breakdownValue}>
                      {deliveryStatus.loading ? (
                        <span className={styles.calculatingText}>Calculating...</span>
                      ) : !pinCode || pinCode.length !== 6 ? (
                        <span style={{ color: "#64748b", fontSize: "0.85rem" }}>Enter PIN code</span>
                      ) : deliveryStatus.serviceable === false ? (
                        <span className={styles.unavailableText}>Unavailable</span>
                      ) : baseDeliveryCharge === 0 ? (
                        <span className={styles.freeDeliveryBadge}>Free</span>
                      ) : (
                        `₹${baseDeliveryCharge.toFixed(2)}`
                      )}
                    </span>
                  </div>
                  <div className={styles.breakdownRow}>
                    <span>Specific Time Add-on</span>
                    <span className={styles.breakdownValue} style={{ color: "#e4004b", fontWeight: 600 }}>
                      +₹100.00
                    </span>
                  </div>
                  <div className={styles.breakdownRow}>
                    <span>Total Delivery Charge</span>
                    <span className={styles.breakdownValue}>
                      {deliveryStatus.loading ? (
                        <span className={styles.calculatingText}>Calculating...</span>
                      ) : !pinCode || pinCode.length !== 6 ? (
                        <span style={{ color: "#64748b", fontSize: "0.85rem" }}>Enter PIN code</span>
                      ) : deliveryStatus.serviceable === false ? (
                        <span className={styles.unavailableText}>Unavailable</span>
                      ) : deliveryCharge === 0 ? (
                        <span className={styles.freeDeliveryBadge}>Free</span>
                      ) : (
                        `₹${deliveryCharge.toFixed(2)}`
                      )}
                    </span>
                  </div>
                </>
              ) : (
                <div className={styles.breakdownRow}>
                  <span>Delivery Charge</span>
                  <span className={styles.breakdownValue}>
                    {deliveryStatus.loading ? (
                      <span className={styles.calculatingText}>Calculating...</span>
                    ) : !pinCode || pinCode.length !== 6 ? (
                      <span style={{ color: "#64748b", fontSize: "0.85rem" }}>Enter PIN code</span>
                    ) : deliveryStatus.serviceable === false ? (
                      <span className={styles.unavailableText}>Unavailable</span>
                    ) : deliveryCharge === 0 ? (
                      <span className={styles.freeDeliveryBadge}>Free</span>
                    ) : (
                      `₹${deliveryCharge.toFixed(2)}`
                    )}
                  </span>
                </div>
              )}
              <div className={styles.breakdownRow}>
                <span>Subtotal</span>
                <span className={styles.breakdownValue}>
                  ₹{subtotal.toFixed(2)}
                </span>
              </div>
              {couponApplied && discountAmount > 0 && (
                <div className={styles.breakdownRow} style={{ color: "#059669" }}>
                  <span>Coupon Discount ({appliedCouponCode})</span>
                  <span className={styles.breakdownValue} style={{ color: "#059669" }}>
                    -₹{discountAmount.toFixed(2)}
                  </span>
                </div>
              )}
              </div>
            <div className={styles.summaryDivider} />

            {/* Total Row */}
            <div className={styles.totalRow}>
              <span className={styles.totalLabel}>Total</span>
              <div className={styles.totalPriceBlock}>
                <span className={styles.finalPriceBold}>
                  ₹{finalTotal.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Master Place Order Button */}
            <button
              type="submit"
              disabled={
                isSubmitting ||
                deliveryStatus.serviceable !== true ||
                deliveryStatus.delivery_charge === null ||
                (deliveryStatus.distance_km !== null && deliveryStatus.distance_km > 50) ||
                deliveryStatus.loading ||
                !pinCode ||
                pinCode.length !== 6
              }
              className={styles.placeOrderBtn}
              title={
                !pinCode || pinCode.length !== 6
                  ? "Please enter a valid 6-digit delivery PIN code."
                  : deliveryStatus.serviceable !== true || (deliveryStatus.distance_km !== null && deliveryStatus.distance_km > 50)
                  ? "Sorry! Delivery is currently available only within 50 km of Calicut."
                  : undefined
              }
            >
              {isSubmitting ? (
                <>
                  <div className={styles.spinner} />
                  <span>Processing Payment...</span>
                </>
              ) : deliveryStatus.serviceable === false || (deliveryStatus.distance_km !== null && deliveryStatus.distance_km > 50) ? (
                <span>Location Not Serviceable (Max 50 km)</span>
              ) : !pinCode || pinCode.length !== 6 ? (
                <span>Enter Delivery PIN Code</span>
              ) : !isAuthenticated ? (
                <>
                  <Lock size={16} />
                  <span>Sign In & Place Order</span>
                </>
              ) : (
                <>
                  <Lock size={16} />
                  <span>Place Order</span>
                </>
              )}
            </button>
            {!isAuthenticated && (
              <div className={styles.authNoticeFooterNote}>
                <Lock size={13} color="#94a3b8" />
                <span>Login details requested at checkout</span>
              </div>
            )}
          </aside>
        </form>
      </main>

      <Footer />
    </div>
  );
}
