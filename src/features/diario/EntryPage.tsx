import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { flows } from "../../content/flows";
import { findEmotion } from "../../content/emotions";
import { moodByValue } from "../../content/moods";
import { clockTime, dayLabel } from "../../data/dates";
import { useEntry } from "../../data/hooks";
import { entryTypeLabel } from "../../data/present";
import { removeEntry, saveEntry } from "../../data/repository";
import { Button, ButtonLink } from "../../ui/Button";
import { BackButton, NumberScale, Screen, chrome } from "../../ui/chrome";
import styles from "./Diario.module.css";
import { PhotoFrames } from "./Photos";

export function EntryPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const entry = useEntry(id);
  const [confirm, setConfirm] = useState(false);

  if (entry === undefined) {
    return (
      <Screen>
        <p className={chrome.lead}>Un momento…</p>
      </Screen>
    );
  }

  if (entry === null) {
    return (
      <Screen>
        <BackButton onClick={() => navigate("/diario")} />
        <h1 className={chrome.title}>No encuentro esta entrada.</h1>
      </Screen>
    );
  }

  async function erase() {
    if (!entry) return;
    await removeEntry(entry.id);
    navigate("/diario", { replace: true });
  }

  return (
    <Screen>
      <BackButton onClick={() => navigate("/diario")} />
      <p className={styles.meta}>
        {entryTypeLabel[entry.type]} · {dayLabel(entry.date)} · {clockTime(entry.createdAt)}
      </p>

      {entry.type === "checkin" ? (
        <>
          <h1 className={chrome.title}>{moodByValue(entry.payload.mood)?.label}</h1>
          {entry.payload.emotions.length > 0 ? (
            <div>
              {entry.payload.emotions.map((emotion) => (
                <p key={emotion.id} className={styles.emotion}>
                  <span>{findEmotion(emotion.id)?.shade.name ?? "Emoción"}</span>
                  <span>{emotion.intensity}</span>
                </p>
              ))}
            </div>
          ) : null}
          {entry.payload.note ? <p className={styles.prose}>{entry.payload.note}</p> : null}
          <ButtonLink to={`/hoy/check-in?id=${entry.id}`} variant="secondary" full>
            Editar
          </ButtonLink>
        </>
      ) : null}

      {entry.type === "freewrite" ? (
        <>
          <h1 className={chrome.title}>Escritura</h1>
          {entry.payload.text ? <p className={styles.prose}>{entry.payload.text}</p> : null}
          <PhotoFrames photos={entry.payload.photos} layout="stack" />
          <ButtonLink to={`/diario/escribir?id=${entry.id}`} variant="secondary" full>
            Editar
          </ButtonLink>
        </>
      ) : null}

      {entry.type === "accompany" ? (
        <>
          <h1 className={chrome.title}>Acompáñame</h1>
          <p className={chrome.lead}>Te quedaste un momento con lo que sentías.</p>
          <p className={styles.meta}>¿Cómo estabas al terminar?</p>
          <NumberScale
            value={entry.payload.after}
            label="Cómo estabas al terminar"
            onChange={(value) => {
              void saveEntry({
                ...entry,
                payload: { ...entry.payload, after: value },
                updatedAt: Date.now(),
              });
            }}
          />
        </>
      ) : null}

      {"lines" in entry.payload ? (
        <>
          <h1 className={chrome.title}>{entry.payload.title}</h1>
          {entry.payload.lines.map((line) => (
            <p key={`${line.label}-${line.value}`} className={styles.prose}>
              <strong>{line.label} </strong>
              {line.value}
            </p>
          ))}
          {flows[entry.payload.flowId] ? (
            <ButtonLink to={`/flujo/${entry.payload.flowId}?id=${entry.id}`} variant="secondary" full>
              Editar
            </ButtonLink>
          ) : null}
        </>
      ) : null}

      {confirm ? (
        <>
          <h2 className={chrome.title}>¿La borro?</h2>
          <p className={chrome.lead}>No se puede deshacer.</p>
          <Button full onClick={() => setConfirm(false)}>
            Dejarla
          </Button>
          <Button variant="secondary" full onClick={() => void erase()}>
            Borrar
          </Button>
        </>
      ) : (
        <Button variant="ghost" full onClick={() => setConfirm(true)}>
          Borrar
        </Button>
      )}
    </Screen>
  );
}
