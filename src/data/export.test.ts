import { describe, expect, it } from "vitest";
import { documentForDownload, exportSummary, mergeById, parseExport } from "./export";
import type { Entry } from "./types";

const tinyJpeg =
  "/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////2wBDAf//////////////////////////////////////////////////////////////////////////////////////wAARCAABAAEDASIAAhEBAxEB/8QAFwABAQEBAAAAAAAAAAAAAAAAAAIDBP/EABQBAQAAAAAAAAAAAAAAAAAAAAD/xAAUAQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIQAxAAAAGf/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPwB//9k=";

const entry: Entry = {
  id: "entrada-1",
  type: "checkin",
  date: "2026-12-18",
  createdAt: 10,
  updatedAt: 10,
  payload: { mood: 4, emotions: [{ id: "calma.paz", intensity: 6 }], note: "Un rato" },
};

describe("copias", () => {
  it("rechaza un archivo que no es de Salvia", () => {
    const result = parseExport({ hola: true });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.message).toMatch(/No he cambiado nada/);
  });

  it("acepta una copia legible", () => {
    const result = parseExport({
      app: "salvia",
      version: 1,
      exportedAt: "2026-12-18T10:00:00.000Z",
      encrypted: false,
      entries: [entry],
      contacts: [],
    });
    expect(result.ok).toBe(true);
    if (result.ok) expect(exportSummary(result.file)).toBe("1 entrada y 0 contactos.");
  });

  it("guarda y recupera la foto de una escritura", async () => {
    const result = parseExport({
      app: "salvia",
      version: 2,
      exportedAt: "2026-12-18T10:00:00.000Z",
      encrypted: false,
      entries: [
        {
          id: "escritura-1",
          type: "freewrite",
          date: "2026-12-18",
          createdAt: 1,
          updatedAt: 1,
          payload: { text: "El parque", photos: [{ id: "foto-1", mime: "image/jpeg", data: tinyJpeg }] },
        },
      ],
      contacts: [],
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const writing = result.file.entries[0];
    expect(writing?.type).toBe("freewrite");
    if (writing?.type !== "freewrite") return;
    expect(writing.payload.photos?.[0]?.blob.size).toBeGreaterThan(20);
    const again = parseExport(await documentForDownload(result.file));
    expect(again.ok).toBe(true);
    if (!again.ok) return;
    const packed = again.file.entries[0];
    if (packed?.type !== "freewrite") return;
    expect(packed.payload.photos?.[0]?.id).toBe("foto-1");
    expect(packed.payload.photos?.[0]?.blob.size).toBe(writing.payload.photos?.[0]?.blob.size);
  });

  it("rechaza una foto que no se puede leer", () => {
    const result = parseExport({
      app: "salvia",
      version: 2,
      exportedAt: "2026-12-18T10:00:00.000Z",
      encrypted: false,
      entries: [
        {
          id: "escritura-2",
          type: "freewrite",
          date: "2026-12-18",
          createdAt: 1,
          updatedAt: 1,
          payload: { text: "", photos: [{ id: "foto-2", mime: "image/jpeg", data: "!!!" }] },
        },
      ],
      contacts: [],
    });
    expect(result.ok).toBe(false);
  });

  it("en una fusión se queda la versión más reciente", () => {
    const older = { ...entry, updatedAt: 5, payload: { ...entry.payload, note: "vieja" } };
    const newer = { ...entry, updatedAt: 20, payload: { ...entry.payload, note: "nueva" } };
    expect(mergeById([entry], [older])[0]?.payload).toMatchObject({ note: "Un rato" });
    expect(mergeById([entry], [newer])[0]?.payload).toMatchObject({ note: "nueva" });
  });
});
