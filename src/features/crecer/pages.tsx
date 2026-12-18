import { useState } from "react";
import { BookOpen, Coffee, Footprints, Heart, Leaf, Moon, PenLine, Sun } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { valueNames } from "../../content/valuesList";
import { formatDay } from "../../data/dates";
import { useEntries, useRecords } from "../../data/hooks";
import { createRecord, removeRecord, savePlainRecord } from "../../data/repository";
import type { Goal, Habit, PlainRecord, Rule, Worry } from "../../data/types";
import { Button } from "../../ui/Button";
import { BackButton, Screen, chrome } from "../../ui/chrome";
import styles from "../diario/Diario.module.css";

const icons = {
  leaf: Leaf,
  sun: Sun,
  moon: Moon,
  book: BookOpen,
  heart: Heart,
  walk: Footprints,
  cup: Coffee,
  pen: PenLine,
};

const dayNames = ["L", "M", "X", "J", "V", "S", "D"];
const iconLabels: Record<keyof typeof icons, string> = {
  leaf: "Hoja",
  sun: "Sol",
  moon: "Luna",
  book: "Libro",
  heart: "Corazón",
  walk: "Paseo",
  cup: "Taza",
  pen: "Pluma",
};

function asHabit(record: PlainRecord): Habit | null {
  const payload = record.payload as Partial<Habit> | null;
  if (!payload?.name) return null;
  return {
    id: record.id,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    name: payload.name,
    days: payload.days ?? [0, 1, 2, 3, 4, 5, 6],
    icon: payload.icon ?? "leaf",
    archived: Boolean(payload.archived),
  };
}

export function HabitsPage() {
  const navigate = useNavigate();
  const records = useRecords("habit") ?? [];
  const logs = useRecords("habitLog") ?? [];
  const habits = records.map(asHabit).filter((habit): habit is Habit => Boolean(habit && !habit.archived));
  const [name, setName] = useState("");
  const [days, setDays] = useState<number[]>([0, 1, 2, 3, 4]);
  const [icon, setIcon] = useState("leaf");
  const month = formatDay(new Date()).slice(0, 7);

  async function add() {
    if (!name.trim()) return;
    await savePlainRecord(createRecord("habit", "habit", { name: name.trim(), days, icon, archived: false }));
    setName("");
  }

  return (
    <Screen>
      <BackButton onClick={() => navigate("/crecer")} />
      <h1 className={chrome.title}>Hábitos</h1>
      <p className={chrome.lead}>Días cumplidos este mes. No hay racha que se rompa.</p>
      {habits.map((habit) => {
        const done = logs.filter((log) => log.type === habit.id && log.date.startsWith(month)).length;
        const Icon = icons[habit.icon as keyof typeof icons] ?? Leaf;
        return (
          <section key={habit.id} className={styles.choice}>
            <strong><Icon size={18} strokeWidth={1.5} aria-hidden /> {habit.name}</strong>
            <span>{done} {done === 1 ? "día" : "días"} este mes · {habit.days.map((day) => dayNames[day]).join(" ")}</span>
            <button type="button" className={styles.meta} onClick={() => void savePlainRecord({ id: habit.id, bucket: "habit", type: "habit", date: formatDay(new Date()), createdAt: habit.createdAt, updatedAt: Date.now(), payload: { ...habit, archived: true } })}>Archivar</button>
          </section>
        );
      })}
      <input className={styles.search} value={name} onChange={(event) => setName(event.target.value)} aria-label="Nombre del hábito" placeholder="Nombre" />
      <div className={styles.filters}>
        {dayNames.map((label, index) => (
          <button key={label} type="button" className={days.includes(index) ? styles.chipOn : styles.chip} onClick={() => setDays((current) => current.includes(index) ? current.filter((day) => day !== index) : [...current, index])}>{label}</button>
        ))}
      </div>
      <div className={styles.filters}>
        {(Object.keys(icons) as (keyof typeof icons)[]).map((key) => {
          const Icon = icons[key];
          return (
            <button key={key} type="button" className={icon === key ? styles.chipOn : styles.chip} aria-label={iconLabels[key]} onClick={() => setIcon(key)}>
              <Icon size={18} strokeWidth={1.5} />
            </button>
          );
        })}
      </div>
      <Button full disabled={!name.trim()} onClick={() => void add()}>Añadir hábito</Button>
    </Screen>
  );
}

