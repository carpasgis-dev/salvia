import { findEmotion } from "../content/emotions";
import { moodByValue } from "../content/moods";
import type { Entry, EntryType } from "./types";

export const entryTypeLabel: Record<EntryType, string> = {
  checkin: "Check-in",
  freewrite: "Escritura",
  accompany: "Calma",
  thought: "Pensamiento",
  gratitude: "Gratitud",
  achievement: "Logro",
  activation: "Activación",
  demand: "Exigencia",
  flexibility: "Flexibilidad",
  experiment: "Experimento",
  weekly: "Semana",
  boundary: "Límite",
  grounding: "Grounding",
  breath: "Respiración",
  compassion: "Autocompasión",
  worry: "Preocupación",
  facts: "Hechos",
  belief: "Creencia",
  safety: "Calma",
};

const growTypes = new Set<EntryType>([
  "gratitude",
  "achievement",
  "demand",
  "flexibility",
  "experiment",
  "weekly",
  "boundary",
  "worry",
  "safety",
]);

export function entryMatchesFilter(type: EntryType, filter: string) {
  if (filter === "all") return true;
  if (filter === "grow") return growTypes.has(type);
  if (filter === "thought") return type === "thought" || type === "facts" || type === "belief";
  if (filter === "accompany") {
    return type === "accompany" || type === "breath" || type === "grounding" || type === "compassion" || type === "activation";
  }
  return type === filter;
}

export function entryColor(entry: Entry) {
  if (entry.type === "checkin") {
    const first = entry.payload.emotions[0];
    if (first) {
      const emotion = findEmotion(first.id);
      if (emotion) return emotion.family.color;
    }
    return moodByValue(entry.payload.mood)?.color ?? "#8A9A7B";
  }
  if (entry.type === "accompany" || entry.type === "breath" || entry.type === "grounding" || entry.type === "safety") {
    return "#8A9A7B";
  }
  if (entry.type === "achievement" || entry.type === "gratitude") return "#C9967A";
  if (entry.type === "activation" || entry.type === "demand") return "#C4A3A8";
  return "#C4A574";
}

export function entrySnippet(entry: Entry) {
  if (entry.type === "checkin") {
    const mood = moodByValue(entry.payload.mood)?.label ?? "";
    const names = entry.payload.emotions
      .map((emotion) => findEmotion(emotion.id)?.shade.name)
      .filter((name): name is string => Boolean(name));
    const head = [mood, ...names].filter(Boolean).join(" · ");
    if (entry.payload.note.trim()) {
      return head ? `${head}. ${entry.payload.note.trim()}` : entry.payload.note.trim();
    }
    return head;
  }
  if (entry.type === "freewrite") {
    const line = entry.payload.text.trim().split("\n").find(Boolean) ?? "";
    if (line) return line.length > 140 ? `${line.slice(0, 137)}…` : line;
    const count = entry.payload.photos?.length ?? 0;
    if (count === 1) return "Una foto.";
    if (count > 1) return `${count} fotos.`;
    return "";
  }
  if (entry.type === "accompany") {
    if (entry.payload.after === null) return "Un momento para parar.";
    return `Después, ${entry.payload.after} de 10.`;
  }
  const line = entry.payload.lines.find((item) => item.value.trim());
  return line ? `${line.label}: ${line.value}` : entry.payload.title;
}

export function entrySearchText(entry: Entry) {
  const extra = "lines" in entry.payload ? entry.payload.lines.map((line) => line.value).join(" ") : "";
  return `${entryTypeLabel[entry.type]} ${entrySnippet(entry)} ${extra}`.toLowerCase();
}
