import { makeRecoveryKey } from "./codec";
import {
  createProtectedKey,
  decryptJson,
  encryptJson,
  openWithPassphrase,
  openWithRecovery,
  rewrapPassphrase,
  rewrapRecovery,
  type CryptoParams,
} from "./keys";

let master: CryptoKey | null = null;
const listeners = new Set<() => void>();

function publish() {
  for (const listener of listeners) listener();
}

export function subscribeSession(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function isUnlocked() {
  return master !== null;
}

export function lock() {
  master = null;
  publish();
}

export function holdKey(key: CryptoKey) {
  master = key;
  publish();
}

export async function sealValue(value: unknown) {
  if (!master) throw new Error("Salvia está cerrada.");
  return encryptJson(master, value);
}

export async function openValue<T>(sealed: { iv: string; secret: string }) {
  if (!master) throw new Error("Salvia está cerrada.");
  return decryptJson<T>(master, sealed.iv, sealed.secret);
}

export async function establish(passphrase: string, recoveryKey: string, iterations?: number) {
  const created = await createProtectedKey(passphrase, recoveryKey, iterations);
  master = created.key;
  publish();
  return created.cryptoParams;
}

export async function unlockPassphrase(params: CryptoParams, passphrase: string) {
  try {
    master = await openWithPassphrase(params, passphrase);
    publish();
    return true;
  } catch {
    master = null;
    publish();
    return false;
  }
}

export async function unlockRecovery(params: CryptoParams, recovery: string) {
  try {
    master = await openWithRecovery(params, recovery);
    publish();
    return true;
  } catch {
    master = null;
    publish();
    return false;
  }
}

export async function replacePassphrase(passphrase: string, current: CryptoParams) {
  if (!master) throw new Error("Salvia está cerrada.");
  return rewrapPassphrase(master, passphrase, current);
}

export async function replaceRecovery(current: CryptoParams) {
  if (!master) throw new Error("Salvia está cerrada.");
  const recoveryKey = makeRecoveryKey();
  const cryptoParams = await rewrapRecovery(master, recoveryKey, current);
  return { cryptoParams, recoveryKey };
}
