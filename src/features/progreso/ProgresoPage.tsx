import { eachDayOfInterval, endOfMonth, format, startOfMonth } from "date-fns";
import { es } from "date-fns/locale";
import { Link } from "react-router-dom";
import { findEmotion } from "../../content/emotions";
import { countThisWeek, formatDay, weekLine } from "../../data/dates";
import { useEntries, useRecords } from "../../data/hooks";
import { observations } from "../../data/patterns";
import { ButtonLink } from "../../ui/Button";
import { Card, Screen, chrome } from "../../ui/chrome";
import styles from "./Progreso.module.css";

export function ProgresoPage() {
  const entries = useEntries() ?? [];
  const logs = useRecords("habitLog") ?? [];
  const now = new Date();
  const checkins = entries.filter((entry) => entry.type === "checkin").slice().reverse().slice(-14);
  const points = checkins.map((entry) => ({ label: entry.date.slice(8), mood: entry.payload.mood }));
  const emotions = new Map<string, number>();
  for (const entry of entries) {
    if (entry.type !== "checkin") continue;
    for (const emotion of entry.payload.emotions) {
      emotions.set(emotion.id, (emotions.get(emotion.id) ?? 0) + 1);
    }
  }
  const frequent = [...emotions.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3);
  const monthKey = format(now, "yyyy-MM");
  const habitDays = new Set(logs.filter((log) => log.date.startsWith(monthKey)).map((log) => log.date)).size;
  const days = eachDayOfInterval({ start: startOfMonth(now), end: endOfMonth(now) });
  const lead = (startOfMonth(now).getDay() + 6) % 7;
  const marked = new Set(entries.map((entry) => entry.date));
  const monthCount = entries.filter((entry) => entry.date.startsWith(format(now, "yyyy-MM"))).length;

  return (
    <Screen>
      <h1 className={chrome.title}>Progreso</h1>
      <p>{weekLine(countThisWeek(entries))}</p>
      <p className={chrome.lead}>
        {monthCount === 0
          ? "Este mes todavía no hay registros."
          : monthCount === 1
            ? "1 registro este mes."
            : `${monthCount} registros este mes.`}
      </p>
      <Card>
        <p className={styles.month}>{format(now, "LLLL yyyy", { locale: es })}</p>
        <div className={styles.weekdays} aria-hidden>
          {["L", "M", "X", "J", "V", "S", "D"].map((label, index) => (
            <span key={`${label}-${index}`}>{label}</span>
          ))}
        </div>
        <div className={styles.grid} style={{ marginTop: 8 }}>
          {Array.from({ length: lead }, (_, index) => (
            <span key={`empty-${index}`} />
          ))}
          {days.map((day) => {
            const key = formatDay(day);
            const has = marked.has(key);
            const label = format(day, "d");
            if (!has) {
              return (
                <span key={key} className={styles.day}>
                  {label}
                </span>
              );
            }
            return (
              <Link
                key={key}
                to={`/diario?dia=${key}`}
                className={styles.dayOn}
                aria-label={`${label}, con registros`}
              >
                {label}
              </Link>
            );
          })}
        </div>
      </Card>
      <Card>
        <p className={chrome.kicker}>Ánimo reciente</p>
        <MoodLine points={points} />
      </Card>
      {frequent.length > 0 ? (
        <Card>
          <p className={chrome.kicker}>Emociones que más nombras</p>
          {frequent.map(([id, count]) => (
            <p key={id}>{findEmotion(id)?.shade.name ?? "Emoción"} · {count}</p>
          ))}
        </Card>
      ) : null}
      <p className={chrome.lead}>
        {habitDays === 0
          ? "Este mes todavía no hay días de hábito marcados."
          : habitDays === 1
            ? "1 día con algún hábito cumplido este mes."
            : `${habitDays} días con algún hábito cumplido este mes.`}
      </p>
      {observations(entries).map((line) => (
        <p key={line}>{line}</p>
      ))}
      <ButtonLink to="/flujo/semana" variant="secondary" full>Resumen de la semana</ButtonLink>
    </Screen>
  );
}

function MoodLine({ points }: { points: { label: string; mood: number }[] }) {
  if (points.length < 2) {
    return <p className={chrome.lead}>Con un par de check-ins más aparece la línea del ánimo.</p>;
  }
  const width = 320;
  const height = 140;
  const pad = 18;
  const coords = points.map((point, index) => {
    const x = pad + (index * (width - pad * 2)) / (points.length - 1);
    const y = pad + ((5 - point.mood) * (height - pad * 2)) / 4;
    return `${x},${y}`;
  });
  return (
    <svg className={styles.chart} viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Ánimo de los últimos check-ins">
      <polyline fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" points={coords.join(" ")} />
      {points.map((point, index) => {
        const [x, y] = coords[index]?.split(",") ?? [];
        return <circle key={`${point.label}-${index}`} cx={x} cy={y} r="3.5" fill="currentColor" />;
      })}
    </svg>
  );
}
