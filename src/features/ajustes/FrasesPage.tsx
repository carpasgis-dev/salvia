import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BREATH_PHRASE_INDEX, defaultAccompanyPhrases } from "../../content/accompany";
import { useVault } from "../../data/hooks";
import { writeVault } from "../../data/vault";
import { Button } from "../../ui/Button";
import { BackButton, Screen, chrome } from "../../ui/chrome";
import styles from "./Ajustes.module.css";

export function FrasesPage() {
  const navigate = useNavigate();
  const vault = useVault();
  const [phrases, setPhrases] = useState<string[]>([...defaultAccompanyPhrases]);
  const [message, setMessage] = useState("");
  const ready = phrases.every((phrase) => phrase.trim().length > 0);

  useEffect(() => {
    if (!vault || vault.phrases.length !== defaultAccompanyPhrases.length) return;
    setPhrases(vault.phrases);
  }, [vault]);

  async function save(next: string[]) {
    if (!vault) return;
    const cleaned = next.map((phrase) => phrase.trim());
    if (cleaned.some((phrase) => phrase.length === 0)) {
      setMessage("Cada frase necesita unas palabras.");
      return;
    }
    await writeVault({ ...vault, phrases: cleaned });
    setPhrases(cleaned);
    setMessage("Frases guardadas.");
  }

  return (
    <Screen>
      <BackButton onClick={() => navigate("/ajustes")} />
      <h1 className={chrome.title}>Frases de Acompáñame</h1>
      <p className={chrome.lead}>Escríbelas como te funcionen. La cuarta va con el círculo.</p>
      <div className={styles.phrases}>
        {phrases.map((phrase, index) => (
          <label key={index}>
            <textarea
              className={styles.phrase}
              value={phrase}
              maxLength={280}
              aria-label={
                index === BREATH_PHRASE_INDEX
                  ? "Frase del círculo de respiración"
                  : `Frase ${index + 1}`
              }
              onChange={(event) => {
                const next = [...phrases];
                next[index] = event.target.value;
                setPhrases(next);
              }}
            />
            {index === BREATH_PHRASE_INDEX ? (
              <span className={styles.note}>Esta frase acompaña al círculo de un minuto.</span>
            ) : null}
          </label>
        ))}
      </div>
      {message ? <p role="status">{message}</p> : null}
      <Button full disabled={!ready} onClick={() => void save(phrases)}>
        Guardar frases
      </Button>
      <Button variant="secondary" full onClick={() => void save([...defaultAccompanyPhrases])}>
        Volver a las de Salvia
      </Button>
    </Screen>
  );
}