export function TodayHabits() {
  const records = useRecords("habit") ?? [];
  const logs = useRecords("habitLog") ?? [];
  const rests = useRecords("rest") ?? [];
  const today = formatDay(new Date());
  const weekday = (new Date().getDay() + 6) % 7;
  const habits = records.map(asHabit).filter((habit): habit is Habit => Boolean(habit && !habit.archived && habit.days.includes(weekday)));
  const resting = rests.some((record) => record.date === today);
  if (habits.length === 0) {
    return <Link to="/crecer/habitos" className={chrome.lead}>Si quieres, un hábito puede vivir aquí.</Link>;
  }
  if (resting) {
    return (
      <section>
        <p>Hoy es descanso.</p>
        <button type="button" className={chrome.lead} onClick={() => {
          const rest = rests.find((record) => record.date === today);
          if (rest) void removeRecord(rest.id);
        }}>Cambiar de idea</button>
      </section>
    );
  }
  return (
    <section className={styles.list}>
      {habits.map((habit) => {
        const log = logs.find((item) => item.type === habit.id && item.date === today);
        return (
          <button key={habit.id} type="button" className={log ? styles.chipOn : styles.choice} onClick={() => {
            if (log) void removeRecord(log.id);
            else void savePlainRecord(createRecord("habitLog", habit.id, { done: true }, today));
          }}>{habit.name}</button>
        );
      })}
      <button type="button" className={chrome.lead} onClick={() => void savePlainRecord(createRecord("rest", "day", { rest: true }, today))}>Hoy descanso</button>
    </section>
  );
}

export function GoalsPage() {
  const navigate = useNavigate();
  const records = useRecords("goal") ?? [];
  const [title, setTitle] = useState("");
  const [why, setWhy] = useState("");
  const [step, setStep] = useState("");

  async function add() {
    if (!title.trim()) return;
    const goal: Omit<Goal, "id"> = {
      createdAt: Date.now(),
      updatedAt: Date.now(),
      title: title.trim(),
      why: why.trim(),
      valueName: "",
      steps: step.trim() ? [{ id: crypto.randomUUID(), text: step.trim(), done: false }] : [],
    };
    await savePlainRecord(createRecord("goal", "goal", goal));
    setTitle("");
    setWhy("");
    setStep("");
  }

  async function toggle(record: PlainRecord, stepId: string) {
    const goal = record.payload as Omit<Goal, "id">;
    const steps = goal.steps.map((item) => item.id === stepId ? { ...item, done: !item.done } : item);
    await savePlainRecord({ ...record, updatedAt: Date.now(), payload: { ...goal, steps } });
  }

  return (
    <Screen>
      <BackButton onClick={() => navigate("/crecer")} />
      <h1 className={chrome.title}>Objetivos</h1>
      <p className={chrome.lead}>El objetivo, por qué te importa y un paso pequeño.</p>
      {records.map((record) => {
        const goal = record.payload as Omit<Goal, "id">;
        return (
          <section key={record.id} className={styles.choice}>
            <strong>{goal.title}</strong>
            {goal.why ? <span>{goal.why}</span> : null}
            {goal.steps?.map((item) => (
              <button key={item.id} type="button" onClick={() => void toggle(record, item.id)}>{item.done ? "✓ " : ""}{item.text}</button>
            ))}
          </section>
        );
      })}
      <input className={styles.search} value={title} onChange={(event) => setTitle(event.target.value)} aria-label="Objetivo" placeholder="El objetivo" />
      <input className={styles.search} value={why} onChange={(event) => setWhy(event.target.value)} aria-label="Por qué importa" placeholder="Por qué te importa" />
      <input className={styles.search} value={step} onChange={(event) => setStep(event.target.value)} aria-label="Un paso" placeholder="Un paso pequeño" />
      <Button full disabled={!title.trim()} onClick={() => void add()}>Guardar objetivo</Button>
    </Screen>
  );
}

