export interface PaytmConfig {
  mid: string;
  merchantKey: string;
  website: string;
  environment: "TEST" | "PROD";
  host: string;
  isConfigured: boolean;
}

export function getPaytmConfig(): PaytmConfig {
  const mid = process.env.PAYTM_MID || "";
  const merchantKey = process.env.PAYTM_MERCHANT_KEY || "";
  const website = process.env.PAYTM_WEBSITE || "WEBSTAGING";
  const environment =
    process.env.PAYTM_ENVIRONMENT === "PROD" ? "PROD" : "TEST";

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
    isConfigured,
  };
}
