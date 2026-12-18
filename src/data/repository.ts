import { defaultAccompanyPhrases } from "../content/accompany";
import { decryptJson, openWithPassphrase, type CryptoParams } from "../crypto/keys";
import { establish, lock, openValue, replacePassphrase, replaceRecovery, sealValue, unlockPassphrase, unlockRecovery } from "../crypto/session";
import { db } from "./db";
import { formatDay } from "./dates";
import { mergeById, parseExport, type SalviaExport } from "./export";
import type { Contact, Entry, PlainRecord, RecordBucket, Settings, StoredContact, StoredEntry, StoredRecord, Vault } from "./types";
import { emptyVault, normalizeSettings, readVault, writeVault } from "./vault";

export async function ensureSettings(): Promise<Settings> {
  const existing = await db.settings.get("main");
  if (existing) return normalizeSettings(existing);
  const created: Settings = {
    id: "main",
    onboarded: false,
    installHintDismissed: false,
    accompanyPhrases: [...defaultAccompanyPhrases],
    lockMinutes: 5,
    theme: "system",
    crypto: null,
    vault: null,
  };
  await db.settings.put(created);
  return created;
}

export function createEntry<T extends Entry["type"]>(
  type: T,
  payload: Extract<Entry, { type: T }>["payload"],
  date = formatDay(new Date()),
): Extract<Entry, { type: T }> {
  const now = Date.now();
  return {
    id: crypto.randomUUID(),
    type,
    date,
    createdAt: now,
    updatedAt: now,
    payload,
  } as Extract<Entry, { type: T }>;
}

function toStoredEntry(entry: Entry): StoredEntry {
  return {
    id: entry.id,
    type: entry.type,
    date: entry.date,
    createdAt: entry.createdAt,
    updatedAt: entry.updatedAt,
    payload: entry.payload,
  };
}

export async function openStoredEntry(row: StoredEntry): Promise<Entry | null> {
  try {
    const payload = row.secret && row.iv
      ? await openValue<Entry["payload"]>({ iv: row.iv, secret: row.secret })
      : (row.payload as Entry["payload"] | undefined);
    if (!payload) return null;
    return {
      id: row.id,
      type: row.type as Entry["type"],
      date: row.date,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      payload,
    } as Entry;
  } catch {
    return null;
  }
}

export async function saveEntry(entry: Entry) {
  await db.entries.put(toStoredEntry(entry));
}

export async function removeEntry(id: string) {
  await db.entries.delete(id);
}

function toStoredContact(contact: Contact): StoredContact {
  return { id: contact.id, createdAt: contact.createdAt, name: contact.name, phone: contact.phone };
}

export async function openStoredContact(row: StoredContact): Promise<Contact | null> {
  try {
    if (row.secret && row.iv) {
      const payload = await openValue<{ name: string; phone: string }>({ iv: row.iv, secret: row.secret });
      return { id: row.id, createdAt: row.createdAt, ...payload };
    }
    if (row.name && row.phone) return { id: row.id, createdAt: row.createdAt, name: row.name, phone: row.phone };
    return null;
  } catch {
    return null;
  }
}

export async function addContact(name: string, phone: string) {
  const contact: Contact = {
    id: crypto.randomUUID(),
    name: name.trim(),
    phone: phone.trim(),
    createdAt: Date.now(),
  };
  await db.contacts.add(toStoredContact(contact));
  return contact;
}

export async function removeContact(id: string) {
  await db.contacts.delete(id);
}

export async function updateSettings(patch: Partial<Omit<Settings, "id">>) {
  await ensureSettings();
  await db.settings.update("main", patch);
}

async function encryptLegacy() {
  const entries = await db.entries.toArray();
  for (const row of entries) {
    if (row.secret || row.payload === undefined) continue;
    const sealed = await sealValue(row.payload);
    await db.entries.put({
      id: row.id,
      type: row.type,
      date: row.date,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      iv: sealed.iv,
      secret: sealed.secret,
    });
  }
  const contacts = await db.contacts.toArray();
  for (const row of contacts) {
    if (row.secret || !row.name || !row.phone) continue;
    const sealed = await sealValue({ name: row.name, phone: row.phone });
    await db.contacts.put({ id: row.id, createdAt: row.createdAt, iv: sealed.iv, secret: sealed.secret });
  }
}

export async function enableEncryption(passphrase: string, recoveryKey: string, iterations?: number) {
  const settings = await ensureSettings();
  const cryptoParams = await establish(passphrase, recoveryKey, iterations);
  const phrases = settings.accompanyPhrases.length ? settings.accompanyPhrases : [...defaultAccompanyPhrases];
  const vault = await sealValue(emptyVault(phrases));
  await db.settings.update("main", {
    crypto: cryptoParams,
    vault,
    accompanyPhrases: [],
  });
  await encryptLegacy();
}

