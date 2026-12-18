import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BREATH_PHRASE_INDEX, defaultAccompanyPhrases } from "../../content/accompany";
import { useVault } from "../../data/hooks";
import { createEntry, saveEntry } from "../../data/repository";
import { keepScreenAwake } from "../../lib/device";
import { Button } from "../../ui/Button";
import { BackButton, Dots, NumberScale, Screen, chrome } from "../../ui/chrome";
import styles from "./Calma.module.css";

type Stage = "steps" | "after" | "later" | "leave";

export function AcompanamePage() {
  const navigate = useNavigate();
  const vault = useVault();
  const phrases =
    vault && vault.phrases.length === defaultAccompanyPhrases.length
      ? vault.phrases
      : defaultAccompanyPhrases;
  const [step, setStep] = useState(0);
  const [stage, setStage] = useState<Stage>("steps");
  const [after, setAfter] = useState<number | null>(null);
  const [left, setLeft] = useState(60);
  const breath = stage === "steps" && step === BREATH_PHRASE_INDEX;

  useEffect(() => {
    if (!breath) return;
    setLeft(60);
    const timeout = window.setInterval(() => {
      setLeft((value) => {
        if (value <= 1) {
          window.clearInterval(timeout);
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => window.clearInterval(timeout);
  }, [breath]);

  useEffect(() => {
    if (!breath) return;
    let lock: WakeLockSentinel | null = null;
    let cancelled = false;
    void keepScreenAwake().then((sentinel) => {
      if (cancelled) void sentinel?.release();
      else lock = sentinel;
    });
    return () => {
      cancelled = true;
      void lock?.release();
    };
  }, [breath]);

  async function finish() {
    await saveEntry(
      createEntry("accompany", {
        after,
        finished: true,
      }),
    );
    navigate("/hoy", { replace: true, state: { thanks: true } });
  }

  function requestLeave() {
    if (step === 0 && stage === "steps") {
      navigate("/calma");
      return;
    }
    setStage("leave");
  }

  if (vault === undefined) {
    return (
      <Screen>
        <p className={chrome.lead}>Un momento…</p>
      </Screen>
    );
  }

  return (
    <Screen>
      {stage === "steps" ? (
        <div className={styles.ritual}>
          <BackButton onClick={requestLeave} label="Salir" />
          <div className={styles.middle}>
            <Dots count={phrases.length} index={step} />
            {breath ? <div className={styles.circle} aria-hidden /> : null}
            <h1 className={styles.phrase}>{phrases[step]}</h1>
            {breath ? (
              <p className={styles.time}>{left === 0 ? "Cuando quieras." : `${left} s`}</p>
            ) : null}
          </div>
          <div className={styles.actions}>
            <Button
              full
              onClick={() => {
                if (step < phrases.length - 1) setStep((value) => value + 1);
                else setStage("after");
              }}
            >
              {step < phrases.length - 1 ? "Sigo" : "Terminar"}
            </Button>
          </div>
        </div>
      ) : null}

      {stage === "after" ? (
        <>
          <h1 className={chrome.title}>¿Cómo estás ahora?</h1>
          <p className={chrome.lead}>De 0 a 10. Si no quieres puntuarlo, también está bien.</p>
          <NumberScale value={after} onChange={setAfter} label="Cómo estás ahora" />
          <Button full onClick={() => void finish()}>
            Dejarlo aquí
          </Button>
          <Button variant="secondary" full onClick={() => setStage("later")}>
            Seguir con el protocolo
          </Button>
        </>
      ) : null}

      {stage === "later" ? (
        <>
          <h1 className={chrome.title}>Esa parte todavía no está aquí.</h1>
          <p className={chrome.lead}>
            Cuando esté, seguirá a este momento. Lo de hoy puede quedarse guardado.
          </p>
          <Button full onClick={() => void finish()}>
            Guardar y volver
          </Button>
        </>
      ) : null}

      {stage === "leave" ? (
        <>
          <h1 className={chrome.title}>Si sales ahora, no guardo este momento.</h1>
          <Button full onClick={() => setStage("steps")}>
            Seguir aquí
          </Button>
          <Button variant="secondary" full onClick={() => navigate("/calma")}>
            Salir
          </Button>
        </>
      ) : null}
    </Screen>
  );
}
