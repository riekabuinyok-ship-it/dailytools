import { describe, expect, it } from "vitest";
import { adsenseClientId, adsenseTxtLine, normalizePublisherId } from "../adsense";

describe("AdSense publisher id", () => {
  it("accepts both the script and ads.txt forms", () => {
    expect(normalizePublisherId("ca-pub-1857777752707548")).toBe("1857777752707548");
    expect(normalizePublisherId("pub-1857777752707548")).toBe("1857777752707548");
    expect(normalizePublisherId("1857777752707548")).toBe("1857777752707548");
    expect(normalizePublisherId("  ca-pub-1857777752707548  ")).toBe("1857777752707548");
  });

  it("builds the client id the AdSense script requires", () => {
    expect(adsenseClientId("pub-1857777752707548")).toBe("ca-pub-1857777752707548");
    expect(adsenseClientId("ca-pub-1857777752707548")).toBe("ca-pub-1857777752707548");
  });

  it("builds the exact ads.txt record", () => {
    expect(adsenseTxtLine("ca-pub-1857777752707548")).toBe("google.com, pub-1857777752707548, DIRECT, f08c47fec0942fa0");
    expect(adsenseTxtLine("pub-1857777752707548")).toBe("google.com, pub-1857777752707548, DIRECT, f08c47fec0942fa0");
  });

  it("rejects missing or malformed values instead of emitting broken output", () => {
    for (const bad of [undefined, null, "", "   ", "ca-pub-", "pub-abc", "not-a-publisher", "12345"]) {
      expect(normalizePublisherId(bad as string), String(bad)).toBe("");
      expect(adsenseClientId(bad as string), String(bad)).toBe("");
      expect(adsenseTxtLine(bad as string), String(bad)).toBe("");
    }
  });
});
