import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, ButtonLink } from "../../ui/Button";
import { BackButton, Screen, chrome } from "../../ui/chrome";
import styles from "./VolverAMi.module.css";

type Stage = "welcome" | "settle" | "notice" | "pause" | "return" | "done";

const stages: Stage[] = ["welcome", "settle", "notice", "pause", "return", "done"];

const nextStep: Record<Stage, Stage> = {
  welcome: "settle",
  settle: "notice",
  notice: "pause",
  pause: "return",
  return: "done",
  done: "welcome",
};

const previousStep: Partial<Record<Stage, Stage>> = {
  settle: "welcome",
  notice: "settle",
  pause: "notice",
  return: "pause",
  done: "return",
};

const smallActions = [
  "Beber un poco de agua",
  "Mover el cuerpo suavemente",
  "Salir un momento al aire",
  "Volver a una tarea sencilla",
  "Descansar sin exigirme",
];

export function VolverAMiPage() {
  const navigate = useNavigate();
  const [stage, setStage] = useState<Stage>("welcome");

  function back() {
    const previous = previousStep[stage];
    if (previous) setStage(previous);
    else navigate("/calma");
  }

  return (
    <Screen className={styles.screen}>
      <BackButton onClick={back} label={stage === "welcome" ? "Volver a calma" : "Atrás"} />

      {stage === "welcome" ? (
        <section className={styles.content}>
          <p className={chrome.kicker}>Una pausa breve</p>
          <h1 className={chrome.title}>Volver a mí</h1>
          <p className={chrome.lead}>
            No tienes que explicar lo que pasa ni resolverlo ahora. Vamos paso a paso.
          </p>
          <Button full onClick={() => setStage("settle")}>Empezar despacio</Button>
        </section>
      ) : null}

      {stage === "settle" ? (
        <section className={styles.content}>
          <p className={chrome.kicker}>Primero, el cuerpo</p>
          <div className={styles.breathCircle} aria-hidden="true" />
          <h1 className={chrome.title}>Busca una postura un poco más cómoda.</h1>
          <p className={chrome.lead}>
            Nota el apoyo de los pies o de la espalda. Deja que la respiración siga su propio ritmo.
            No necesitas cambiarla.
          </p>
          <Button full onClick={() => setStage("notice")}>Continuar</Button>
        </section>
      ) : null}

      {stage === "notice" ? (
        <section className={styles.content}>
          <p className={chrome.kicker}>Vuelve al lugar</p>
          <h1 className={chrome.title}>Mira a tu alrededor, sin prisa.</h1>
          <p className={chrome.lead}>
            Deja que tus ojos encuentren algo sencillo: una forma, un color o un punto de luz.
            Escucha también un sonido cercano.
          </p>
          <p className={styles.note}>No hay nada que hacer bien. Solo estar aquí un instante.</p>
          <Button full onClick={() => setStage("pause")}>Ya estoy aquí</Button>
        </section>
      ) : null}

      {stage === "pause" ? (
        <section className={styles.content}>
          <p className={chrome.kicker}>Puedes dejarlo para después</p>
          <h1 className={chrome.title}>No tienes que resolverlo en este momento.</h1>
          <p className={chrome.lead}>
            Si hay una conversación, una respuesta o una decisión pendiente, puedes darte un poco
            de espacio antes de actuar.
          </p>
          <div className={styles.reminder}>Puedo sentir esto y esperar antes de hacer nada.</div>
          <Button full onClick={() => setStage("return")}>De acuerdo, sigo con mi momento</Button>
        </section>
      ) : null}

      {stage === "return" ? (
        <section className={styles.content}>
          <p className={chrome.kicker}>Un gesto pequeño</p>
          <h1 className={chrome.title}>¿Qué te ayudaría ahora a volver a tu día?</h1>
          <p className={chrome.lead}>Elige algo amable y posible. También puedes no elegir nada.</p>
          <div className={styles.choices}>
            {smallActions.map((action) => (
              <button key={action} type="button" className={styles.choice} onClick={() => setStage("done")}>
                {action}
              </button>
            ))}
          </div>
          <Button variant="secondary" full onClick={() => setStage("done")}>No elegir por ahora</Button>
        </section>
      ) : null}

      {stage === "done" ? (
        <section className={styles.content}>
          <p className={chrome.kicker}>Por ahora, basta</p>
          <h1 className={chrome.title}>Puedes volver a tu momento.</h1>
          <p className={chrome.lead}>
            No hace falta comprobar si ya estás perfectamente. Puedes continuar con calma, aunque
            todavía quede algo de incomodidad.
          </p>
          <ButtonLink to="/hoy" full>Volver a Hoy</ButtonLink>
          <Button variant="ghost" full onClick={() => setStage("welcome")}>Quedarme un poco más</Button>
        </section>
      ) : null}
    </Screen>
  );
}
