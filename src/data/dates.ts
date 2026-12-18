import { endOfWeek, format, startOfWeek } from "date-fns";
import { es } from "date-fns/locale";

export function formatDay(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseDay(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
}

export function capitalize(text: string) {
  if (!text) return text;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function longDate(date: Date) {
  return capitalize(format(date, "EEEE d 'de' MMMM", { locale: es }));
}

export function dayLabel(value: string, now = new Date()) {
  const date = parseDay(value);
  const today = formatDay(now);
  const yesterdayDate = new Date(now);
  yesterdayDate.setDate(now.getDate() - 1);
  if (value === today) return "Hoy";
  if (value === formatDay(yesterdayDate)) return "Ayer";
  return longDate(date);
}

export function weekRange(now = new Date()) {
  const start = startOfWeek(now, { weekStartsOn: 1 });
  const end = endOfWeek(now, { weekStartsOn: 1 });
  return { start: formatDay(start), end: formatDay(end) };
}

export function countInRange(
  entries: { date: string }[],
  start: string,
  end: string,
) {
  return entries.filter((entry) => entry.date >= start && entry.date <= end)
    .length;
}

export function countThisWeek(entries: { date: string }[], now = new Date()) {
  const range = weekRange(now);
  return countInRange(entries, range.start, range.end);
}

export function weekLine(count: number) {
  if (count === 0) return "Esta semana todavía no hay registros.";
  if (count === 1) return "1 registro esta semana.";
  return `${count} registros esta semana.`;
}

export function greeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 6) return "Hola";
  if (hour < 12) return "Buenos días";
  if (hour < 20) return "Buenas tardes";
  return "Buenas noches";
}

export function clockTime(timestamp: number) {
  return format(new Date(timestamp), "HH:mm");
}
