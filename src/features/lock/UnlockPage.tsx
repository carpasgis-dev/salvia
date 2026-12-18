import { useState } from "react";
import { tryRecovery, tryUnlock, updateSettings } from "../../data/repository";
import { useSettings } from "../../data/hooks";
import { Button } from "../../ui/Button";
import { Screen, chrome } from "../../ui/chrome";
import { SageLeaf } from "../../ui/SageLeaf";
import styles from "./Lock.module.css";

export function UnlockPage() {
  const settings = useSettings();
  const [phrase, setPhrase] = useState("");
  const [recovery, setRecovery] = useState(false);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function submit() {
    setPending(true);
    const opened = recovery ? await tryRecovery(phrase) : await tryUnlock(phrase);
    setPending(false);
    if (!opened) {
      setMessage(recovery ? "Esa clave no abre Salvia." : "Esa contraseña no abre Salvia.");
      return;
    }
    if (settings && !settings.onboarded) await updateSettings({ onboarded: true });
  }

  return (
    <Screen className={styles.page}>
      <SageLeaf />
      <p className={chrome.kicker}>Salvia</p>
      <h1 className={chrome.title}>{recovery ? "Clave de recuperación" : "Hola de nuevo."}</h1>
      <p className={chrome.lead}>
        {recovery
          ? "Escribe la clave que apuntaste en un papel."
          : "Tu contraseña abre el diario en este iPhone."}
      </p>
      <input
        className={styles.secret}
        value={phrase}
        onChange={(event) => setPhrase(event.target.value)}
        type={recovery ? "text" : "password"}
        autoComplete="off"
        autoCapitalize="none"
        aria-label={recovery ? "Clave de recuperación" : "Contraseña"}
        onKeyDown={(event) => {
          if (event.key === "Enter") void submit();
        }}
      />
      {message ? <p role="status">{message}</p> : null}
      <Button full disabled={pending || phrase.trim().length === 0} onClick={() => void submit()}>
        {pending ? "Un momento…" : "Entrar"}
      </Button>
      <Button
        variant="ghost"
        full
        onClick={() => {
          setRecovery((value) => !value);
          setMessage("");
          setPhrase("");
        }}
      >
        {recovery ? "Usar la contraseña" : "Usar la clave de recuperación"}
      </Button>
    </Screen>
  );
}
