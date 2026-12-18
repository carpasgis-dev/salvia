import { useLiveQuery } from "dexie-react-hooks";
import { useEffect, useSyncExternalStore } from "react";
import { isUnlocked, subscribeSession } from "../crypto/session";
import { db } from "./db";
import { ensureSettings, openStoredContact, openStoredEntry, openStoredRecord } from "./repository";
import type { PlainRecord, RecordBucket } from "./types";
import { readVault } from "./vault";

export function useUnlocked() {
  return useSyncExternalStore(subscribeSession, isUnlocked, () => false);
}

export function useEntries() {
  return useLiveQuery(async () => {
    const rows = await db.entries.orderBy("createdAt").reverse().toArray();
    const opened = await Promise.all(rows.map(openStoredEntry));
    return opened.filter((entry) => entry !== null);
  }, []);
}

export function useEntry(id: string | undefined) {
  return useLiveQuery(async () => {
    if (!id) return null;
    const row = await db.entries.get(id);
    if (!row) return null;
    return openStoredEntry(row);
  }, [id]);
}

export function useSettings() {
  const settings = useLiveQuery(async () => (await db.settings.get("main")) ?? null, []);
  useEffect(() => {
    if (settings !== null) return;
    void ensureSettings();
  }, [settings]);
  return settings ? { ...settings, lockMinutes: settings.lockMinutes ?? 5, theme: settings.theme ?? "system", crypto: settings.crypto ?? null, vault: settings.vault ?? null } : undefined;
}

export function useContacts() {
  return useLiveQuery(async () => {
    const rows = await db.contacts.orderBy("createdAt").toArray();
    const opened = await Promise.all(rows.map(openStoredContact));
    return opened.filter((contact) => contact !== null);
  }, []);
}

export function useVault() {
  return useLiveQuery(async () => readVault(), []);
}

export function useRecords(bucket: RecordBucket) {
  return useLiveQuery(async () => {
    const rows = await db.records.where("bucket").equals(bucket).toArray();
    const opened = await Promise.all(rows.map(openStoredRecord));
    return opened.filter((record): record is PlainRecord => Boolean(record));
  }, [bucket]);
}
