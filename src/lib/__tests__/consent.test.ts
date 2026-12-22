import { beforeEach, describe, expect, it } from "vitest";
import { getConsent, hasAdsConsent, hasAnalyticsConsent, setConsent } from "../analytics";

const store = new Map<string, string>();
const localStorageStub = {
  getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
  setItem: (k: string, v: string) => { store.set(k, v); },
  removeItem: (k: string) => { store.delete(k); },
};

beforeEach(() => {
  store.clear();
  (globalThis as any).window = { localStorage: localStorageStub, dispatchEvent: () => true, addEventListener: () => {}, removeEventListener: () => {} };
  (globalThis as any).localStorage = localStorageStub;
});

describe("consent covers analytics and advertising", () => {
  it("treats a consent saved before advertising existed as no advertising consent", () => {
    localStorage.setItem("dt-consent", JSON.stringify({ analytics: true, updatedAt: "2026-01-01T00:00:00.000Z" }));
    expect(hasAnalyticsConsent()).toBe(true);
    expect(hasAdsConsent()).toBe(false);
  });

  it("one decision grants or revokes both", () => {
    setConsent(true);
    expect(hasAnalyticsConsent()).toBe(true);
    expect(hasAdsConsent()).toBe(true);
    expect(getConsent()?.ads).toBe(true);

    setConsent(false);
    expect(hasAnalyticsConsent()).toBe(false);
    expect(hasAdsConsent()).toBe(false);
  });

  it("allows an explicit split decision", () => {
    setConsent(true, false);
    expect(hasAnalyticsConsent()).toBe(true);
    expect(hasAdsConsent()).toBe(false);
  });

  it("ignores malformed or incomplete stored consent", () => {
    localStorage.setItem("dt-consent", "not json");
    expect(getConsent()).toBeNull();
    expect(hasAdsConsent()).toBe(false);

    localStorage.setItem("dt-consent", JSON.stringify({ ads: true }));
    expect(getConsent()).toBeNull();
    expect(hasAdsConsent()).toBe(false);
  });

  it("grants nothing when no decision has been made", () => {
    expect(getConsent()).toBeNull();
    expect(hasAnalyticsConsent()).toBe(false);
    expect(hasAdsConsent()).toBe(false);
  });
});
