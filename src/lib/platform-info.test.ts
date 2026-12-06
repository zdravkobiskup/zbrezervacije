/// <reference types="bun" />
import { expect, test } from "bun:test";
import { platformInfo, platformBasePriceDateLabel, platformPriceLabel, platformPriceList } from "./platform-info";

test("provider platform price is 300 euros including VAT", () => {
  expect(platformInfo.providerPriceEur).toBe(300);
  expect(platformInfo.vatIncluded).toBe(true);
  expect(platformPriceLabel("business")).toBe("300 € godišnje s PDV-om");
});

test("provider price is billed annually", () => {
  expect(platformInfo.providerBillingPeriod).toBe("year");
});

test("provider base price is 300 euros including VAT", () => {
  expect(platformInfo.providerBasePriceEur).toBe(300);
  expect(platformInfo.vatIncluded).toBe(true);
});

test("provider base price uses application activation as its reference", () => {
  expect(platformInfo.providerBasePriceReference).toBe("application_activation");
});

test("provider base price is dated 01.12.2026", () => {
  expect(platformInfo.providerBasePriceDate).toBe("2026-12-01");
  expect(platformBasePriceDateLabel()).toBe("01.12.2026.");
  expect(platformPriceList().items[0].base_price_date).toBe("2026-12-01");
});

test("company OIB is published with the business details", () => {
  expect(platformInfo.oib).toBe("80530679019");
  expect(platformPriceList().company.oib).toBe("80530679019");
});

test("client platform use is free", () => {
  expect(platformInfo.clientPriceEur).toBe(0);
  expect(platformPriceLabel("client")).toBe("Besplatno");
});
