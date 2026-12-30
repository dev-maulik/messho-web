import { NextResponse } from "next/server";
import { getAdminPassword, isAdminAuthenticated } from "@/lib/adminAuth";
import { isSupabaseConfigured } from "@/lib/supabase";
import { getPaytmConfigAsync } from "@/lib/paytm";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  const { isDefault } = getAdminPassword();
  const paytm = await getPaytmConfigAsync();

  return NextResponse.json({
    success: true,
    authenticated,
    usingDefaultPassword: isDefault,
    supabaseConfigured: isSupabaseConfigured(),
    paytmConfigured: paytm.isConfigured,
    paytmEnvironment: paytm.environment,
  });
}
