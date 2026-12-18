import { base64ToBytes, bytesToBase64, normalizeRecovery, normalizeSecret } from "./codec";

export const PBKDF2_ITERATIONS = 600_000;

export type CryptoParams = {
  iterations: number;
  salt: string;
  wrappedKey: string;
  wrapIv: string;
  recoverySalt: string;
  recoveryWrappedKey: string;
  recoveryWrapIv: string;
};

const aes = { name: "AES-GCM", length: 256 } as const;

function randomBytes(length: number) {
  return crypto.getRandomValues(new Uint8Array(length));
}

async function deriveWrappingKey(secret: string, salt: Uint8Array, iterations: number) {
  const base = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: salt as BufferSource, iterations, hash: "SHA-256" },
    base,
    aes,
    false,
    ["wrapKey", "unwrapKey"],
  );
}

async function wrapKey(key: CryptoKey, secret: string, iterations: number) {
  const salt = randomBytes(16);
  const iv = randomBytes(12);
  const wrapping = await deriveWrappingKey(secret, salt, iterations);
  const wrapped = await crypto.subtle.wrapKey("raw", key, wrapping, { name: "AES-GCM", iv });
  return {
    salt: bytesToBase64(salt),
    iv: bytesToBase64(iv),
    wrapped: bytesToBase64(new Uint8Array(wrapped)),
  };
}

async function unwrapKey(secret: string, salt: string, iv: string, wrapped: string, iterations: number) {
  const wrapping = await deriveWrappingKey(secret, base64ToBytes(salt), iterations);
  return crypto.subtle.unwrapKey(
    "raw",
    base64ToBytes(wrapped),
    wrapping,
    { name: "AES-GCM", iv: base64ToBytes(iv) },
    aes,
    true,
    ["encrypt", "decrypt", "wrapKey"],
  );
}

export async function createProtectedKey(passphrase: string, recovery: string, iterations = PBKDF2_ITERATIONS) {
  const key = await crypto.subtle.generateKey(aes, true, ["encrypt", "decrypt", "wrapKey"]);
  const pass = await wrapKey(key, normalizeSecret(passphrase), iterations);
  const rec = await wrapKey(key, normalizeRecovery(recovery), iterations);
  const cryptoParams: CryptoParams = {
    iterations,
    salt: pass.salt,
    wrappedKey: pass.wrapped,
    wrapIv: pass.iv,
    recoverySalt: rec.salt,
    recoveryWrappedKey: rec.wrapped,
    recoveryWrapIv: rec.iv,
  };
  return { key, cryptoParams };
}

export async function openWithPassphrase(params: CryptoParams, passphrase: string) {
  return unwrapKey(
    normalizeSecret(passphrase),
    params.salt,
    params.wrapIv,
    params.wrappedKey,
    params.iterations,
  );
}

export async function openWithRecovery(params: CryptoParams, recovery: string) {
  return unwrapKey(
    normalizeRecovery(recovery),
    params.recoverySalt,
    params.recoveryWrapIv,
    params.recoveryWrappedKey,
    params.iterations,
  );
}

export async function rewrapPassphrase(key: CryptoKey, passphrase: string, current: CryptoParams) {
  const pass = await wrapKey(key, normalizeSecret(passphrase), current.iterations);
  return {
    ...current,
    salt: pass.salt,
    wrappedKey: pass.wrapped,
    wrapIv: pass.iv,
  };
}

export async function rewrapRecovery(key: CryptoKey, recovery: string, current: CryptoParams) {
  const rec = await wrapKey(key, normalizeRecovery(recovery), current.iterations);
  return {
    ...current,
    recoverySalt: rec.salt,
    recoveryWrappedKey: rec.wrapped,
    recoveryWrapIv: rec.iv,
  };
}

export async function encryptJson(key: CryptoKey, value: unknown) {
  const iv = randomBytes(12);
  const encoded = new TextEncoder().encode(JSON.stringify(value));
  const cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, encoded);
  return { iv: bytesToBase64(iv), secret: bytesToBase64(new Uint8Array(cipher)) };
}

export async function decryptJson<T>(key: CryptoKey, iv: string, secret: string): Promise<T> {
  const plain = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: base64ToBytes(iv) },
    key,
    base64ToBytes(secret),
  );
  return JSON.parse(new TextDecoder().decode(plain)) as T;
}
