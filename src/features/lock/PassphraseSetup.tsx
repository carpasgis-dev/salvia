import { useState } from "react";
import { makeRecoveryKey, passphraseReady } from "../../crypto/codec";
import { enableEncryption } from "../../data/repository";
import { Button } from "../../ui/Button";
import { Screen, chrome } from "../../ui/chrome";
import { SageLeaf } from "../../ui/SageLeaf";
import styles from "./Lock.module.css";

export function PassphraseSetup({
  intro,
  onFinished,
}: {
  intro?: boolean;
  onFinished: () => void;
}) {
  const [phrase, setPhrase] = useState("");
  const [recovery, setRecovery] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, setPending] = useState(false);
  const [hint, setHint] = useState("");

  async function finish() {
    if (!recovery || !saved) return;
    setPending(true);
    await enableEncryption(phrase, recovery);
    onFinished();
  }

  if (!recovery) {
    return (
      <Screen className={styles.page}>
        {intro ? <SageLeaf /> : null}
        <h1 className={chrome.title}>Una contraseña que solo tú sabes.</h1>
        <p className={chrome.lead}>
          Al menos 8 caracteres. Sin esta contraseña, lo que escribes no se puede leer. Ni desde
          Salvia, ni desde una copia.
        </p>
        <input
          className={styles.secret}
          value={phrase}
          onChange={(event) => setPhrase(event.target.value)}
          type="password"
          autoComplete="new-password"
          autoCapitalize="none"
          aria-label="Contraseña"
          placeholder="Tu contraseña"
        />
        {hint ? <p role="status">{hint}</p> : null}
        <Button
          full
          onClick={() => {
            if (!passphraseReady(phrase)) {
              setHint("Hacen falta al menos 8 caracteres.");
              return;
            }
            setHint("");
            setRecovery(makeRecoveryKey());
          }}
        >
          Crear la contraseña
        </Button>
      </Screen>
    );
  }

  return (
    <Screen className={styles.page}>
      <h1 className={chrome.title}>Apunta esta clave en un papel.</h1>
      <p className={chrome.lead}>
        Si olvidas la contraseña, esta clave es la única forma de volver a entrar. No se puede
        recuperar después.
      </p>
      <p className={styles.recovery}>{recovery}</p>
      <label className={styles.check}>
        <input type="checkbox" checked={saved} onChange={(event) => setSaved(event.target.checked)} />
        <span>La he apuntado fuera del teléfono.</span>
      </label>
      <Button full disabled={!saved || pending} onClick={() => void finish()}>
        {pending ? "Guardando…" : "Entrar"}
      </Button>
    </Screen>
  );
}