export function ValuesPage() {
  const navigate = useNavigate();
  const records = useRecords("value") ?? [];
  const current = records[0];
  const saved = (current?.payload as { items?: { name: string; importance: number; living: number }[] } | undefined)?.items ?? [];
  const [picked, setPicked] = useState<string[]>(saved.map((item) => item.name));
  const [scores, setScores] = useState<Record<string, { importance: number; living: number }>>(
    Object.fromEntries(saved.map((item) => [item.name, { importance: item.importance, living: item.living }])),
  );

  async function save() {
    const items = picked.slice(0, 5).map((name) => ({
      name,
      importance: scores[name]?.importance ?? 5,
      living: scores[name]?.living ?? 5,
    }));
    const record = current ?? createRecord("value", "set", { items });
    await savePlainRecord({ ...record, updatedAt: Date.now(), payload: { items } });
    navigate("/crecer");
  }

  const gap = [...picked].map((name) => ({
    name,
    gap: (scores[name]?.importance ?? 5) - (scores[name]?.living ?? 5),
  })).sort((a, b) => b.gap - a.gap)[0];

  return (
    <Screen>
      <BackButton onClick={() => navigate("/crecer")} />
      <h1 className={chrome.title}>Valores</h1>
      <p className={chrome.lead}>Unos cinco. La distancia entre cuánto importan y cuánto los vives señala dónde mirar.</p>
      <div className={styles.filters}>
        {valueNames.map((name) => (
          <button key={name} type="button" className={picked.includes(name) ? styles.chipOn : styles.chip} onClick={() => setPicked((list) => list.includes(name) ? list.filter((item) => item !== name) : list.length >= 5 ? list : [...list, name])}>{name}</button>
        ))}
      </div>
      {picked.map((name) => (
        <section key={name}>
          <p>{name}</p>
          <label>Importa: {scores[name]?.importance ?? 5}
            <input type="range" min={0} max={10} value={scores[name]?.importance ?? 5} onChange={(event) => setScores((currentScores) => ({ ...currentScores, [name]: { importance: Number(event.target.value), living: currentScores[name]?.living ?? 5 } }))} />
          </label>
          <label>Lo vivo: {scores[name]?.living ?? 5}
            <input type="range" min={0} max={10} value={scores[name]?.living ?? 5} onChange={(event) => setScores((currentScores) => ({ ...currentScores, [name]: { importance: currentScores[name]?.importance ?? 5, living: Number(event.target.value) } }))} />
          </label>
        </section>
      ))}
      {gap && gap.gap >= 3 ? <p>La distancia más grande está en {gap.name}.</p> : null}
      <Button full onClick={() => void save()}>Guardar</Button>
    </Screen>
  );
}

