import { beforeEach, describe, expect, it } from "vitest";
import { randomBytes } from "crypto";
import { SecretCryptoError, decryptSecret, encryptSecret, getEncryptionKey, isEncryptionKeyConfigured, safeEqual } from "../crypto";
import { createState, getOAuthConfig, isValidRedirectUri, parseStateCookie, GSC_SCOPE } from "../gsc-oauth";

const KEY = randomBytes(32).toString("base64");
const OTHER_KEY = randomBytes(32).toString("base64");

describe("token encryption (AES-256-GCM)", () => {
  beforeEach(() => { process.env.GSC_TOKEN_ENCRYPTION_KEY = KEY; });

  it("round-trips a refresh token", () => {
    const token = "1//0gFakeRefreshTokenValue";
    const encrypted = encryptSecret(token);
    expect(encrypted).not.toContain(token);
    expect(encrypted.startsWith("v1.")).toBe(true);
    expect(decryptSecret(encrypted)).toBe(token);
  });

  it("produces a different ciphertext every time", () => {
    expect(encryptSecret("same-token")).not.toBe(encryptSecret("same-token"));
  });

  it("fails with a different key instead of returning plaintext", () => {
    const encrypted = encryptSecret("secret-token");
    process.env.GSC_TOKEN_ENCRYPTION_KEY = OTHER_KEY;
    expect(() => decryptSecret(encrypted)).toThrow(SecretCryptoError);
  });

  it("rejects tampered ciphertext", () => {
    const encrypted = encryptSecret("secret-token");
    const parts = encrypted.split(".");
    parts[3] = parts[3].slice(0, -2) + (parts[3].endsWith("AA") ? "BB" : "AA");
    expect(() => decryptSecret(parts.join("."))).toThrow(SecretCryptoError);
  });

  it("rejects malformed payloads", () => {
    expect(() => decryptSecret("not-a-payload")).toThrow(SecretCryptoError);
    expect(() => decryptSecret("v2.a.b.c")).toThrow(SecretCryptoError);
  });

  it("fails securely when the key is missing or the wrong length", () => {
    delete process.env.GSC_TOKEN_ENCRYPTION_KEY;
    expect(isEncryptionKeyConfigured()).toBe(false);
    expect(() => getEncryptionKey()).toThrow(SecretCryptoError);

    process.env.GSC_TOKEN_ENCRYPTION_KEY = randomBytes(16).toString("base64");
    expect(isEncryptionKeyConfigured()).toBe(false);
    expect(() => encryptSecret("x")).toThrow(SecretCryptoError);

    process.env.GSC_TOKEN_ENCRYPTION_KEY = "not-base64!!";
    expect(() => getEncryptionKey()).toThrow(SecretCryptoError);
  });
});

describe("constant-time comparison", () => {
  it("matches identical values and rejects everything else", () => {
    expect(safeEqual("abc123", "abc123")).toBe(true);
    expect(safeEqual("abc123", "abc124")).toBe(false);
    expect(safeEqual("abc123", "abc1234")).toBe(false);
    expect(safeEqual("", "x")).toBe(false);
  });
});

describe("OAuth state", () => {
  it("generates unpredictable, unique state values with an expiry", () => {
    const a = createState();
    const b = createState();
    expect(a.state).not.toBe(b.state);
    expect(a.state.length).toBeGreaterThanOrEqual(43);
    expect(a.expiresAt).toBeGreaterThan(Date.now());
    expect(a.cookieValue).toBe(`${a.state}.${a.expiresAt}`);
  });

  it("parses the cookie and rejects malformed values", () => {
    const s = createState();
    expect(parseStateCookie(s.cookieValue)).toEqual({ state: s.state, expiresAt: s.expiresAt });
    expect(parseStateCookie(undefined)).toBeNull();
    expect(parseStateCookie("")).toBeNull();
    expect(parseStateCookie("no-expiry")).toBeNull();
    expect(parseStateCookie("state.notanumber")).toBeNull();
  });

  it("rejects a state that does not match the cookie", () => {
    const s = createState();
    const stored = parseStateCookie(s.cookieValue)!;
    expect(safeEqual("attacker-state", stored.state)).toBe(false);
    expect(safeEqual(s.state, stored.state)).toBe(true);
  });
});

describe("OAuth configuration", () => {
  const env = { ...process.env };
  beforeEach(() => { process.env = { ...env }; });

  it("requires client id, secret and redirect uri", () => {
    delete process.env.GSC_OAUTH_CLIENT_ID;
    delete process.env.GSC_OAUTH_CLIENT_SECRET;
    delete process.env.GSC_OAUTH_REDIRECT_URI;
    expect(() => getOAuthConfig()).toThrow(/CLIENT_ID/);

    process.env.GSC_OAUTH_CLIENT_ID = "id.apps.googleusercontent.com";
    expect(() => getOAuthConfig()).toThrow(/CLIENT_SECRET/);

    process.env.GSC_OAUTH_CLIENT_SECRET = "secret";
    expect(() => getOAuthConfig()).toThrow(/REDIRECT_URI/);
  });

  it("accepts only the exact callback path", () => {
    const prev = process.env.NODE_ENV;
    const setNodeEnv = (value: string | undefined) => Object.defineProperty(process.env, "NODE_ENV", { value, configurable: true, writable: true });
    setNodeEnv("production");
    expect(isValidRedirectUri("https://www.dailytools.art/api/admin/gsc/callback")).toBe(true);
    expect(isValidRedirectUri("http://www.dailytools.art/api/admin/gsc/callback")).toBe(false); // no http in production
    expect(isValidRedirectUri("https://www.dailytools.art/api/admin/gsc/callback/extra")).toBe(false);
    expect(isValidRedirectUri("https://evil.example/api/admin/gsc/callback")).toBe(true); // path is what matters; host is set by env
    expect(isValidRedirectUri("https://user:pass@www.dailytools.art/api/admin/gsc/callback")).toBe(false);
    expect(isValidRedirectUri("not-a-url")).toBe(false);
    setNodeEnv(prev);
  });

  it("uses the read-only Search Console scope", () => {
    expect(GSC_SCOPE).toBe("https://www.googleapis.com/auth/webmasters.readonly");
  });
});
