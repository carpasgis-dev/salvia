import { Link, useNavigate } from "react-router-dom";
import { BackButton, Screen, chrome } from "../../ui/chrome";
import { safetyPractices } from "./pages";
import styles from "../diario/Diario.module.css";

function Door({ to, title, detail, state }: { to: string; title: string; detail: string; state?: unknown }) {
  return (
    <Link to={to} state={state} className={styles.choice}>
      <strong>{title}</strong>
      <span>{detail}</span>
    </Link>
  );
}

export function CrecerPage() {
  return (
    <Screen>
      <h1 className={chrome.title}>Crecer</h1>
      <p className={chrome.lead}>Poco a la vista. El resto, cuando lo pidas.</p>
      <Door to="/crecer/habitos" title="Hábitos" detail="Días cumplidos, sin racha." />
      <Door to="/crecer/importa" title="Lo que me importa" detail="Objetivos, valores y el frasco." />
      <Door to="/flujo/limites" title="Límites" detail="Qué pasó, qué sientes y qué pides." />
      <Door to="/crecer/flexibilidad" title="Flexibilidad" detail="Cuando la exigencia aprieta." />
      <Door to="/crecer/segura" title="Sentirme segura" detail="Prácticas pequeñas, de una en una." />
    </Screen>
  );
}

export function ImportaPage() {
  const navigate = useNavigate();
  return (
    <Screen>
      <BackButton onClick={() => navigate("/crecer")} />
      <h1 className={chrome.title}>Lo que me importa</h1>
      <Door to="/crecer/objetivos" title="Objetivos" detail="Un porqué y un paso pequeño." />
      <Door to="/crecer/valores" title="Valores" detail="Lo que importa y lo que vives." />
      <Door to="/crecer/frasco" title="Frasco de logros" detail="Uno al azar, en calma." />
    </Screen>
  );
}

export function FlexPage() {
  const navigate = useNavigate();
  return (
    <Screen>
      <BackButton onClick={() => navigate("/crecer")} />
      <h1 className={chrome.title}>Flexibilidad</h1>
      <p className={chrome.lead}>Empieza por el protocolo si la exigencia ya está aquí.</p>
      <Door to="/flujo/exigencia" title="El protocolo" detail="Para este momento." />
      <Door to="/flujo/quiero" title="¿Quiero o debería?" detail="Separar el deseo de la orden." />
      <Door to="/flujo/suficiente" title="Suficientemente bien" detail="Parar antes de que sea perfecto." />
      <Door to="/crecer/reglas" title="Mis reglas internas" detail="La versión rígida y una más flexible." />
      <Door to="/flujo/experimento" title="Un experimento" detail="Predecir, probar y ver qué ha pasado." />
      <Door to="/flujo/juez" title="El juez interior" detail="La voz que no deja pasar nada." />
      <Door to="/flujo/manera" title="Mi manera no es la única" detail="Si hay daño, el camino es el límite." />
      <Door to="/flujo/inesperado" title="Un día que no sale como esperabas" detail="Rehacer el plan sin castigarte." />
    </Screen>
  );
}

export function SeguraPage() {
  const navigate = useNavigate();
  return (
    <Screen>
      <BackButton onClick={() => navigate("/crecer")} />
      <h1 className={chrome.title}>Sentirme segura</h1>
      <p className={chrome.lead}>Elige una. No hace falta hacerlas todas.</p>
      {safetyPractices.map(([title, detail]) => (
        <Door key={title} to="/flujo/experimento" title={title} detail={detail} state={{ seed: { plantilla: title } }} />
      ))}
      <Door to="/flujo/segura" title="Un momento de seguridad" detail="Si quieres guardarlo para releerlo." />
    </Screen>
  );
}
