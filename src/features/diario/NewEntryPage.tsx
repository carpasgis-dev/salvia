import { Link, useNavigate } from "react-router-dom";
import { BackButton, Screen, chrome } from "../../ui/chrome";
import styles from "./Diario.module.css";

const choices = [
  ["/hoy/check-in", "Check-in", "Cómo estás, en un momento."],
  ["/diario/escribir", "Escritura libre", "Una página en blanco, con preguntas si las quieres."],
  ["/flujo/gratitud", "Gratitud", "Tres cosas que han estado bien."],
  ["/flujo/logro", "Un logro", "También vale uno pequeño."],
  ["/flujo/pensamiento", "Registro de pensamiento", "Situación, pensamiento y otra mirada."],
  ["/flujo/semana", "Resumen de la semana", "Una mirada corta, sin nota."],
] as const;

export function NewEntryPage() {
  const navigate = useNavigate();
  return (
    <Screen>
      <BackButton onClick={() => navigate("/diario")} />
      <h1 className={chrome.title}>Nueva entrada</h1>
      {choices.map(([href, title, detail]) => (
        <Link key={href} to={href} className={styles.choice}>
          <strong>{title}</strong>
          <span>{detail}</span>
        </Link>
      ))}
    </Screen>
  );
}
