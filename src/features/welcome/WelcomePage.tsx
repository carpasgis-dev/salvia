import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { updateSettings } from "../../data/repository";
import { askToPersist } from "../../lib/device";
import { Button } from "../../ui/Button";
import { Dots, Screen, chrome } from "../../ui/chrome";
import { SageLeaf } from "../../ui/SageLeaf";
import styles from "./Welcome.module.css";

const steps = [
  {
    title: "Tus palabras se quedan aquí.",
    body: "No hay cuenta, ni servidor, ni anuncios. Salvia no envía lo que escribes a ningún sitio.",
  },
  {
    title: "Un momento, o el tiempo que quieras.",
    body: "Un check-in breve cuando no hay tiempo. Una página en blanco cuando quieras mirarlo con más calma.",
  },
  {
    title: "Para que no se pierdan.",
    body: "Voy a pedirle a este iPhone que conserve Salvia aunque falte espacio. Luego se abre sola.",
  },
];

export function WelcomePage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [pending, setPending] = useState(false);
  const current = steps[step];

  async function finish() {
    setPending(true);
    await askToPersist();
    await updateSettings({ onboarded: true });
    navigate("/hoy", { replace: true });
  }

  return (
    <Screen className={styles.page}>
      <div className={styles.hero}>
        <SageLeaf />
        <p className={styles.name}>Salvia</p>
        <h1 className={chrome.title}>{current.title}</h1>
        <p className={styles.body}>{current.body}</p>
      </div>
      <div className={styles.footer}>
        <Dots count={steps.length} index={step} />
        <Button
          full
          disabled={pending}
          onClick={() => {
            if (step === steps.length - 1) void finish();
            else setStep((value) => value + 1);
          }}
        >
          {step === steps.length - 1 ? "Entrar" : "Sigo"}
        </Button>
      </div>
    </Screen>
  );
}
