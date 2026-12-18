import { z } from "zod";
import { decodePhoto, portableEntry, type ExportPhoto } from "./photos";
import type { Contact, Entry, PlainRecord, Vault } from "./types";

const photoSchema = z.object({
  id: z.string().min(1).max(80),
  mime: z.literal("image/jpeg"),
  data: z.string().min(1).max(1_500_000),
});

const emotionSchema = z.object({
  id: z.string().min(1).max(80),
  intensity: z.number().int().min(0).max(10),
});

const base = {
  id: z.string().min(1).max(80),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  createdAt: z.number().int().nonnegative(),
  updatedAt: z.number().int().nonnegative(),
};

const knownEntry = z.discriminatedUnion("type", [
  z.object({
    ...base,
    type: z.literal("checkin"),
    payload: z.object({
      mood: z.union([
        z.literal(1),
        z.literal(2),
        z.literal(3),
        z.literal(4),
        z.literal(5),
      ]),
      emotions: z.array(emotionSchema).max(3),
      note: z.string().max(4_000),
      tags: z.array(z.string().max(40)).max(12).optional(),
    }),
  }),
  z.object({
    ...base,
    type: z.literal("freewrite"),
    payload: z.object({
      text: z.string().max(100_000),
      tags: z.array(z.string().max(40)).max(12).optional(),
      photos: z.array(photoSchema).max(6).optional(),
    }),
  }),
  z.object({
    ...base,
    type: z.literal("accompany"),
    payload: z.object({
      after: z.number().int().min(0).max(10).nullable(),
      finished: z.boolean(),
      tags: z.array(z.string().max(40)).max(12).optional(),
    }),
  }),
]);

const flowEntry = z.object({
  ...base,
  type: z.enum([
    "thought",
    "gratitude",
    "achievement",
    "activation",
    "demand",
    "flexibility",
    "experiment",
    "weekly",
    "boundary",
    "grounding",
    "breath",
    "compassion",
    "worry",
    "facts",
    "belief",
    "safety",
  ]),
  payload: z.object({
    flowId: z.string().min(1).max(80),
    title: z.string().max(120),
    lines: z.array(z.object({ label: z.string().max(200), value: z.string().max(20_000) })).max(40),
    answers: z.record(z.string(), z.unknown()),
    tags: z.array(z.string().max(40)).max(12).optional(),
  }),
});

const entrySchema = z.union([knownEntry, flowEntry]);

const contactSchema = z.object({
  id: z.string().min(1).max(80),
  name: z.string().min(1).max(80),
  phone: z.string().min(1).max(40),
  createdAt: z.number().int().nonnegative(),
});

const recordSchema = z.object({
  id: z.string().min(1).max(80),
  bucket: z.enum(["habit", "habitLog", "goal", "value", "rule", "worry", "rest"]),
  type: z.string().max(80),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  createdAt: z.number().int().nonnegative(),
  updatedAt: z.number().int().nonnegative(),
  payload: z.unknown(),
});

const vaultSchema = z.object({
  phrases: z.array(z.string().min(1).max(280)).max(12),
  questions: z.array(z.string().min(1).max(280)).max(40).nullable(),
  tags: z.array(z.string().max(40)).max(40),
  hiddenEmotions: z.array(z.string().max(80)).max(80),
});

export const exportSchema = z.object({
  app: z.literal("salvia"),
  version: z.union([z.literal(1), z.literal(2)]),
  exportedAt: z.string().min(1).max(40),
  encrypted: z.literal(false),
  entries: z.array(entrySchema).max(20_000),
  contacts: z.array(contactSchema).max(50),
  phrases: z.array(z.string().min(1).max(280)).max(12).optional(),
  records: z.array(recordSchema).max(20_000).optional(),
  vault: vaultSchema.optional(),
});

export type SalviaExport = {
  app: "salvia";
  version: 1 | 2;
  exportedAt: string;
  encrypted: false;
  entries: Entry[];
  contacts: Contact[];
  phrases?: string[];
  records?: PlainRecord[];
  vault?: Vault;
  legacyPhrases?: string[];
};

const invalidMessage =
  "Este archivo no parece una copia legible de Salvia. No he cambiado nada.";

function withJournalPhotos(entry: z.infer<typeof entrySchema>): Entry {
  if (entry.type !== "freewrite" || !entry.payload.photos) return entry as Entry;
  return {
    ...entry,
    payload: {
      text: entry.payload.text,
      tags: entry.payload.tags,
      photos: entry.payload.photos.map((photo: ExportPhoto) => decodePhoto(photo)),
    },
  };
}

export function parseExport(
  data: unknown,
): { ok: true; file: SalviaExport } | { ok: false; message: string } {
  const parsed = exportSchema.safeParse(data);
  if (!parsed.success) return { ok: false, message: invalidMessage };
  try {
    return {
      ok: true,
      file: { ...parsed.data, entries: parsed.data.entries.map(withJournalPhotos) } as SalviaExport,
    };
  } catch {
    return { ok: false, message: invalidMessage };
  }
}

export async function documentForDownload(file: SalviaExport) {
  return { ...file, entries: await Promise.all(file.entries.map(portableEntry)) };
}

export function mergeById<T extends { id: string; updatedAt?: number; createdAt?: number }>(
  current: T[],
  incoming: T[],
) {
  const map = new Map(current.map((item) => [item.id, item]));
  for (const item of incoming) {
    const previous = map.get(item.id);
    if (!previous) {
      map.set(item.id, item);
      continue;
    }
    const previousStamp = previous.updatedAt ?? previous.createdAt ?? 0;
    const nextStamp = item.updatedAt ?? item.createdAt ?? 0;
    if (nextStamp >= previousStamp) map.set(item.id, item);
  }
  return [...map.values()];
}

export function exportSummary(file: SalviaExport) {
  const entries = file.entries.length;
  const contacts = file.contacts.length;
  const entryText = entries === 1 ? "1 entrada" : `${entries} entradas`;
  const contactText = contacts === 1 ? "1 contacto" : `${contacts} contactos`;
  return `${entryText} y ${contactText}.`;
}
