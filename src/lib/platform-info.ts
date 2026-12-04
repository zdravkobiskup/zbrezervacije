export const platformInfo = {
  companyName: "ZB consulting, obrt za poslovno savjetovanje",
  owner: "Zdravko Biškup",
  email: "zdravko@zbconsulting.hr",
  providerPriceEur: 300,
  providerBasePriceEur: 300,
  providerBasePriceReference: "application_activation",
  providerBillingPeriod: "year",
  vatIncluded: true,
  clientPriceEur: 0,
  copyright: "© 2026 ZB CONSULTING, vl. Zdravko Biškup. Sva prava pridržana.",
} as const;

export function platformPriceLabel(type: "business" | "client", priceType: "current" | "base" = "current") {
  if (type === "client") return platformInfo.clientPriceEur === 0 ? "Besplatno" : `${platformInfo.clientPriceEur} €`;
  const period = platformInfo.providerBillingPeriod === "year" ? " godišnje" : "";
  const price = priceType === "base" ? platformInfo.providerBasePriceEur : platformInfo.providerPriceEur;
  return `${price} €${period}${platformInfo.vatIncluded ? " s PDV-om" : ""}`;
}