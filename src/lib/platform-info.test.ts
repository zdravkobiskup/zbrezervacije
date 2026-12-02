/// <reference types="bun" />
import { expect, test } from "bun:test";
import { platformInfo, platformPriceLabel } from "./platform-info";

test("provider platform price is 300 euros including VAT", () => {
  expect(platformInfo.providerPriceEur).toBe(300);
  expect(platformInfo.vatIncluded).toBe(true);
  expect(platformPriceLabel("business")).toBe("300 € godišnje s PDV-om");
});

test("provider price is billed annually", () => {
  expect(platformInfo.providerBillingPeriod).toBe("year");
});

test("client platform use is free", () => {
  expect(platformInfo.clientPriceEur).toBe(0);
  expect(platformPriceLabel("client")).toBe("Besplatno");
});