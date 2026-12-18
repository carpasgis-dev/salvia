import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { dayLabel, formatDay } from "../../data/dates";
import { useEntries } from "../../data/hooks";
import { portableEntry } from "../../data/photos";
import { downloadJson } from "../../data/repository";
import { entrySnippet, entryTypeLabel } from "../../data/present";
import { Button } from "../../ui/Button";
import { BackButton, Screen, chrome } from "../../ui/chrome";

export function CompartirPage() {
  const navigate = useNavigate();
  const entries = useEntries() ?? [];
  const [picked, setPicked] = useState<string[]>([]);

  async function download() {
    const chosen = entries.filter((entry) => picked.includes(entry.id));
    downloadJson(`salvia-para-ensenar-${formatDay(new Date())}.json`, {
      app: "salvia",
      note: "Copia legible de entradas elegidas. Quien abra el archivo podrá leerlas.",
      entries: await Promise.all(chosen.map(portableEntry)),
    });
  }

  return (
    <Screen>
      <BackButton onClick={() => navigate("/ajustes/datos")} />
      <h1 className={chrome.title}>Para enseñar</h1>
      <p className={chrome.lead}>Elige entradas concretas. Quien abra el archivo podrá leerlas. Es para quien te acompaña, no para guardarlo en cualquier sitio.</p>
      {entries.slice(0, 40).map((entry) => (
        <label key={entry.id} style={{ display: "flex", gap: 12, minHeight: 44, alignItems: "center" }}>
          <input
            type="checkbox"
            checked={picked.includes(entry.id)}
            onChange={() => setPicked((current) => current.includes(entry.id) ? current.filter((id) => id !== entry.id) : [...current, entry.id])}
          />
          <span>{dayLabel(entry.date)} · {entryTypeLabel[entry.type]} · {entrySnippet(entry)}</span>
        </label>
      ))}
      <Button full disabled={picked.length === 0} onClick={() => void download()}>Descargar las elegidas</Button>
    </Screen>
  );
}