export function RulesPage() {
  const navigate = useNavigate();
  const records = useRecords("rule") ?? [];
  const [text, setText] = useState("");
  const [flexible, setFlexible] = useState("");
  const ideas = ["Tengo que hacerlo perfecto", "Si descanso, no valgo", "Tengo que responder enseguida"];

  async function add() {
    if (!text.trim()) return;
    const rule: Omit<Rule, "id"> = {
      createdAt: Date.now(),
      updatedAt: Date.now(),
      text: text.trim(),
      flexible: flexible.trim(),
      origin: "",
      weight: null,
      history: [],
      archived: false,
      source: "a mano",
    };
    await savePlainRecord(createRecord("rule", "rule", rule));
    setText("");
    setFlexible("");
  }

  return (
    <Screen>
      <BackButton onClick={() => navigate("/crecer")} />
      <h1 className={chrome.title}>Mis reglas internas</h1>
      <p className={chrome.lead}>Si quieres, escribe de dónde crees que viene una regla. Es opcional y solo tú sabes la respuesta.</p>
      {records.map((record) => {
        const rule = record.payload as Omit<Rule, "id">;
        if (rule.archived) return null;
        return (
          <section key={record.id} className={styles.choice}>
            <strong>{rule.text}</strong>
            <span>{rule.flexible || "Todavía sin versión flexible."}</span>
            <input className={styles.search} placeholder="De dónde crees que viene" aria-label="Origen de la regla" defaultValue={rule.origin} onBlur={(event) => void savePlainRecord({ ...record, updatedAt: Date.now(), payload: { ...rule, origin: event.target.value } })} />
          </section>
        );
      })}
      <div className={styles.filters}>
        {ideas.map((idea) => (
          <button key={idea} type="button" className={styles.chip} onClick={() => setText(idea)}>{idea}</button>
        ))}
      </div>
      <input className={styles.search} value={text} onChange={(event) => setText(event.target.value)} aria-label="Regla" placeholder="La regla" />
      <input className={styles.search} value={flexible} onChange={(event) => setFlexible(event.target.value)} aria-label="Versión flexible" placeholder="Una versión más flexible" />
      <Button full disabled={!text.trim()} onClick={() => void add()}>Guardar regla</Button>
    </Screen>
  );
}

export function JarPage() {
  const navigate = useNavigate();
  const entries = (useEntries() ?? []).filter((entry) => entry.type === "achievement");
  const [picked, setPicked] = useState<string>("");
  return (
    <Screen>
      <BackButton onClick={() => navigate("/crecer")} />
      <h1 className={chrome.title}>Frasco de logros</h1>
      {entries.length === 0 ? <p className={chrome.lead}>Cuando guardes un logro pequeño, podrá salir de aquí.</p> : null}
      {picked ? <p className={chrome.title}>{picked}</p> : <p className={chrome.lead}>Agítalo cuando quieras recordar uno, en calma.</p>}
      <Button full disabled={entries.length === 0} onClick={() => {
        const entry = entries[Math.floor(Math.random() * entries.length)];
        const line = entry?.type === "achievement" ? entry.payload.lines[0]?.value : "";
        setPicked(line || "Un logro pequeño.");
      }}>Agitar</Button>
    </Screen>
  );
}

export function WorriesPage() {
  const navigate = useNavigate();
  const records = useRecords("worry") ?? [];
  return (
    <Screen>
      <BackButton onClick={() => navigate("/herramientas")} />
      <h1 className={chrome.title}>Preocupaciones aparcadas</h1>
      <Link to="/flujo/preocupacion" className={styles.choice}><strong>Aparcar una</strong><span>La dejas para un rato concreto.</span></Link>
      {records.map((record) => {
        const worry = record.payload as Omit<Worry, "id">;
        return (
          <section key={record.id} className={styles.choice}>
            <strong>{worry.text}</strong>
            <span>{worry.status === "parked" ? "Aparcada" : worry.status === "act" ? "Tiene un paso" : worry.status === "accept" ? "Toca aceptarla" : "Ya no hace falta"}</span>
          </section>
        );
      })}
    </Screen>
  );
}

export const safetyPractices = [
  ["No comprobar", "Pasar un rato sin estar pendiente de si tu pareja inicia el contacto."],
  ["Estar conmigo", "Disfrutar de algo a solas sin vigilar la relación."],
  ["Recibir cariño", "Aceptar el cariño sin analizar si ha surgido espontáneamente."],
  ["Tolerar la incertidumbre", "Aceptar que no siempre sabes qué piensa o siente otra persona."],
  ["Reconocer la seguridad", "Guardar un momento de conexión para releerlo en calma."],
  ["Pedir sin comprobar", "Expresar lo que necesitas sin convertir la respuesta en una prueba."],
] as const;
