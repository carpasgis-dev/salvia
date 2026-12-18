import { describe, expect, it } from "vitest";
import { exportSummary, mergeById, parseExport } from "./export";
import type { Entry } from "./types";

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

  it("en una fusión se queda la versión más reciente", () => {
    const older = { ...entry, updatedAt: 5, payload: { ...entry.payload, note: "vieja" } };
    const newer = { ...entry, updatedAt: 20, payload: { ...entry.payload, note: "nueva" } };
    expect(mergeById([entry], [older])[0]?.payload).toMatchObject({ note: "Un rato" });
    expect(mergeById([entry], [newer])[0]?.payload).toMatchObject({ note: "nueva" });
  });
});
