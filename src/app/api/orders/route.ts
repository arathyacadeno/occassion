import { NextResponse } from "next/server";
import { sql } from "@/lib/db/neon";
import { getAuthenticatedUser } from "@/lib/auth/jwt";
import { checkDeliveryAsync } from "@/lib/delivery/service";
import {
  isSpecificOrCustomSlot,
  CUSTOM_DELIVERY_FEE,
  validateDeliveryScheduleOrder,
} from "@/lib/delivery/schedule";
import { ADDON_PRODUCTS } from "@/data/addons";
import { sendWhatsAppToOwner } from "@/lib/whatsapp/service";
import { dispatchOrderEmailsFromDb } from "@/lib/email";
import { upsertUserSavedAddress } from "@/lib/db/addresses";
import { getAllCustomOptions } from "@/lib/customOptionsServer";
import {
  CustomOptionMeta,
  MIN_CUSTOMIZE_FLOWERS,
  calculateTableDecorHeightPrice,
  formatHeightFeet,
  normalizeHeightValue,
  resolveEffectiveCakeWeights,
  resolveEffectiveFlowerOptions,
  resolveEffectiveTableDecorConfig,
  resolveTableDecorHeightConfig,
} from "@/lib/customOptions";
import { resolveOrderItemRole, type OrderItemRole } from "@/lib/orderItemRole";

let orderItemCustomizationColumnReady = false;

async function ensureOrderItemCustomizationColumn() {
  if (orderItemCustomizationColumnReady) return;
  await sql`ALTER TABLE order_items ADD COLUMN IF NOT EXISTS customization_data TEXT`;
  orderItemCustomizationColumnReady = true;
}

