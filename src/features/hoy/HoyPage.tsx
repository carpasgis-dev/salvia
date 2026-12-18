import { useEffect, useState } from "react";
import { Settings } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { moodByValue } from "../../content/moods";
import { questionForDate } from "../../content/questions";
import { countThisWeek, formatDay, greeting, longDate, weekLine } from "../../data/dates";
import { useEntries, useSettings, useVault } from "../../data/hooks";
import { TodayHabits } from "../crecer/pages";
import { updateSettings } from "../../data/repository";
import { isInstalled } from "../../lib/device";
import { ButtonLink } from "../../ui/Button";
import { Card, Screen, chrome } from "../../ui/chrome";
import styles from "./Hoy.module.css";

export function HoyPage() {
  const entries = useEntries() ?? [];
  const settings = useSettings();
  const vault = useVault();
  const location = useLocation();
  const thanks = Boolean((location.state as { thanks?: boolean } | null)?.thanks);
  const [showThanks, setShowThanks] = useState(thanks);
  const today = formatDay(new Date());
  const checkins = entries.filter((entry) => entry.type === "checkin" && entry.date === today);
  const latest = checkins[0];
  const latestMood = latest?.type === "checkin" ? moodByValue(latest.payload.mood) : null;
  const question = questionForDate(new Date(), vault?.questions ?? undefined);
  const showInstall = Boolean(settings && !settings.installHintDismissed && !isInstalled());

  useEffect(() => {
    if (!thanks) return;
    setShowThanks(true);
    const timeout = window.setTimeout(() => setShowThanks(false), 6000);
    return () => window.clearTimeout(timeout);
  }, [thanks]);

  return (
    <Screen>
      <header className={styles.header}>
        <p className={styles.date}>{longDate(new Date())}</p>
        <Link to="/ajustes" className={styles.gear} aria-label="Ajustes">
          <Settings size={22} strokeWidth={1.5} />
        </Link>
      </header>
      <h1 className={styles.hello}>{greeting()}</h1>
      {showThanks ? (
        <p className={styles.thanks} role="status">
          Gracias por pararte a mirarlo.
        </p>
      ) : null}

      <Card>
        <h2 className={styles.question}>¿Cómo estás ahora mismo?</h2>
        <p className={styles.today}>
          {latestMood
            ? checkins.length > 1
              ? `Hoy te has parado ${checkins.length} veces. La última: ${latestMood.label}.`
              : `Hoy te has parado: ${latestMood.label}.`
            : "Treinta segundos bastan."}
        </p>
        <div style={{ height: 14 }} />
        <ButtonLink to="/hoy/check-in" full>
          {latestMood ? "Mirarlo otra vez" : "Hacer un check-in"}
        </ButtonLink>
      </Card>

      <Card>
        <p className={chrome.kicker}>Pregunta del día</p>
        <p className={styles.question}>{question}</p>
        <Link to="/diario/escribir" state={{ prompt: question }} className={styles.textLink}>
          Escribir sobre esto
        </Link>
      </Card>

      <Link to="/calma" className={styles.calma}>
        <strong>Necesito calma</strong>
        <span>Un momento, sin tener que decidir nada.</span>
      </Link>

      <Card>
        <p className={chrome.kicker}>Hoy</p>
        <TodayHabits />
      </Card>

      <p className={styles.week}>{weekLine(countThisWeek(entries))}</p>

      {showInstall ? (
        <Card className={styles.hint}>
          <p>
            Para tenerla en el iPhone, ábrela en Safari, pulsa Compartir y elige Añadir a pantalla
            de inicio. Desde ese icono funciona también sin conexión.
          </p>
          <button
            type="button"
            className={styles.textLink}
            onClick={() => void updateSettings({ installHintDismissed: true })}
          >
            Ahora no
          </button>
        </Card>
      ) : null}
    </Screen>
  );
}
