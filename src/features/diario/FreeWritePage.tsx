import { useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { writingPrompts } from "../../content/questions";
import { useEntry } from "../../data/hooks";
import { createEntry, saveEntry } from "../../data/repository";
import { Button } from "../../ui/Button";
import { BackButton, Screen, chrome } from "../../ui/chrome";
import styles from "./Diario.module.css";

export function FreeWritePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const id = params.get("id") ?? undefined;
  const existing = useEntry(id);
  const prompt = (location.state as { prompt?: string } | null)?.prompt;
  const starter = !id && prompt ? `${prompt}\n\n` : "";
  const [text, setText] = useState(starter);
  const [saved, setSaved] = useState(starter);
  const [hydrated, setHydrated] = useState(!id);
  const [hint, setHint] = useState("");
  const [confirmLeave, setConfirmLeave] = useState(false);

  useEffect(() => {
    if (!id || hydrated || !existing || existing.type !== "freewrite") return;
    setText(existing.payload.text);
    setSaved(existing.payload.text);
    setHydrated(true);
  }, [existing, hydrated, id]);

  if (id) {
    const missing = existing === null || (existing !== undefined && existing.type !== "freewrite");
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

  function addPrompt(next: string) {
    setText((current) => {
      if (current.includes(next)) return current;
      const gap = current.trim().length === 0 ? "" : "\n\n";
      return `${current}${gap}${next}\n`;
    });
  }

  async function save() {
    const trimmed = text.trim();
    if (!trimmed) {
      setHint("Si quieres guardarla, escribe unas palabras.");
      return;
    }
    if (existing && existing.type === "freewrite") {
      await saveEntry({
        ...existing,
        payload: { text: trimmed },
        updatedAt: Date.now(),
      });
      navigate(`/diario/${existing.id}`, { replace: true });
      return;
    }
    const entry = createEntry("freewrite", { text: trimmed });
    await saveEntry(entry);
    navigate(`/diario/${entry.id}`, { replace: true });
  }

  function back() {
    if (text !== saved) {
      setConfirmLeave(true);
      return;
    }
    navigate(-1);
  }

  if (confirmLeave) {
    return (
      <Screen>
        <h1 className={chrome.title}>¿Sales sin guardar?</h1>
        <Button full onClick={() => setConfirmLeave(false)}>
          Seguir escribiendo
        </Button>
        <Button variant="secondary" full onClick={() => navigate("/diario")}>
          Salir sin guardar
        </Button>
      </Screen>
    );
  }

  return (
    <Screen>
      <BackButton onClick={back} label="Cerrar" />
      <h1 className={chrome.title}>Escritura libre</h1>
      <div className={styles.prompts}>
        {writingPrompts.map((item) => (
          <button key={item} type="button" className={styles.chip} onClick={() => addPrompt(item)}>
            {item}
          </button>
        ))}
      </div>
      <textarea
        className={chrome.paper}
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          if (hint) setHint("");
        }}
        aria-label="Escritura libre"
        placeholder="Lo que quieras dejar aquí."
      />
      {hint ? (
        <p className={chrome.lead} role="status">
          {hint}
        </p>
      ) : null}
      <Button full onClick={() => void save()}>
        Guardar
      </Button>
    </Screen>
  );
}