export async function releaseEncryption(passphrase: string) {
  const settings = await ensureSettings();
  if (!settings.crypto) return true;
  const opened = await unlockPassphrase(settings.crypto, passphrase);
  if (!opened) return false;
  const [entryRows, contactRows, recordRows] = await Promise.all([
    db.entries.toArray(),
    db.contacts.toArray(),
    db.records.toArray(),
  ]);
  const entries = (await Promise.all(entryRows.map(openStoredEntry))).filter((entry): entry is Entry => Boolean(entry));
  const contacts = (await Promise.all(contactRows.map(openStoredContact))).filter((contact): contact is Contact => Boolean(contact));
  const records = (await Promise.all(recordRows.map(openStoredRecord))).filter((record): record is PlainRecord => Boolean(record));
  if (entries.length !== entryRows.length || contacts.length !== contactRows.length || records.length !== recordRows.length) {
    lock();
    return false;
  }
  const vault = await readVault();
  await db.entries.clear();
  if (entries.length) await db.entries.bulkPut(entries.map(toStoredEntry));
  await db.contacts.clear();
  if (contacts.length) await db.contacts.bulkPut(contacts.map(toStoredContact));
  await db.records.bulkPut(records.map((record) => ({
    id: record.id,
    bucket: record.bucket,
    type: record.type,
    date: record.date,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    payload: record.payload,
  })));
  await db.settings.update("main", {
    crypto: null,
    vault,
    accompanyPhrases: vault.phrases,
  });
  lock();
  return true;
}

export async function tryUnlock(passphrase: string) {
  const settings = await ensureSettings();
  if (!settings.crypto) return false;
  return unlockPassphrase(settings.crypto, passphrase);
}

export async function tryRecovery(recovery: string) {
  const settings = await ensureSettings();
  if (!settings.crypto) return false;
  return unlockRecovery(settings.crypto, recovery);
}

export async function changePassphrase(next: string) {
  const settings = await ensureSettings();
  if (!settings.crypto) return;
  const cryptoParams = await replacePassphrase(next, settings.crypto);
  await db.settings.update("main", { crypto: cryptoParams });
}

export async function renewRecovery() {
  const settings = await ensureSettings();
  if (!settings.crypto) throw new Error("Salvia está cerrada.");
  const renewed = await replaceRecovery(settings.crypto);
  await db.settings.update("main", { crypto: renewed.cryptoParams });
  return renewed.recoveryKey;
}

export async function savePlainRecord(record: PlainRecord) {
  const stored: StoredRecord = {
    id: record.id,
    bucket: record.bucket,
    type: record.type,
    date: record.date,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    payload: record.payload,
  };
  await db.records.put(stored);
}

export async function openStoredRecord(row: StoredRecord): Promise<PlainRecord | null> {
  try {
    const payload = row.secret && row.iv
      ? await openValue<unknown>({ iv: row.iv, secret: row.secret })
      : row.payload;
    if (payload === undefined) return null;
    return {
      id: row.id,
      bucket: row.bucket,
      type: row.type,
      date: row.date,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      payload,
    };
  } catch {
    return null;
  }
}

export function createRecord<T>(bucket: RecordBucket, type: string, payload: T, date = formatDay(new Date())): PlainRecord & { payload: T } {
  const now = Date.now();
  return {
    id: crypto.randomUUID(),
    bucket,
    type,
    date,
    createdAt: now,
    updatedAt: now,
    payload,
  };
}

export async function removeRecord(id: string) {
  await db.records.delete(id);
}

export async function buildExportFile(): Promise<SalviaExport> {
  const [entryRows, contactRows, recordRows, settings, vault] = await Promise.all([
    db.entries.toArray(),
    db.contacts.toArray(),
    db.records.toArray(),
    ensureSettings(),
    readVault(),
  ]);
  const entries = (await Promise.all(entryRows.map(openStoredEntry))).filter((entry): entry is Entry => Boolean(entry));
  const contacts = (await Promise.all(contactRows.map(openStoredContact))).filter((contact): contact is Contact => Boolean(contact));
  const records = (await Promise.all(recordRows.map(openStoredRecord))).filter((record): record is PlainRecord => Boolean(record));
  return {
    app: "salvia",
    version: 2,
    exportedAt: new Date().toISOString(),
    encrypted: false,
    entries,
    contacts,
    records,
    phrases: vault.phrases,
    vault,
    legacyPhrases: settings.accompanyPhrases,
  };
}

