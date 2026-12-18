import { distortions } from "../content/distortions";
import type { Entry } from "./types";

function count(entries: Entry[], type: Entry["type"]) {
  return entries.filter((entry) => entry.type === type).length;
}

export function observations(entries: Entry[]) {
  const lines: string[] = [];
  const traps = new Map<string, number>();
  for (const entry of entries) {
    if (entry.type !== "thought" && entry.type !== "flexibility") continue;
    const picked = entry.payload.answers.distorsiones ?? entry.payload.answers.trampas;
    if (!Array.isArray(picked)) continue;
    for (const item of picked) {
      if (typeof item === "string") traps.set(item, (traps.get(item) ?? 0) + 1);
    }
  }
  const top = [...traps.entries()].sort((a, b) => b[1] - a[1])[0];
  if (top && top[1] >= 2) {
    const name = distortions.find((item) => item.id === top[0])?.label ?? top[0];
    lines.push(`Parece que «${name}» se ha repetido ${top[1]} veces.`);
  }

  const drops: number[] = [];
  for (const entry of entries) {
    if (entry.type !== "activation") continue;
    const start = entry.payload.answers.intensity;
    const end = entry.payload.answers.despues;
    if (typeof start === "number" && typeof end === "number") drops.push(start - end);
  }
  if (drops.length >= 2) {
    const average = drops.reduce((sum, value) => sum + value, 0) / drops.length;
    if (average > 0) lines.push("Parece que, al terminar un episodio, la intensidad suele bajar.");
  }

  let helped = 0;
  for (const entry of entries) {
    if (entry.type !== "breath" && entry.type !== "grounding" && entry.type !== "compassion") continue;
    const start = entry.payload.answers.antes;
    const end = entry.payload.answers.despues;
    if (typeof start === "number" && typeof end === "number" && end < start) helped += 1;
  }
  if (helped >= 2) {
    lines.push("Parece que algunas herramientas te bajan la intensidad. No es una conclusión, solo lo que se repite.");
  }

  if (count(entries, "checkin") >= 4 && lines.length === 0) {
    lines.push("Hay registros suficientes para mirar el calendario. Las repeticiones, si aparecen, se dirán como un «parece que».");
  }
  if (lines.length === 0) {
    lines.push("Cuando haya unos cuantos registros, iré viendo repeticiones. Son observaciones, no conclusiones.");
  }
  return lines;
}
