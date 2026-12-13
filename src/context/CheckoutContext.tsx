"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";

import type { CustomOptionMeta } from "@/lib/customOptions";
import { resolveOrderItemRole, type OrderItemRole } from "@/lib/orderItemRole";

export interface CheckoutItem {
  id: string;
  slug: string;
  name: string;
  category: string;
  subcategory?: string;
  price: number;
  subtotal?: number;
  originalPrice?: number;
  image: string;
  quantity: number;
  itemRole?: OrderItemRole;
  subtitle?: string;
  customNote?: string;
  customization?: any;
  deliveryPin?: string;
  deliveryArea?: string;
  minQuantity?: number;
  customMeta?: CustomOptionMeta;
}

export interface CompletedOrder {
  orderId: string;
  productId: string;
  productSlug?: string;
  productName: string;
  productImage: string;
  productCategory: string;
  quantity: number;
  price: number;
  unitPrice: number;
  mobileNumber: string;
  paymentMethod: string;
  paymentStatus: "success" | "pending" | "failed" | "refunded";
  orderStatus: string;
  createdAt: string;
  estimatedDelivery: string;
  items?: CheckoutItem[];
}

const INITIAL_DEMO_ORDERS: CompletedOrder[] = [];

interface CheckoutContextType {
  checkoutItem: CheckoutItem | null;
  checkoutItems: CheckoutItem[];
  totalAmount: number;
  mobileNumber: string;
  completedOrder: CompletedOrder | null;
  orders: CompletedOrder[];
  startBuyNow: (item: CheckoutItem, additionalItems?: CheckoutItem[]) => void;
  startCartCheckout: (items: CheckoutItem[]) => void;
  setMobile: (mobile: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  completeOrder: (paymentMethod: string, customOrderId?: string, estimatedDelivery?: string) => CompletedOrder | null;
  viewOrder: (order: CompletedOrder) => void;
  resetCheckout: () => void;
}

const CheckoutContext = createContext<CheckoutContextType | undefined>(undefined);

export function CheckoutProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [checkoutItems, setCheckoutItems] = useState<CheckoutItem[]>([]);
  const [mobileNumber, setMobileNumber] = useState<string>("");
  const [completedOrder, setCompletedOrder] = useState<CompletedOrder | null>(null);
  const [orders, setOrders] = useState<CompletedOrder[]>(INITIAL_DEMO_ORDERS);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load state from localStorage on initial render
  useEffect(() => {
    try {
      const storedItems = localStorage.getItem("occassions_checkout_items");
      if (storedItems) {
        setCheckoutItems(JSON.parse(storedItems));
      } else {
        const storedSingle = localStorage.getItem("occassions_checkout_item");
        if (storedSingle) {
          setCheckoutItems([JSON.parse(storedSingle)]);
        }
      }

      const storedMobile = localStorage.getItem("occassions_checkout_mobile");
      if (storedMobile) {
        setMobileNumber(storedMobile);
      }

      const storedOrder = localStorage.getItem("occassions_latest_order");
      if (storedOrder) {
        setCompletedOrder(JSON.parse(storedOrder));
      }

      const storedOrders = localStorage.getItem("occassions_order_history");
      if (storedOrders) {
        const parsed = JSON.parse(storedOrders);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setOrders(parsed);
        }
      } else if (storedOrder) {
        const parsed = JSON.parse(storedOrder);
        setOrders([parsed, ...INITIAL_DEMO_ORDERS]);
      }
    } catch (e) {
      console.error("Failed to load checkout state:", e);
    }
    setIsLoaded(true);

    const handleAuthLogout = () => {
      setOrders([]);
      setCompletedOrder(null);
    };

    if (typeof window !== "undefined") {
      window.addEventListener("occasions-auth-logout", handleAuthLogout);
      return () => {
        window.removeEventListener("occasions-auth-logout", handleAuthLogout);
      };
    }
  }, []);

  // Save checkout items to localStorage
  useEffect(() => {
    if (!isLoaded) return;
    try {
      if (checkoutItems.length > 0) {
        localStorage.setItem("occassions_checkout_items", JSON.stringify(checkoutItems));
        localStorage.setItem("occassions_checkout_item", JSON.stringify(checkoutItems[0]));
      } else {
        localStorage.removeItem("occassions_checkout_items");
        localStorage.removeItem("occassions_checkout_item");
      }
    } catch (e) {
      console.error("Failed to persist checkout items:", e);
    }
  }, [checkoutItems, isLoaded]);

  // Save mobile to localStorage
  useEffect(() => {
    if (!isLoaded) return;
    try {
      if (mobileNumber) {
        localStorage.setItem("occassions_checkout_mobile", mobileNumber);
      }
    } catch (e) {
      console.error("Failed to persist mobile:", e);
    }
  }, [mobileNumber, isLoaded]);

  // Save latest order to localStorage
  useEffect(() => {
    if (!isLoaded) return;
    try {
      if (completedOrder) {
        localStorage.setItem("occassions_latest_order", JSON.stringify(completedOrder));
      }
    } catch (e) {
      console.error("Failed to persist order:", e);
    }
  }, [completedOrder, isLoaded]);

  // Save orders history to localStorage
  useEffect(() => {
    if (!isLoaded) return;
    try {
      if (orders.length > 0) {
        localStorage.setItem("occassions_order_history", JSON.stringify(orders));
      }
    } catch (e) {
      console.error("Failed to persist order history:", e);
    }
  }, [orders, isLoaded]);

  const startBuyNow = (
    item: CheckoutItem,
    additionalItems: CheckoutItem[] = []
  ) => {
    const allItems = [
      { ...item, itemRole: "main" as const },
      ...additionalItems.map((additionalItem) => ({
        ...additionalItem,
        itemRole: "addon" as const,
      })),
    ];
    setCheckoutItems(allItems);
    try {
      localStorage.setItem("occassions_checkout_items", JSON.stringify(allItems));
      localStorage.setItem("occassions_checkout_item", JSON.stringify(item));
      if (item.deliveryPin) {
        localStorage.setItem("occassions_delivery_pincode", item.deliveryPin);
        if (item.deliveryArea) {
          localStorage.setItem("occassions_delivery_area", item.deliveryArea);
        }
      }
    } catch (e) {
      console.error(e);
    }
    router.push("/payment");
  };

  const startCartCheckout = (items: CheckoutItem[]) => {
    if (items.length === 0) return;
    const classifiedItems = items.map((item) => ({
      ...item,
      itemRole: resolveOrderItemRole(item),
    }));
    setCheckoutItems(classifiedItems);
    try {
      localStorage.setItem("occassions_checkout_items", JSON.stringify(classifiedItems));
      localStorage.setItem("occassions_checkout_item", JSON.stringify(classifiedItems[0]));
      const activePin = classifiedItems.find((i) => i.deliveryPin)?.deliveryPin;
      if (activePin) {
        localStorage.setItem("occassions_delivery_pincode", activePin);
      }
    } catch (e) {
      console.error(e);
    }
    router.push("/payment");
  };

  const setMobile = (mobile: string) => {
    setMobileNumber(mobile);
    try {
      localStorage.setItem("occassions_checkout_mobile", mobile);
    } catch (e) {
      console.error(e);
    }
  };

  const updateQuantity = (id: string, qty: number) => {
    if (qty < 1) return;
    setCheckoutItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const minQty = Math.max(1, item.minQuantity || item.customMeta?.minQuantity || 1);
        const maxQty = item.customMeta?.maxQuantity || 9999;
        return { ...item, quantity: Math.min(maxQty, Math.max(minQty, qty)) };
      })
    );
  };

  const totalAmount = checkoutItems.reduce(
    (sum, item) => sum + item.price * (item.quantity || 1),
    0
  );

  const completeOrder = (
    paymentMethod: string,
    customOrderId?: string,
    estimatedDelivery?: string
  ): CompletedOrder | null => {
    if (checkoutItems.length === 0) return null;

    const primaryItem = checkoutItems[0];
    const randomSuffix = Math.floor(100000 + Math.random() * 900000);
    const orderId = customOrderId || `${randomSuffix}`;

    const resolvedProductImage = primaryItem.image
      ? primaryItem.image
          .replace(/\/side-view\/[0-9]+-/, "/")
          .replace(/\/side-view\/[0-9]+\//, "/")
          .replace(/\/side-view\//, "/")
      : primaryItem.image;

    const newOrder: CompletedOrder = {
      orderId,
      productId: primaryItem.id,
      productSlug: primaryItem.slug,
      productName:
        checkoutItems.length > 1
          ? `${primaryItem.name} + ${checkoutItems.length - 1} more items`
          : primaryItem.name,
      productImage: resolvedProductImage,
      productCategory: primaryItem.category,
      quantity: checkoutItems.reduce((acc, i) => acc + (i.quantity || 1), 0),
      price: totalAmount,
      unitPrice: primaryItem.price,
      mobileNumber: mobileNumber.startsWith("+91")
        ? mobileNumber
        : `+91 ${mobileNumber}`,
      paymentMethod,
      paymentStatus: "success",
      orderStatus: "confirmed",
      createdAt: new Date().toISOString(),
      estimatedDelivery:
        estimatedDelivery || "Today in 2–4 hours (Same-Day Express Delivery)",
      items: checkoutItems,
    };

    setCompletedOrder(newOrder);
    setOrders((prev) => {
      const next = [newOrder, ...prev.filter((o) => o.orderId !== newOrder.orderId)];
      try {
        localStorage.setItem("occassions_order_history", JSON.stringify(next));
      } catch (e) {
        console.error(e);
      }
      return next;
    });

    try {
      localStorage.setItem("occassions_latest_order", JSON.stringify(newOrder));
      localStorage.removeItem("occassions_checkout_items");
      localStorage.removeItem("occassions_checkout_item");
      localStorage.removeItem("occassions_cart");
    } catch (e) {
      console.error(e);
    }

    return newOrder;
  };

  const viewOrder = (order: CompletedOrder) => {
    setCompletedOrder(order);
    try {
      localStorage.setItem("occassions_latest_order", JSON.stringify(order));
    } catch (e) {
      console.error(e);
    }
    router.push(`/thank-you?orderId=${encodeURIComponent(order.orderId)}&source=orders`);
  };

  const resetCheckout = () => {
    setCheckoutItems([]);
    setMobileNumber("");
    try {
      localStorage.removeItem("occassions_checkout_items");
      localStorage.removeItem("occassions_checkout_item");
      localStorage.removeItem("occassions_checkout_mobile");
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <CheckoutContext.Provider
      value={{
        checkoutItem: checkoutItems[0] || null,
        checkoutItems,
        totalAmount,
        mobileNumber,
        completedOrder,
        orders,
        startBuyNow,
        startCartCheckout,
        setMobile,
        updateQuantity,
        completeOrder,
        viewOrder,
        resetCheckout,
      }}
    >
      {children}
    </CheckoutContext.Provider>
  );
}

export function useCheckout() {
  const context = useContext(CheckoutContext);
  if (!context) {
    throw new Error("useCheckout must be used within a CheckoutProvider");
  }
  return context;
}
