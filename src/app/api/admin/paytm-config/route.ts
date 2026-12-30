import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { getPaytmConfigAsync } from "@/lib/paytm";
import {
  getPaytmGatewaySettingsServer,
  savePaytmGatewaySettingsServer,
} from "@/lib/serverStore";
import { PaytmGatewaySettings } from "@/types";

export async function GET() {
  try {
    const authenticated = await isAdminAuthenticated();
    if (!authenticated) {
      return NextResponse.json(
        { success: false, error: "Admin authentication required" },
        { status: 401 }
      );
    }

    const { settings, source } = await getPaytmGatewaySettingsServer();
    const resolved = await getPaytmConfigAsync();

    return NextResponse.json({
      success: true,
      source,
      settings,
      paytmConfigured: resolved.isConfigured,
      paytmEnvironment: resolved.environment,
    });
  } catch (error) {
    console.error("GET /api/admin/paytm-config error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load Paytm gateway settings" },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  try {
    const authenticated = await isAdminAuthenticated();
    if (!authenticated) {
      return NextResponse.json(
        { success: false, error: "Admin authentication required" },
        { status: 401 }
      );
    }

    const body = (await req.json()) as Partial<PaytmGatewaySettings>;
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, error: "Invalid Paytm settings payload" },
        { status: 400 }
      );
    }

    const saved = await savePaytmGatewaySettingsServer(body);
    const resolved = await getPaytmConfigAsync();

    return NextResponse.json({
      success: true,
      source: saved.source,
      warning: saved.warning,
      settings: saved.settings,
      paytmConfigured: resolved.isConfigured,
      paytmEnvironment: resolved.environment,
    });
  } catch (error) {
    console.error("PUT /api/admin/paytm-config error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to save Paytm gateway settings" },
      { status: 500 }
    );
  }
}
