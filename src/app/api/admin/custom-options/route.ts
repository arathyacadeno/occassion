import { NextRequest, NextResponse } from "next/server";
import { requireAdminAuth } from "@/lib/auth/jwt";
import { CategoryKey } from "@/lib/customOptions";
import {
  getAllCustomOptions,
  saveCategoryCustomOptions,
} from "@/lib/customOptionsServer";

export const dynamic = "force-dynamic";

const VALID_KEYS: CategoryKey[] = [
  "flower-bouquet",
  "flower-basket",
  "table-decor",
  "cakes",
];

export async function GET(request: NextRequest) {
  try {
    const authResult = await requireAdminAuth(request);
    if (!authResult.ok || !authResult.user) {
      return NextResponse.json(
        { success: false, error: authResult.error || "Forbidden: Admin access required" },
        { status: authResult.status }
      );
    }

    const options = await getAllCustomOptions(true);
    return NextResponse.json({
      success: true,
      options,
    });
  } catch (error: any) {
    console.error("GET /api/admin/custom-options error:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Failed to fetch custom options" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const authResult = await requireAdminAuth(request);
    if (!authResult.ok || !authResult.user) {
      return NextResponse.json(
        { success: false, error: authResult.error || "Forbidden: Admin access required" },
        { status: authResult.status }
      );
    }

    const body = await request.json();
    const { categoryKey, config } = body || {};

    if (!categoryKey || !VALID_KEYS.includes(categoryKey)) {
      return NextResponse.json(
        {
          success: false,
          error: `Invalid categoryKey. Must be one of: ${VALID_KEYS.join(", ")}`,
        },
        { status: 400 }
      );
    }

    if (!config || typeof config !== "object") {
      return NextResponse.json(
        { success: false, error: "Valid configuration payload is required" },
        { status: 400 }
      );
    }

    const saved = await saveCategoryCustomOptions(categoryKey, config);

    return NextResponse.json({
      success: true,
      categoryKey,
      config: saved,
      message: "Custom options updated successfully",
    });
  } catch (error: any) {
    console.error("PUT /api/admin/custom-options error:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Failed to save custom options" },
      { status: 400 }
    );
  }
}

export { PUT as POST };
