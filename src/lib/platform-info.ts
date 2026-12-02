export const platformInfo = {
  companyName: "ZB consulting, obrt za poslovno savjetovanje",
  owner: "Zdravko Biškup",
  email: "zdravko@zbconsulting.hr",
  providerPriceEur: 300,
  vatIncluded: true,
  clientPriceEur: 0,
  copyright: "© 2026 ZB CONSULTING, vl. Zdravko Biškup. Sva prava pridržana.",
} as const;

export function platformPriceLabel(type: "business" | "client") {
  if (type === "client") return platformInfo.clientPriceEur === 0 ? "Besplatno" : `${platformInfo.clientPriceEur} €`;
  return `${platformInfo.providerPriceEur} €${platformInfo.vatIncluded ? " s PDV-om" : ""}`;
}