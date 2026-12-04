/// <reference types="bun" />
import { beforeEach, expect, test } from "bun:test";
import { canTrack, needsAnswer, readChoice, saveChoices } from "./consent";

const storage = new Map<string, string>();
const signals: unknown[][] = [];
beforeEach(() => {
  storage.clear();
  signals.length = 0;
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
  } });
  Object.defineProperty(globalThis, "window", { configurable: true, value: Object.assign(new EventTarget(), {
    consentAskEverywhere: true,
    gtag: (...args: unknown[]) => signals.push(args),
  }) });
  Object.defineProperty(globalThis, "navigator", { configurable: true, value: { globalPrivacyControl: false } });
});

test("unanswered visitors cannot track analytics", async () => {
  expect(await needsAnswer(["analytics"])).toBe(true);
  expect(await canTrack("analytics")).toBe(false);
});

test("rejection denies analytics and sends the denied signal", async () => {
  saveChoices({ analytics: "denied" });
  expect(readChoice("analytics")).toBe("denied");
  expect(await canTrack("analytics")).toBe(false);
  expect(await needsAnswer(["analytics"])).toBe(false);
  expect(signals).toContainEqual(["consent", "update", { analytics_storage: "denied" }]);
});

test("acceptance grants only the answered purpose", async () => {
  saveChoices({ analytics: "granted" });
  expect(await canTrack("analytics")).toBe(true);
  expect(readChoice("advertising")).toBe(null);
  expect(await canTrack("advertising")).toBe(false);
});

test("browser privacy signal overrides stored acceptance", async () => {
  saveChoices({ analytics: "granted" });
  Object.defineProperty(globalThis, "navigator", { configurable: true, value: { globalPrivacyControl: true } });
  expect(readChoice("analytics")).toBe("denied");
  expect(await canTrack("analytics")).toBe(false);
  expect(await needsAnswer(["analytics"])).toBe(false);
});