import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import type { MoodValue } from "../../content/moods";
import { moods } from "../../content/moods";
import { useEntry, useVault } from "../../data/hooks";
import { createEntry, saveEntry } from "../../data/repository";
import type { EmotionSelection } from "../../data/types";
import { Button } from "../../ui/Button";
import { BackButton, Screen, chrome } from "../../ui/chrome";
import { EmotionPicker } from "../../ui/EmotionPicker";
import styles from "./CheckIn.module.css";

export function CheckInPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const id = params.get("id") ?? undefined;
  const existing = useEntry(id);
  const vault = useVault();
  const [step, setStep] = useState(0);
  const [mood, setMood] = useState<MoodValue | null>(null);
  const [emotions, setEmotions] = useState<EmotionSelection[]>([]);
  const [note, setNote] = useState("");
  const [hydrated, setHydrated] = useState(!id);

  useEffect(() => {
    if (!id || hydrated || !existing || existing.type !== "checkin") return;
    setMood(existing.payload.mood);
    setEmotions(existing.payload.emotions);
    setNote(existing.payload.note);
    setHydrated(true);
  }, [existing, hydrated, id]);

  if (id) {
    const missing = existing === null || (existing !== undefined && existing.type !== "checkin");
    if (missing) {
      return (
        <Screen>
          <BackButton onClick={() => navigate("/diario")} />
          <h1 className={chrome.title}>No encuentro esta entrada.</h1>
        </Screen>
      );
    }
    if (existing === undefined || !hydrated) {
      return (
        <Screen>
          <p className={chrome.lead}>Un momento…</p>
        </Screen>
      );
    }
  }

  async function save(nextNote: string) {
    if (!mood) return;
    const payload = { mood, emotions, note: nextNote.trim() };
    if (existing && existing.type === "checkin") {
      await saveEntry({
        ...existing,
        payload,
        updatedAt: Date.now(),
      });
    } else {
      await saveEntry(createEntry("checkin", payload));
    }
    navigate("/hoy", { replace: true, state: { thanks: true } });
  }

  function back() {
    if (step === 0) {
      navigate(-1);
      return;
    }
    setStep((value) => value - 1);
  }

  return (
    <Screen>
      <BackButton onClick={back} label={step === 0 ? "Salir" : "Atrás"} />
      {step === 0 ? (
        <>
          <h1 className={chrome.title}>¿Cómo estás ahora mismo?</h1>
          <div className={styles.moods} role="radiogroup" aria-label="Cómo estás">
            {moods.map((item) => {
              const selected = mood === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  className={selected ? styles.moodOn : styles.mood}
                  onClick={() => {
                    setMood(item.value);
                    setStep(1);
                  }}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </>
      ) : null}

      {step === 1 ? (
        <>
          <h1 className={chrome.title}>¿Qué hay ahora?</h1>
          <p className={styles.help}>Hasta tres. Si no quieres elegir, puedes guardarlo así.</p>
          <EmotionPicker selected={emotions} onChange={setEmotions} hidden={vault?.hiddenEmotions} />
          <Button full onClick={() => void save(note)}>
            Guardar así
          </Button>
          <Button variant="secondary" full onClick={() => setStep(2)}>
            Añadir una nota
          </Button>
        </>
      ) : null}

      {step === 2 ? (
        <>
          <h1 className={chrome.title}>Si te apetece, una frase.</h1>
          <textarea
            className={styles.note}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            maxLength={4000}
            aria-label="Nota"
          />
          <Button full onClick={() => void save(note)}>
            Guardar
          </Button>
        </>
      ) : null}
    </Screen>
  );
}