export async function buildEncryptedExport() {
  const [entries, contacts, records, settings] = await Promise.all([
    db.entries.toArray(),
    db.contacts.toArray(),
    db.records.toArray(),
    ensureSettings(),
  ]);
  return {
    app: "salvia" as const,
    version: 2 as const,
    encrypted: true as const,
    exportedAt: new Date().toISOString(),
    crypto: settings.crypto,
    entries,
    contacts,
    records,
    vault: settings.vault ?? null,
  };
}

export async function readEncryptedExport(data: unknown, passphrase: string) {
  if (!data || typeof data !== "object") return null;
  const file = data as {
    encrypted?: unknown;
    exportedAt?: unknown;
    crypto?: CryptoParams;
    entries?: StoredEntry[];
    contacts?: StoredContact[];
    records?: StoredRecord[];
    vault?: { iv?: string; secret?: string } | null;
  };
  if (file.encrypted !== true || !file.crypto) return null;
  try {
    const key = await openWithPassphrase(file.crypto, passphrase);
    const entries = [];
    for (const row of file.entries ?? []) {
      if (!row.iv || !row.secret) continue;
      entries.push({
        id: row.id,
        type: row.type,
        date: row.date,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
        payload: await decryptJson(key, row.iv, row.secret),
      });
    }
    const contacts = [];
    for (const row of file.contacts ?? []) {
      if (!row.iv || !row.secret) continue;
      const payload = await decryptJson<{ name: string; phone: string }>(key, row.iv, row.secret);
      contacts.push({ id: row.id, createdAt: row.createdAt, name: payload.name, phone: payload.phone });
    }
    const records = [];
    for (const row of file.records ?? []) {
      if (!row.iv || !row.secret) continue;
      records.push({
        id: row.id,
        bucket: row.bucket,
        type: row.type,
        date: row.date,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
        payload: await decryptJson(key, row.iv, row.secret),
      });
    }
    const vault = file.vault?.iv && file.vault.secret
      ? await decryptJson<Vault>(key, file.vault.iv, file.vault.secret)
      : undefined;
    const parsed = parseExport({
      app: "salvia",
      version: 2,
      exportedAt: typeof file.exportedAt === "string" ? file.exportedAt : new Date().toISOString(),
      encrypted: false,
      entries,
      contacts,
      records,
      vault,
      phrases: vault?.phrases,
    });
    return parsed.ok ? parsed.file : null;
  } catch {
    return null;
  }
}

async function resealEntries(entries: Entry[]) {
  if (!entries.length) return;
  await db.entries.bulkPut(entries.map(toStoredEntry));
}

async function resealContacts(contacts: Contact[]) {
  if (!contacts.length) return;
  await db.contacts.bulkPut(contacts.map(toStoredContact));
}

async function resealRecords(records: PlainRecord[]) {
  for (const record of records) await savePlainRecord(record);
}

export async function applyImport(file: SalviaExport, mode: "merge" | "replace") {
  await db.transaction("rw", db.entries, db.contacts, db.records, db.settings, async () => {
    const incomingEntries = file.entries;
    const incomingContacts = file.contacts;
    const incomingRecords = file.records ?? [];
    if (mode === "replace") {
      await db.entries.clear();
      await db.contacts.clear();
      await db.records.clear();
      await resealEntries(incomingEntries);
      await resealContacts(incomingContacts);
      await resealRecords(incomingRecords);
    } else {
      const [entries, contacts, records] = await Promise.all([
        db.entries.toArray().then((rows) => Promise.all(rows.map(openStoredEntry))),
        db.contacts.toArray().then((rows) => Promise.all(rows.map(openStoredContact))),
        db.records.toArray().then((rows) => Promise.all(rows.map(openStoredRecord))),
      ]);
      const nextEntries = mergeById(entries.filter((entry): entry is Entry => Boolean(entry)), incomingEntries);
      const nextContacts = mergeById(contacts.filter((contact): contact is Contact => Boolean(contact)), incomingContacts);
      const nextRecords = mergeById(records.filter((record): record is PlainRecord => Boolean(record)), incomingRecords);
      await db.entries.clear();
      await db.contacts.clear();
      await db.records.clear();
      await resealEntries(nextEntries);
      await resealContacts(nextContacts);
      await resealRecords(nextRecords);
    }
    if (file.vault) await writeVault(file.vault);
    else if (file.phrases) {
      const vault = await readVault();
      await writeVault({ ...vault, phrases: file.phrases });
    }
  });
}

export async function eraseJournal() {
  await db.transaction("rw", db.entries, db.contacts, db.records, db.settings, async () => {
    await db.entries.clear();
    await db.contacts.clear();
    await db.records.clear();
    await writeVault(emptyVault());
  });
}

export function downloadJson(filename: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export type { CryptoParams };
