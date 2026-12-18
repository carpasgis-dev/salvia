import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { writingPrompts } from "../../content/questions";
import { useEntry } from "../../data/hooks";
import { MAX_PHOTOS, photoFromFile } from "../../data/photos";
import { createEntry, saveEntry } from "../../data/repository";
import type { JournalPhoto } from "../../data/types";
import { Button } from "../../ui/Button";
import { BackButton, Screen, chrome } from "../../ui/chrome";
import styles from "./Diario.module.css";
import { PhotoFrames } from "./Photos";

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
  const [photos, setPhotos] = useState<JournalPhoto[]>([]);
  const [savedPhotos, setSavedPhotos] = useState("");
  const [hydrated, setHydrated] = useState(!id);
  const [hint, setHint] = useState("");
  const [confirmLeave, setConfirmLeave] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const photoKey = photos.map((photo) => photo.id).join(",");

  useEffect(() => {
    if (!id || hydrated || !existing || existing.type !== "freewrite") return;
    const current = existing.payload.photos ?? [];
    setText(existing.payload.text);
    setSaved(existing.payload.text);
    setPhotos(current);
    setSavedPhotos(current.map((photo) => photo.id).join(","));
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

  async function addFiles(list: FileList | null) {
    const chosen = list ? [...list] : [];
    if (fileRef.current) fileRef.current.value = "";
    if (!chosen.length) return;
    const room = MAX_PHOTOS - photos.length;
    if (room <= 0) {
      setHint("Con seis fotos basta.");
      return;
    }
    const incoming = chosen.slice(0, room);
    const next: JournalPhoto[] = [];
    let failed = false;
    for (const file of incoming) {
      try {
        next.push(await photoFromFile(file));
      } catch {
        failed = true;
      }
    }
    if (next.length) setPhotos((current) => [...current, ...next].slice(0, MAX_PHOTOS));
    if (failed) setHint("Alguna foto no la he podido leer.");
    else if (chosen.length > room) setHint("Con seis fotos basta.");
    else setHint("");
  }

  async function save() {
    const trimmed = text.trim();
    if (!trimmed && photos.length === 0) {
      setHint("Si quieres guardarla, escribe unas palabras o añade una foto.");
      return;
    }
    const payload = {
      text: trimmed,
      tags: existing && existing.type === "freewrite" ? existing.payload.tags : undefined,
      photos: photos.length > 0 ? photos : undefined,
    };
    if (existing && existing.type === "freewrite") {
      await saveEntry({ ...existing, payload, updatedAt: Date.now() });
      navigate(`/diario/${existing.id}`, { replace: true });
      return;
    }
    const entry = createEntry("freewrite", payload);
    await saveEntry(entry);
    navigate(`/diario/${entry.id}`, { replace: true });
  }

  function back() {
    if (text !== saved || photoKey !== savedPhotos) {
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
      <PhotoFrames
        photos={photos}
        layout="strip"
        onRemove={(photoId) => {
          setPhotos((current) => current.filter((photo) => photo.id !== photoId));
          if (hint) setHint("");
        }}
      />
      {photos.length < MAX_PHOTOS ? (
        <Button variant="secondary" full onClick={() => fileRef.current?.click()}>
          Añadir una foto
        </Button>
      ) : null}
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        aria-label="Elegir fotos"
        onChange={(event) => void addFiles(event.target.files)}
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
