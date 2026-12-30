import { getPaytmGatewaySettingsServer } from "@/lib/serverStore";
import { PaytmGatewaySettings } from "@/types";

export interface PaytmConfig {
  mid: string;
  merchantKey: string;
  website: string;
  environment: "TEST" | "PROD";
  host: string;
  webhookSecret: string;
  isConfigured: boolean;
}

function resolvePaytmConfig(stored?: Partial<PaytmGatewaySettings> | null): PaytmConfig {
  const mid = stored?.mid?.trim() || process.env.PAYTM_MID || "";
  const merchantKey =
    stored?.merchantKey?.trim() || process.env.PAYTM_MERCHANT_KEY || "";
  const envRaw =
    stored?.mid?.trim() || stored?.merchantKey?.trim()
      ? stored?.environment
      : stored?.environment || process.env.PAYTM_ENVIRONMENT;
  const environment = envRaw === "PROD" ? "PROD" : "TEST";
  const website =
    stored?.website?.trim() ||
    process.env.PAYTM_WEBSITE ||
    (environment === "PROD" ? "DEFAULT" : "WEBSTAGING");
  const webhookSecret =
    stored?.webhookSecret?.trim() || process.env.PAYTM_WEBHOOK_SECRET?.trim() || "";

  const isConfigured = Boolean(
    mid &&
      merchantKey &&
      !mid.includes("YOUR_TEST_MID") &&
      !merchantKey.includes("YOUR_TEST_MERCHANT_KEY")
  );

  const host =
    environment === "PROD"
      ? "https://securegw.paytm.in"
      : "https://securegw-stage.paytm.in";

  return {
    mid: mid || "SANDBOX_MID",
    merchantKey,
    website,
    environment,
    host,
    webhookSecret,
    isConfigured,
  };
}

export function getPaytmConfig(): PaytmConfig {
  return resolvePaytmConfig(null);
}

export async function getPaytmConfigAsync(): Promise<PaytmConfig> {
  const { settings } = await getPaytmGatewaySettingsServer();
  return resolvePaytmConfig(settings);
}