export async function GET(request: Request) {
  try {
    const auth = getAuthenticatedUser(request);
    const { searchParams } = new URL(request.url);
    const rawOrderId = searchParams.get("id");
    const completedOnly = searchParams.get("completedOnly") === "true";
    const customerOnly = searchParams.get("customerOnly") === "true";

    // If query by orderId directly (for tracking / thank-you)
    if (rawOrderId) {
      const cleanOrderId = rawOrderId.trim().replace(/^#+/, "");
      const hashOrderId = `#${cleanOrderId}`;

      const neonOrders = completedOnly
        ? await sql`
            SELECT * FROM orders
            WHERE (id = ${cleanOrderId} OR id = ${hashOrderId} OR id = ${rawOrderId})
              AND LOWER(TRIM(COALESCE(order_status, ''))) = 'completed'
            LIMIT 1
          `
        : await sql`
            SELECT * FROM orders
            WHERE id = ${cleanOrderId} OR id = ${hashOrderId} OR id = ${rawOrderId}
            LIMIT 1
          `;

      if (!neonOrders || neonOrders.length === 0) {
        return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });
      }

      const foundOrder = neonOrders[0];
      const orderItems = await sql`
        SELECT
          oi.*,
          p.images AS catalog_images,
          COALESCE(c.name, p.category_id, 'Catalog Product') AS category,
          ft.name AS subcategory
        FROM order_items oi
        LEFT JOIN products p ON oi.product_id = p.id OR oi.product_id = p.slug
        LEFT JOIN categories c ON p.category_id = c.id
        LEFT JOIN flower_types ft ON p.flower_type_id = ft.id OR p.flower_type_id = ft.slug
        WHERE oi.order_id = ${foundOrder.id}
      `;

      // Security / Ownership validation
      if (foundOrder.user_id) {
        if (!auth) {
          return NextResponse.json(
            { success: false, error: "Please sign in to track this order", requiresAuth: true },
            { status: 401 }
          );
        }
        if (auth.role !== "admin" && String(auth.userId) !== String(foundOrder.user_id)) {
          return NextResponse.json(
            { success: false, error: "Access denied. This order does not belong to your account." },
            { status: 403 }
          );
        }
      }

      const deliveryAddress =
        typeof foundOrder.delivery_address === "string"
          ? JSON.parse(foundOrder.delivery_address || "{}")
          : foundOrder.delivery_address;
      const paymentMethod =
        typeof foundOrder.payment_method === "string"
          ? JSON.parse(foundOrder.payment_method || "{}")
          : foundOrder.payment_method;
      const trackingTimeline =
        typeof foundOrder.tracking_timeline === "string"
          ? JSON.parse(foundOrder.tracking_timeline || "[]")
          : foundOrder.tracking_timeline;

      return NextResponse.json({
        success: true,
        order: {
          ...foundOrder,
          deliveryAddress,
          paymentMethod,
          trackingTimeline,
          items: orderItems,
        },
      });
    }

    // List orders: strictly require authentication
    if (!auth) {
      return NextResponse.json(
        { success: false, error: "Authentication required to view order history", requiresAuth: true },
        { status: 401 }
      );
    }

    let neonOrders: any[];
    if (customerOnly) {
      neonOrders = await sql`
        SELECT * FROM orders
        WHERE user_id = ${auth.userId}
        ORDER BY created_at DESC
      `;
    } else if (completedOnly && auth.role === "admin") {
      neonOrders = await sql`
        SELECT * FROM orders
        WHERE LOWER(TRIM(COALESCE(order_status, ''))) = 'completed'
        ORDER BY created_at DESC
      `;
    } else if (completedOnly) {
      neonOrders = await sql`
        SELECT * FROM orders
        WHERE user_id = ${auth.userId}
          AND LOWER(TRIM(COALESCE(order_status, ''))) = 'completed'
        ORDER BY created_at DESC
      `;
    } else if (auth.role === "admin") {
      neonOrders = await sql`SELECT * FROM orders ORDER BY created_at DESC`;
    } else {
      neonOrders = await sql`SELECT * FROM orders WHERE user_id = ${auth.userId} ORDER BY created_at DESC`;
    }

    const ordersWithItems = [];
    for (const o of neonOrders || []) {
      const items = await sql`
        SELECT
          oi.*,
          COALESCE(c.name, p.category_id, 'Catalog Product') AS category,
          ft.name AS subcategory
        FROM order_items oi
        LEFT JOIN products p ON oi.product_id = p.id OR oi.product_id = p.slug
        LEFT JOIN categories c ON p.category_id = c.id
        LEFT JOIN flower_types ft ON p.flower_type_id = ft.id OR p.flower_type_id = ft.slug
        WHERE oi.order_id = ${o.id}
      `;
      ordersWithItems.push({
        ...o,
        deliveryAddress:
          typeof o.delivery_address === "string"
            ? JSON.parse(o.delivery_address || "{}")
            : o.delivery_address,
        paymentMethod:
          typeof o.payment_method === "string"
            ? JSON.parse(o.payment_method || "{}")
            : o.payment_method,
        trackingTimeline:
          typeof o.tracking_timeline === "string"
            ? JSON.parse(o.tracking_timeline || "[]")
            : o.tracking_timeline,
        items,
      });
    }

    return NextResponse.json(
      { success: true, orders: ordersWithItems, count: ordersWithItems.length },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
          Pragma: "no-cache",
          Expires: "0",
        },
      }
    );
  } catch (error: any) {
    console.error("Orders GET error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch orders" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = getAuthenticatedUser(request);
    const body = await request.json();
    const { items, delivery, paymentMethod, couponCode, notes, reuseOrderId } = body;
    const saveSelectedAddress = body.saveSelectedAddress !== false;
    const requestedSavedAddressId =
      typeof delivery?.savedAddressId === "string"
        ? delivery.savedAddressId.trim()
        : "";
    const selectedSavedAddressId =
      requestedSavedAddressId && requestedSavedAddressId !== "new"
        ? requestedSavedAddressId
        : null;

    if (selectedSavedAddressId) {
      if (!auth?.userId) {
        return NextResponse.json(
          { success: false, error: "Sign in to use a saved delivery address." },
          { status: 403 }
        );
      }
      const selectedAddress = await sql`
        SELECT id
        FROM addresses
        WHERE id = ${selectedSavedAddressId} AND user_id = ${auth.userId}
        LIMIT 1
      `;
      if (selectedAddress.length === 0) {
        return NextResponse.json(
          { success: false, error: "The selected saved address is no longer available. Please choose another address." },
          { status: 409 }
        );
      }
    }

    // 1. Validate items
    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ success: false, error: "No items provided in order" }, { status: 400 });
    }

    // 2. Validate delivery location & PIN code
    const pinCode = delivery?.pinCode;
    if (!pinCode) {
      return NextResponse.json({ success: false, error: "Delivery PIN code is required" }, { status: 400 });
    }

    const deliveryCheck = await checkDeliveryAsync({
      pinCode,
      address: {
        houseBuilding: delivery?.houseBuilding || delivery?.house,
        street: delivery?.street,
        landmark: delivery?.landmark || delivery?.area,
        city: delivery?.city,
        state: delivery?.state,
        pinCode,
      },
    });

    if (!deliveryCheck.serviceable || deliveryCheck.delivery_charge === null || deliveryCheck.distance_km === null || deliveryCheck.distance_km > 50) {
      return NextResponse.json(
        {
          success: false,
          error:
            deliveryCheck.message ||
            "Sorry! Delivery is currently available only within 50 km of Calicut.",
          deliveryCheck,
        },
        { status: 400 }
      );
    }

    // Validate delivery date & time slot (Sunday 9:00 AM IST cutoff & 8:00 AM – 9:00 AM slot only)
    const scheduleValidation = validateDeliveryScheduleOrder(
      delivery?.deliveryDate,
      delivery?.deliveryTime
    );
    if (!scheduleValidation.isValid) {
      return NextResponse.json(
        {
          success: false,
          error:
            scheduleValidation.error ||
            "Invalid delivery date or time slot selected.",
          code: scheduleValidation.isSundayWindowClosed
            ? "SUNDAY_WINDOW_CLOSED"
            : "INVALID_DELIVERY_SCHEDULE",
        },
        { status: 400 }
      );
    }

    // Backend verified delivery charge
    const baseDeliveryCharge = deliveryCheck.delivery_charge ?? 0;
    const isCustomDelivery = Boolean(
      delivery?.isCustomDelivery ||
      isSpecificOrCustomSlot(delivery?.deliveryTime)
    );
    const customDeliveryFee = isCustomDelivery ? CUSTOM_DELIVERY_FEE : 0;
    const verifiedDeliveryCharge = baseDeliveryCharge + customDeliveryFee;

    // 3. Validate each item against DB product, dynamic custom options & stock, calculate verified subtotal
    const allCustomOptions = await getAllCustomOptions(false).catch(() => null);
    let verifiedSubtotal = 0;
    const validatedOrderItems: {
      productId: string;
      productName: string;
      productPrice: number;
      quantity: number;
      productImage: string;
      subtotal: number;
      itemRole: OrderItemRole;
      customizationData: Record<string, unknown>;
    }[] = [];

    for (const it of items) {
      const meta: CustomOptionMeta | undefined = it.customMeta;
      const pId = meta?.productId || it.productId || it.id;
      const slugLookup = it.slug || pId;
      const itemRole = resolveOrderItemRole({
        itemRole: it.itemRole,
        productId: pId,
        slug: slugLookup,
        subtitle: it.subtitle,
      });
      const requestedQty = Math.max(1, Number(it.quantity) || 1);

      const dbProducts = await sql`SELECT * FROM products WHERE id = ${pId} OR slug = ${pId} OR slug = ${slugLookup} LIMIT 1`;
      let product: any = dbProducts[0];

      if (!product) {
        // 1. If ID starts with addon-, try matching with prefix stripped
        if (typeof pId === "string" && pId.startsWith("addon-")) {
          const stripped = pId.replace(/^addon-/, "");
          const strippedProducts = await sql`SELECT * FROM products WHERE id = ${stripped} OR slug = ${stripped} LIMIT 1`;
          product = strippedProducts[0];
        }

        // 2. Check if product is in ADDON_PRODUCTS catalog
        if (!product) {
          const addon = ADDON_PRODUCTS.find(
            (a) => a.id === pId || a.name.toLowerCase() === (it.name || "").toLowerCase()
          );
          if (addon) {
            const slugFromHref = addon.href ? addon.href.split("/").pop() : "";
            const matchProducts = await sql`SELECT * FROM products WHERE slug = ${slugFromHref} OR name = ${addon.name} OR id = ${slugFromHref} LIMIT 1`;
            if (matchProducts.length > 0) {
              product = matchProducts[0];
            } else {
              product = {
                id: addon.id,
                name: addon.name,
                price: addon.price,
                active: 1,
                stock: 999,
                images: JSON.stringify([addon.image]),
              };
            }
          }
        }

        // 3. Fallback for valid cart items with name & price
        if (!product && it.name && it.price !== undefined) {
          product = {
            id: pId,
            name: it.name,
            price: Number(it.price) || 0,
            active: 1,
            stock: 999,
            images: JSON.stringify([it.image || "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647384/occasions/products/flower-bouquet/flower-bouquet-white-casablanca-lilies.jpg"]),
          };
        }
      }

      if (!product) {
        return NextResponse.json({ success: false, error: `Product not found: ${pId}` }, { status: 404 });
      }
      if (!product.active) {
        return NextResponse.json({ success: false, error: `${product.name} is currently unavailable` }, { status: 400 });
      }
      if (Number(product.stock) < requestedQty) {
        return NextResponse.json(
          { success: false, error: `Insufficient stock for ${product.name}. Only ${product.stock} left in stock.` },
          { status: 400 }
        );
      }

      let images = [];
      try {
        images = JSON.parse(product.images);
      } catch {
        images = [product.images];
      }

      let parsedAttrs: Record<string, any> = {};
      try {
        parsedAttrs =
          typeof product.attributes === "string"
            ? JSON.parse(product.attributes || "{}")
            : product.attributes || {};
      } catch {
        parsedAttrs = {};
      }

      let itemPrice = Number(product.price);
      let displayProductName: string = product.name;

      // Authoritative backend validation for dynamic custom options
      if (meta && allCustomOptions) {
        const productForOpts = {
          price: Number(product.price),
          customOptions: parsedAttrs?.customOptions,
        };

        if (meta.optionType === "cake-weight") {
          const weights = resolveEffectiveCakeWeights(
            productForOpts,
            allCustomOptions.cakes,
            false
          );
          const matchedWeight = weights.find(
            (w) =>
              (meta.weightId && w.id === meta.weightId) ||
              (meta.weightLabel &&
                w.label.toLowerCase() === meta.weightLabel.toLowerCase())
          );
          if (!matchedWeight) {
            return NextResponse.json(
              {
                success: false,
                error: `Selected weight "${meta.weightLabel || meta.weightId}" is not available for ${product.name}.`,
              },
              { status: 400 }
            );
          }
          itemPrice = matchedWeight.price;
          displayProductName = `${product.name} (${matchedWeight.label})`;
        } else if (
          meta.optionType === "custom-flower" ||
          meta.optionType === "custom-basket"
        ) {
          if (parsedAttrs?.customOptions?.allowCustom === false) {
            return NextResponse.json(
              {
                success: false,
                error: `Customization is currently disabled for ${product.name}.`,
              },
              { status: 400 }
            );
          }
          const catKey =
            meta.optionType === "custom-basket" ||
            meta.categoryKey === "flower-basket"
              ? "flower-basket"
              : "flower-bouquet";
          const flowers = resolveEffectiveFlowerOptions(
            productForOpts,
            allCustomOptions[catKey],
            false
          );
          const matchedFlower = flowers.find(
            (f) =>
              (meta.flowerId &&
                (f.id === meta.flowerId || f.slug === meta.flowerId)) ||
              (meta.flowerName &&
                f.name.toLowerCase() === meta.flowerName.toLowerCase())
          );
          if (!matchedFlower) {
            return NextResponse.json(
              {
                success: false,
                error: `Selected flower "${meta.flowerName || meta.flowerId}" is unavailable or disabled.`,
              },
              { status: 400 }
            );
          }
          const flowerQty = Math.round(Number(meta.flowerQty) || 0);
          const minRequiredFlowers = Math.max(MIN_CUSTOMIZE_FLOWERS, matchedFlower.minQty);
          if (
            flowerQty < minRequiredFlowers ||
            flowerQty > matchedFlower.maxQty
          ) {
            return NextResponse.json(
              {
                success: false,
                error: `${matchedFlower.name} quantity must be between ${minRequiredFlowers} and ${matchedFlower.maxQty}.`,
              },
              { status: 400 }
            );
          }
          itemPrice = matchedFlower.pricePerFlower * flowerQty;
          displayProductName = `${product.name} (${flowerQty}× ${matchedFlower.name})`;
        } else if (meta.optionType === "custom-table-decor") {
          const tdCfg = resolveEffectiveTableDecorConfig(
            productForOpts,
            allCustomOptions["table-decor"]
          );
          if (!tdCfg.active) {
            return NextResponse.json(
              {
                success: false,
                error: `Custom Table Décor option is currently disabled for ${product.name}.`,
              },
              { status: 400 }
            );
          }
          if (requestedQty < tdCfg.minQty || requestedQty > tdCfg.maxQty) {
            return NextResponse.json(
              {
                success: false,
                error: `Custom Table Décor quantity for ${product.name} must be between ${tdCfg.minQty} and ${tdCfg.maxQty} units.`,
              },
              { status: 400 }
            );
          }
          itemPrice = tdCfg.customPricePerUnit;
          displayProductName = `${product.name} (Custom Table Décor)`;
        } else if (meta.optionType === "table-decor-height") {
          const tdHeightCfg = resolveTableDecorHeightConfig(productForOpts);
          if (!tdHeightCfg.enabled) {
            return NextResponse.json(
              {
                success: false,
                error: `Height-based pricing is not configured for ${product.name}.`,
              },
              { status: 400 }
            );
          }
          const reqHeight = normalizeHeightValue(meta.selectedHeight);
          if (
            !reqHeight ||
            reqHeight < tdHeightCfg.minHeight ||
            reqHeight > tdHeightCfg.maxHeight
          ) {
            return NextResponse.json(
              {
                success: false,
                error: `Selected height for ${product.name} must be between ${formatHeightFeet(tdHeightCfg.minHeight)} and ${formatHeightFeet(tdHeightCfg.maxHeight)}.`,
              },
              { status: 400 }
            );
          }
          itemPrice = calculateTableDecorHeightPrice(reqHeight, tdHeightCfg.pricePerFoot);
          displayProductName = `${product.name} (${formatHeightFeet(reqHeight)})`;
        }
      } else {
        // Fallback protection if a Table Decor height-priced item is submitted without customMeta
        const tdHeightCfg = resolveTableDecorHeightConfig({
          customOptions: parsedAttrs?.customOptions,
        });
        if (tdHeightCfg.enabled) {
          itemPrice = calculateTableDecorHeightPrice(
            tdHeightCfg.defaultHeight,
            tdHeightCfg.pricePerFoot
          );
          displayProductName = `${product.name} (${formatHeightFeet(tdHeightCfg.defaultHeight)})`;
        } else if (it.customization?.finalPrice !== undefined) {
          // Legacy /customize FlowerCustomizer payload fallback
          itemPrice = Math.max(0, Number(it.customization.finalPrice) || itemPrice);
        }
      }

      const itemSubtotal = itemPrice * requestedQty;
      verifiedSubtotal += itemSubtotal;
      const customNote =
        typeof it.customNote === "string"
          ? it.customNote
          : typeof it.customization?.customNote === "string"
            ? it.customization.customNote
            : "";
      const cakeMessageFromNote = customNote.replace(/^Message on Cake: ?/i, "");
      const isCake =
        String(meta?.categoryKey || product.category_id || "").toLowerCase().includes("cake") ||
        String(product.name || "").toLowerCase().includes("cake");
      const customizationData: Record<string, unknown> = {
        itemRole,
        ...(typeof it.subtitle === "string" ? { subtitle: it.subtitle } : {}),
        ...(customNote ? { customNote } : {}),
        ...(meta ? { customMeta: meta } : {}),
        ...(it.customization && typeof it.customization === "object"
          ? { customization: it.customization }
          : {}),
        ...(isCake
          ? {
              cakeMessage:
                typeof it.cakeMessage === "string"
                  ? it.cakeMessage
                  : cakeMessageFromNote || null,
              cakeColor:
                typeof it.cakeColor === "string"
                  ? it.cakeColor
                  : typeof it.customization?.cakeColor === "string"
                    ? it.customization.cakeColor
                    : null,
              additionalInstructions:
                typeof it.additionalInstructions === "string"
                  ? it.additionalInstructions
                  : typeof it.customization?.additionalInstructions === "string"
                    ? it.customization.additionalInstructions
                    : null,
            }
          : {}),
      };

      const cleanImage =
        images.find((img: string) => img && !img.includes("/side-view/")) ||
        (it.image && !it.image.includes("/side-view/") ? it.image : null) ||
        (it.image ? it.image.replace(/\/side-view\/[0-9]+-/, "/").replace(/\/side-view\/[0-9]+\//, "/").replace(/\/side-view\//, "/") : null) ||
        images[0] ||
        "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647384/occasions/products/flower-bouquet/flower-bouquet-white-casablanca-lilies.jpg";

      validatedOrderItems.push({
        productId: product.id,
        productName: displayProductName,
        productPrice: itemPrice,
        quantity: requestedQty,
        productImage: cleanImage,
        subtotal: itemSubtotal,
        itemRole,
        customizationData,
      });
    }

    // 4. Validate coupon if provided
    let verifiedDiscount = 0;
    let appliedCouponCode: string | null = null;
    let appliedCouponId: string | null = null;

    if (couponCode && typeof couponCode === "string" && couponCode.trim()) {
      const cleanCoupon = couponCode.trim().toUpperCase();
      const coupons = await sql`SELECT * FROM coupons WHERE UPPER(code) = ${cleanCoupon} LIMIT 1`;
      const coupon = coupons[0];

      if (coupon && coupon.active) {
        let campaignStillValid = true;
        if (coupon.campaign_id) {
          const campRows = await sql`SELECT id FROM festive_campaigns WHERE id = ${coupon.campaign_id} LIMIT 1`;
          campaignStillValid = campRows.length > 0;
        }
        const now = new Date();
        const started = !coupon.start_date || new Date(coupon.start_date) <= now;
        const notExpired = !coupon.expiry_date || new Date(coupon.expiry_date) >= now;
        const withinLimit = !coupon.usage_limit || coupon.times_used < coupon.usage_limit;
        const meetsMin = verifiedSubtotal >= coupon.min_order_value;

        if (campaignStillValid && started && notExpired && withinLimit && meetsMin) {
          if (coupon.discount_type === "percentage") {
            verifiedDiscount = Math.round((verifiedSubtotal * coupon.discount_value) / 100);
            if (coupon.max_discount && verifiedDiscount > coupon.max_discount) {
              verifiedDiscount = coupon.max_discount;
            }
          } else {
            verifiedDiscount = coupon.discount_value;
          }
          verifiedDiscount = Math.min(verifiedDiscount, verifiedSubtotal);
          appliedCouponCode = coupon.code;
          appliedCouponId = coupon.id;
        }
      }
    }

    // 5. Compute verified final total on backend
    const finalAmount = Math.max(0, verifiedSubtotal + verifiedDeliveryCharge - verifiedDiscount);

    // 6. Generate order ID and tracking timeline
    const orderRandom = Math.floor(100000 + Math.random() * 900000);
    const orderId = `${orderRandom}`;
    const now = new Date().toISOString();

    const customerName = (
      delivery?.senderName ||
      delivery?.fullName ||
      delivery?.receiverName ||
      auth?.name ||
      "Customer"
    ).trim();
    const customerEmail = (
      delivery?.senderEmail ||
      delivery?.email ||
      auth?.email ||
      "customer@occasions.com"
    ).trim();
    const customerPhone = (
      delivery?.senderMobile ||
      delivery?.mobile ||
      delivery?.phone ||
      delivery?.receiverMobile ||
      (auth as any)?.phone ||
      ""
    ).trim();

    const deliveryAddressSnapshot = {
      ...(delivery || {}),
      savedAddressId: selectedSavedAddressId,
      pinCode: deliveryCheck.pinCode || pinCode,
      distance_km: deliveryCheck.distance_km,
      delivery_charge: verifiedDeliveryCharge,
      area: deliveryCheck.area || delivery?.landmark || delivery?.city,
      district: deliveryCheck.district,
      state: deliveryCheck.state || delivery?.state || "Kerala",
      tier_label: deliveryCheck.tier_label,
    };

    const saveReceiverAddress = async () => {
      if (
        !auth?.userId ||
        !delivery ||
        !(delivery.houseBuilding || delivery.house) ||
        !delivery.pinCode ||
        (selectedSavedAddressId && !saveSelectedAddress)
      ) {
        return;
      }

      try {
        await upsertUserSavedAddress({
          userId: auth.userId,
          ...(selectedSavedAddressId ? { addressId: selectedSavedAddressId } : {}),
          fullName: (
            delivery.receiverName ||
            delivery.senderName ||
            customerName ||
            auth.name ||
            "Customer"
          ).trim(),
          phone: (
            delivery.receiverMobile ||
            delivery.senderMobile ||
            customerPhone ||
            "+91 8606464700"
          ).trim(),
          house: (delivery.houseBuilding || delivery.house || "").trim(),
          street: (delivery.street || "").trim(),
          area: (delivery.landmark || delivery.area || "").trim(),
          city: (delivery.city || "Kozhikode (Calicut)").trim(),
          state: (delivery.state || "Kerala").trim(),
          pinCode: (delivery.pinCode || delivery.pin_code || "").trim(),
          ...(!selectedSavedAddressId ? { type: "Home" } : {}),
        });
      } catch (addressError) {
        console.warn("Could not save the order delivery address to the customer profile:", addressError);
      }
    };

    // 6a. Duplicate Order Prevention (reuse pending/failed order or dedup within last 60 seconds)
    if (reuseOrderId) {
      const cleanReuseId = String(reuseOrderId).trim().replace(/^#+/, "");
      const reuseRows = await sql`
        SELECT * FROM orders
        WHERE id = ${cleanReuseId} OR id = ${"#" + cleanReuseId}
        LIMIT 1
      `;
      const reusable = reuseRows[0];
      if (reusable) {
        const ownsReusable = auth?.userId
          ? String(reusable.user_id) === String(auth.userId)
          : !reusable.user_id &&
            reusable.customer_email === customerEmail &&
            reusable.customer_phone === customerPhone;

        if (ownsReusable) {
          if (reusable.payment_status === "paid") {
            return NextResponse.json(
              {
                success: false,
                alreadyPaid: true,
                orderId: reusable.id,
                error: "This order has already been paid.",
              },
              { status: 409 }
            );
          }

          if (
            (reusable.payment_status === "pending" ||
              reusable.payment_status === "failed") &&
            Number(reusable.final_amount) === finalAmount
          ) {
            let prevPaymentMethod: Record<string, any> = {};
            try {
              prevPaymentMethod =
                typeof reusable.payment_method === "string"
                  ? JSON.parse(reusable.payment_method || "{}")
                  : reusable.payment_method || {};
            } catch {}

            const mergedPaymentMethod = {
              ...prevPaymentMethod,
              ...(paymentMethod || {}),
            };

            await sql`
              UPDATE orders
              SET customer_name = ${customerName},
                  customer_email = ${customerEmail},
                  customer_phone = ${customerPhone},
                  delivery_address = ${JSON.stringify(deliveryAddressSnapshot)},
                  payment_method = ${JSON.stringify(mergedPaymentMethod)},
                  payment_status = 'pending',
                  order_status = CASE
                    WHEN order_status IS NULL OR order_status = '' OR order_status IN ('pending', 'pending_payment') THEN 'pending_payment'
                    ELSE order_status
                  END,
                  updated_at = ${now}
              WHERE id = ${reusable.id}
                AND COALESCE(payment_status, '') != 'paid'
            `;

            await saveReceiverAddress();
            return NextResponse.json({
              success: true,
              orderId: reusable.id,
              reused: true,
              message: "Order ready for payment",
              status: reusable.order_status || "pending_payment",
              subtotal: verifiedSubtotal,
              deliveryCharge: verifiedDeliveryCharge,
              discount: verifiedDiscount,
              finalAmount,
              deliveryDistanceKm: deliveryCheck.distance_km,
              createdAt: reusable.created_at,
            });
          }
        }
      }
    }

    const sixtySecsAgo = new Date(Date.now() - 60000).toISOString();
    let existingRecentOrder: any = null;

    if (auth?.userId) {
      const orders = await sql`
        SELECT id, final_amount, created_at FROM orders 
        WHERE user_id = ${auth.userId}
          AND final_amount = ${finalAmount}
          AND COALESCE(payment_status, 'pending') IN ('pending', 'failed')
          AND created_at >= ${sixtySecsAgo}
        ORDER BY created_at DESC LIMIT 1
      `;
      existingRecentOrder = orders[0];
    } else {
      const orders = await sql`
        SELECT id, final_amount, created_at FROM orders 
        WHERE user_id IS NULL
          AND customer_phone = ${customerPhone}
          AND customer_email = ${customerEmail}
          AND final_amount = ${finalAmount}
          AND COALESCE(payment_status, 'pending') IN ('pending', 'failed')
          AND created_at >= ${sixtySecsAgo}
        ORDER BY created_at DESC LIMIT 1
      `;
      existingRecentOrder = orders[0];
    }

    if (existingRecentOrder) {
      console.log(`[Order Dedup] Returning existing order #${existingRecentOrder.id} to prevent duplicate submission`);
      await sql`
        UPDATE orders
        SET customer_name = ${customerName},
            customer_email = ${customerEmail},
            customer_phone = ${customerPhone},
            delivery_address = ${JSON.stringify(deliveryAddressSnapshot)},
            updated_at = ${now}
        WHERE id = ${existingRecentOrder.id}
          AND COALESCE(payment_status, 'pending') IN ('pending', 'failed')
      `;
      await saveReceiverAddress();
      return NextResponse.json({
        success: true,
        orderId: existingRecentOrder.id,
        reused: true,
        message: "Order placed successfully",
        status: "pending_payment",
        subtotal: verifiedSubtotal,
        deliveryCharge: verifiedDeliveryCharge,
        discount: verifiedDiscount,
        finalAmount,
        createdAt: existingRecentOrder.created_at,
      });
    }

    const isCOD = paymentMethod?.type === "COD" || paymentMethod?.type === "cod";
    const initialPaymentStatus = "pending";
    const initialOrderStatus = "pending_payment";

    const trackingTimeline = [
      {
        status: "pending_payment",
        title: "Awaiting Payment Verification",
        time: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
        date: "Today",
        completed: false,
        current: true,
        desc: "Order placed. Fulfillment remains locked until payment is verified.",
      },
      {
        status: "preparing",
        title: "Floral Crafting & Quality Check",
        time: "Upcoming",
        date: "Today",
        completed: false,
        desc: "Handcrafted with freshly harvested blooms from Calicut florists.",
      },
      {
        status: "out_for_delivery",
        title: "Out for Calicut Delivery",
        time: "Upcoming",
        date: "Today",
        completed: false,
        desc: "Assigned to refrigerated express delivery courier.",
      },
      {
        status: "delivered",
        title: "Delivered to Recipient",
        time: "Upcoming",
        date: "Today",
        completed: false,
        desc: "Handed over with personalized greeting card.",
      },
    ];

    // 7. Atomic Neon PostgreSQL Transaction: Order creation, items insertion & stock deduction
    const txQueries: any[] = [
      sql`
        INSERT INTO orders (
          id, user_id, customer_name, customer_email, customer_phone,
          subtotal, delivery_charge, discount, final_amount, coupon_code,
          delivery_address, payment_method, payment_status, order_status,
          tracking_timeline, notes, created_at, updated_at
        ) VALUES (
          ${orderId},
          ${auth?.userId || null},
          ${customerName},
          ${customerEmail},
          ${customerPhone},
          ${verifiedSubtotal},
          ${verifiedDeliveryCharge},
          ${verifiedDiscount},
          ${finalAmount},
          ${appliedCouponCode},
          ${JSON.stringify(deliveryAddressSnapshot)},
          ${JSON.stringify(paymentMethod || { type: "COD", label: "Cash on Delivery" })},
          ${initialPaymentStatus},
          ${initialOrderStatus},
          ${JSON.stringify(trackingTimeline)},
          ${notes || ""},
          ${now},
          ${now}
        )
      `,
    ];

    for (let i = 0; i < validatedOrderItems.length; i++) {
      const it = validatedOrderItems[i];
      const orderItemId = `oi-${orderId}-${i + 1}`;
      txQueries.push(sql`
        INSERT INTO order_items (
          id, order_id, product_id, product_name, product_price,
          quantity, product_image, subtotal, customization_data
        ) VALUES (
          ${orderItemId},
          ${orderId},
          ${it.productId},
          ${it.productName},
          ${it.productPrice},
          ${it.quantity},
          ${it.productImage || null},
          ${it.subtotal},
          ${JSON.stringify(it.customizationData)}
        )
      `);
      txQueries.push(sql`
        UPDATE products 
        SET stock = GREATEST(0, stock - ${it.quantity}) 
        WHERE id = ${it.productId}
      `);
    }

    await ensureOrderItemCustomizationColumn();

    if (appliedCouponId) {
      txQueries.push(sql`UPDATE coupons SET times_used = times_used + 1 WHERE id = ${appliedCouponId}`);
    }

    if (auth?.userId) {
      txQueries.push(sql`DELETE FROM cart_items WHERE user_id = ${auth.userId}`);
    }

    // Execute atomic transaction
    await sql.transaction(txQueries);

    // Save new addresses automatically; only update an existing saved address when opted in.
    await saveReceiverAddress();

    // 9. Send WhatsApp notification ONLY to configured admin number (ADMIN_WHATSAPP_NUMBER / WHATSAPP_OWNER_PHONE)
    // - For COD orders: trigger immediately after successful order creation.
    // - For online payments: defer admin alert until server-side payment verification in verifyOrderPayment.
    let whatsappResult: any = null;
    if (isCOD) {
      try {
        whatsappResult = await sendWhatsAppToOwner({
          orderId,
          customerName,
          customerPhone,
          customerEmail,
          receiverName: delivery?.receiverName || delivery?.fullName || customerName,
          receiverPhone: delivery?.receiverMobile || delivery?.phone || customerPhone,
          houseBuilding: delivery?.houseBuilding || delivery?.house || "",
          street: delivery?.street || "",
          landmark: delivery?.landmark || delivery?.area || "",
          city: delivery?.city || "Kozhikode (Calicut)",
          state: delivery?.state || "Kerala",
          pinCode: delivery?.pinCode || "",
          deliveryDate: delivery?.deliveryDate || "",
          deliveryTime: delivery?.deliveryTime || "",
          items: validatedOrderItems.map((it) => ({
            name: it.productName,
            quantity: it.quantity,
            price: it.productPrice,
            subtotal: it.subtotal,
          })),
          subtotal: verifiedSubtotal,
          deliveryCharge: verifiedDeliveryCharge,
          isCustomDelivery,
          discount: verifiedDiscount,
          finalAmount,
          paymentMethod: "Cash on Delivery (COD)",
          paymentStatus: "pending",
          notes: notes || "",
          createdAt: now,
        });
      } catch (wpErr) {
        console.warn("WhatsApp admin notification error on COD order create:", wpErr);
      }
    } else {
      console.log(
        `[WhatsApp Admin] Online payment order #${orderId} created with pending payment; admin WhatsApp alert deferred until payment verification.`
      );
    }

    // 10. Send automated order confirmation & admin alert emails via Resend
    // - For Cash on Delivery (COD): trigger immediately after successful order creation.
    // - For online payments: defer confirmation & admin alert until server-side payment verification.
    if (isCOD) {
      try {
        await dispatchOrderEmailsFromDb(orderId, { source: "COD Order Created" });
      } catch (emailErr: any) {
        console.warn("[Order Email] Non-blocking COD email dispatch error:", emailErr?.message || emailErr);
      }
    } else {
      console.log(
        `[Order Email] Online payment order #${orderId} saved with pending payment; emails deferred until payment verification.`
      );
    }

    return NextResponse.json({
      success: true,
      orderId,
      message: isCOD ? "Order placed successfully" : "Order created — awaiting payment",
      status: initialOrderStatus,
      paymentStatus: initialPaymentStatus,
      subtotal: verifiedSubtotal,
      deliveryCharge: verifiedDeliveryCharge,
      discount: verifiedDiscount,
      finalAmount,
      deliveryDistanceKm: deliveryCheck.distance_km,
      whatsappSent: whatsappResult?.success || false,
      whatsappUrl: whatsappResult?.whatsappUrl,
      createdAt: now,
    });
  } catch (error: any) {
    console.error("Order placement error:", error);
    return NextResponse.json({ success: false, error: error.message || "Failed to place order" }, { status: 500 });
  }
}
