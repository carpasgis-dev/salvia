export const moods = [
  { value: 1, label: "Muy difícil", color: "#A39890" },
  { value: 2, label: "Difícil", color: "#C4A3A8" },
  { value: 3, label: "Regular", color: "#C4A574" },
  { value: 4, label: "Bien", color: "#8A9A7B" },
  { value: 5, label: "En calma", color: "#5F6F52" },
] as const;

export type MoodValue = (typeof moods)[number]["value"];

export function moodByValue(value: number) {
  return moods.find((mood) => mood.value === value) ?? null;
}
