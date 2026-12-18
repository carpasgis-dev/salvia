import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { emotionFamilies } from "../../content/emotions";
import { dailyQuestions } from "../../content/questions";
import { useSettings, useVault } from "../../data/hooks";
import { updateSettings } from "../../data/repository";
import { writeVault } from "../../data/vault";
import type { ThemeChoice } from "../../data/types";
import { Button, ButtonLink } from "../../ui/Button";
import { BackButton, Screen, chrome } from "../../ui/chrome";

const themes: { id: ThemeChoice; label: string }[] = [
  { id: "system", label: "Como el iPhone" },
  { id: "light", label: "Claro" },
  { id: "dark", label: "Noche" },
];

export function PersonalizarPage() {
  const navigate = useNavigate();
  const settings = useSettings();
  const vault = useVault();
  const [questions, setQuestions] = useState("");
  const [tag, setTag] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!vault || ready) return;
    setQuestions((vault.questions ?? dailyQuestions).join("\n"));
    setReady(true);
  }, [ready, vault]);

  async function saveQuestions() {
    if (!vault) return;
    const list = questions.split("\n").map((line) => line.trim()).filter(Boolean);
    const same = list.join("\n") === dailyQuestions.join("\n");
    await writeVault({ ...vault, questions: same ? null : list });
  }

  return (
    <Screen>
      <BackButton onClick={() => navigate("/ajustes")} />
      <h1 className={chrome.title}>Personalizar</h1>
      <p className={chrome.kicker}>Apariencia</p>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {themes.map((theme) => (
          <Button key={theme.id} variant={(settings?.theme ?? "system") === theme.id ? "primary" : "secondary"} onClick={() => void updateSettings({ theme: theme.id })}>
            {theme.label}
          </Button>
        ))}
      </div>
      <ButtonLink to="/ajustes/frases" variant="secondary" full>Frases de Acompáñame</ButtonLink>
      <p className={chrome.kicker}>Preguntas del día</p>
      <textarea className={chrome.paper} value={questions} onChange={(event) => setQuestions(event.target.value)} aria-label="Preguntas del día" />
      <Button full onClick={() => void saveQuestions()}>Guardar preguntas</Button>
      <p className={chrome.kicker}>Etiquetas</p>
      <p>{(vault?.tags ?? []).join(" · ") || "Todavía no hay etiquetas."}</p>
      <input className={chrome.field} value={tag} onChange={(event) => setTag(event.target.value)} aria-label="Nueva etiqueta" />
      <Button variant="secondary" full disabled={!tag.trim() || !vault} onClick={() => {
        if (!vault) return;
        const next = [...vault.tags, tag.trim()].slice(0, 40);
        void writeVault({ ...vault, tags: next });
        setTag("");
      }}>Añadir etiqueta</Button>
      <p className={chrome.kicker}>Emociones visibles</p>
      {emotionFamilies.map((family) => (
        <details key={family.id}>
          <summary>{family.name}</summary>
          {family.shades.map((shade) => {
            const hidden = vault?.hiddenEmotions.includes(shade.id) ?? false;
            return (
              <button key={shade.id} type="button" onClick={() => {
                if (!vault) return;
                const hiddenEmotions = hidden
                  ? vault.hiddenEmotions.filter((id) => id !== shade.id)
                  : [...vault.hiddenEmotions, shade.id];
                void writeVault({ ...vault, hiddenEmotions });
              }}>{hidden ? "Oculta" : "Visible"} · {shade.name}</button>
            );
          })}
        </details>
      ))}
    </Screen>
  );
}
