import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { formatDay } from "../../data/dates";
import { saveEntry } from "../../data/repository";
import type { FlowPayload } from "../../data/types";
import { keepScreenAwake } from "../../lib/device";
import { Button } from "../../ui/Button";
import { BackButton, NumberScale, Screen, chrome } from "../../ui/chrome";
import styles from "./Breathe.module.css";

const rhythms = [
  { id: "lenta", label: "Respiración lenta", cycle: "10s" },
  { id: "caja", label: "Caja 4-4-4-4", cycle: "16s" },
  { id: "suspiro", label: "Suspiro fisiológico", cycle: "8s" },
] as const;

export function BreathePage() {
  const navigate = useNavigate();
  const [rhythm, setRhythm] = useState<(typeof rhythms)[number]["id"]>("lenta");
  const [minutes, setMinutes] = useState<1 | 3 | 5>(3);
  const [running, setRunning] = useState(false);
  const [left, setLeft] = useState(0);
  const [before, setBefore] = useState<number | null>(null);
  const [after, setAfter] = useState<number | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setLeft((value) => {
        if (value <= 1) {
          setRunning(false);
          setDone(true);
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  useEffect(() => {
    if (!running) return;
    let lock: WakeLockSentinel | null = null;
    let cancelled = false;
    void keepScreenAwake().then((sentinel) => {
      if (cancelled) void sentinel?.release();
      else lock = sentinel;
    });
    return () => {
      cancelled = true;
      void lock?.release();
    };
  }, [running]);

  async function save() {
    const name = rhythms.find((item) => item.id === rhythm)?.label ?? "Respiración";
    const payload: FlowPayload = {
      flowId: "respirar",
      title: name,
      lines: [
        { label: "Ritmo", value: name },
        { label: "Minutos", value: String(minutes) },
        { label: "Antes", value: before === null ? "" : String(before) },
        { label: "Después", value: after === null ? "" : String(after) },
      ].filter((line) => line.value),
      answers: {
        ritmo: rhythm,
        minutos: minutes,
        ...(before === null ? {} : { antes: before }),
        ...(after === null ? {} : { despues: after }),
      },
    };
    const now = Date.now();
    await saveEntry({
      id: crypto.randomUUID(),
      type: "breath",
      date: formatDay(new Date()),
      createdAt: now,
      updatedAt: now,
      payload,
    });
    navigate("/hoy", { replace: true, state: { thanks: true } });
  }

  return (
    <Screen>
      <BackButton onClick={() => navigate(-1)} label="Salir" />
      <h1 className={chrome.title}>Respiración</h1>
      {!running && !done ? (
        <>
          <p className={chrome.lead}>¿Cómo estás antes de empezar? Si no quieres puntuarlo, sigue.</p>
          <NumberScale value={before} onChange={setBefore} label="Antes" />
          <div className={styles.choices}>
            {rhythms.map((item) => (
              <button key={item.id} type="button" className={rhythm === item.id ? styles.on : styles.off} onClick={() => setRhythm(item.id)}>
                {item.label}
              </button>
            ))}
          </div>
          <div className={styles.choices}>
            {[1, 3, 5].map((amount) => (
              <button key={amount} type="button" className={minutes === amount ? styles.on : styles.off} onClick={() => setMinutes(amount as 1 | 3 | 5)}>
                {amount} min
              </button>
            ))}
          </div>
          <Button full onClick={() => { setLeft(minutes * 60); setRunning(true); }}>Empezar</Button>
        </>
      ) : null}
      {running ? (
        <>
          <div className={styles.circle} data-rhythm={rhythm} aria-hidden />
          <p className={styles.time}>{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</p>
          <p className={chrome.lead}>Sigue el círculo. Puedes parar cuando quieras.</p>
          <Button variant="secondary" full onClick={() => { setRunning(false); setDone(true); }}>Parar</Button>
        </>
      ) : null}
      {done ? (
        <>
          <p className={chrome.lead}>¿Cómo estás ahora?</p>
          <NumberScale value={after} onChange={setAfter} label="Después" />
          <Button full onClick={() => void save()}>Guardar en el diario</Button>
        </>
      ) : null}
    </Screen>
  );
}
