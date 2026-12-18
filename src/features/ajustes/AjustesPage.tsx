import { ChevronRight } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { BackButton, Screen, chrome } from "../../ui/chrome";
import styles from "./Ajustes.module.css";

const items = [
  {
    to: "/ajustes/seguridad",
    title: "Seguridad",
    detail: "Se abre al entrar",
  },
  {
    to: "/ajustes/personalizar",
    title: "Personalizar",
    detail: "Noche, preguntas, etiquetas y emociones",
  },
  {
    to: "/ajustes/ayuda",
    title: "Ayuda profesional",
    detail: "112, 024 y tus contactos",
  },
  {
    to: "/ajustes/datos",
    title: "Datos",
    detail: "Exportar, importar o borrar",
  },
  {
    to: "/ajustes/frases",
    title: "Frases de Acompáñame",
    detail: "Las que te sirven a ti",
  },
  {
    to: "/ajustes/sobre",
    title: "Sobre Salvia",
    detail: "Privacidad y de dónde viene",
  },
];

export function AjustesPage() {
  const navigate = useNavigate();
  return (
    <Screen>
      <BackButton onClick={() => navigate("/hoy")} />
      <h1 className={chrome.title}>Ajustes</h1>
      <nav className={styles.menu} aria-label="Ajustes">
        {items.map((item) => (
          <Link key={item.to} to={item.to} className={styles.item}>
            <span className={styles.copy}>
              <strong>{item.title}</strong>
              <span>{item.detail}</span>
            </span>
            <ChevronRight size={20} strokeWidth={1.5} aria-hidden />
          </Link>
        ))}
      </nav>
    </Screen>
  );
}
