import { describe, expect, it } from "vitest";
import { makeRecoveryKey, normalizeRecovery, passphraseReady } from "./codec";
import { createProtectedKey, decryptJson, encryptJson, openWithPassphrase, openWithRecovery, PBKDF2_ITERATIONS } from "./keys";

describe("cifrado", () => {
  it("usa las iteraciones que recomienda OWASP", () => {
    expect(PBKDF2_ITERATIONS).toBe(600_000);
  });

  it("pide una contraseña de al menos 8 caracteres", () => {
    expect(passphraseReady("corta")).toBe(false);
    expect(passphraseReady("12345678")).toBe(true);
  });

  it("abre con la frase y con la clave de recuperación", async () => {
    const recovery = makeRecoveryKey();
    const { key, cryptoParams } = await createProtectedKey("salvia crece en calma", recovery, 1000);
    const sealed = await encryptJson(key, { note: "un rato" });
    const opened = await openWithPassphrase(cryptoParams, "salvia crece en calma");
    expect(await decryptJson(opened, sealed.iv, sealed.secret)).toEqual({ note: "un rato" });
    const fromRecovery = await openWithRecovery(cryptoParams, normalizeRecovery(recovery));
    expect(await decryptJson(fromRecovery, sealed.iv, sealed.secret)).toEqual({ note: "un rato" });
  });

  it("no abre con otra frase", async () => {
    const { cryptoParams } = await createProtectedKey("salvia crece en calma", makeRecoveryKey(), 1000);
    await expect(openWithPassphrase(cryptoParams, "otra frase que no es")).rejects.toThrow();
  });
});
