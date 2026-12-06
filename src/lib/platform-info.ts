export const platformInfo = {
  companyName: "ZB consulting, obrt za poslovno savjetovanje",
  owner: "Zdravko Biškup",
  oib: "80530679019",
  email: "zdravko@zbconsulting.hr",
  providerPriceEur: 300,
  providerBasePriceEur: 300,
  providerBasePriceReference: "application_activation",
  providerBasePriceDate: "2026-12-01",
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

export function platformBasePriceDateLabel() {
  const [year, month, day] = platformInfo.providerBasePriceDate.split("-");
  return `${day}.${month}.${year}.`;
}

export function platformPriceList() {
  return {
    name: "ZB rezervacije",
    currency: "EUR",
    company: { name: platformInfo.companyName, owner: platformInfo.owner, oib: platformInfo.oib, email: platformInfo.email },
    items: [
      { id: "provider-annual", audience: "business", name: "Godišnje korištenje platforme za pružatelje usluga", billing_period: platformInfo.providerBillingPeriod, vat_included: platformInfo.vatIncluded, current_price: platformInfo.providerPriceEur, base_price: platformInfo.providerBasePriceEur, base_price_reference: platformInfo.providerBasePriceReference, base_price_date: platformInfo.providerBasePriceDate, sale_price: null, lowest_price_30d: null },
      { id: "client-free", audience: "client", name: "Korištenje platforme za korisnike", billing_period: null, vat_included: platformInfo.vatIncluded, current_price: platformInfo.clientPriceEur, base_price: null, base_price_reference: null, base_price_date: null, sale_price: null, lowest_price_30d: null },
    ],
  };
}
