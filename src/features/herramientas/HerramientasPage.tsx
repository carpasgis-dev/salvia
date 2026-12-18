import { Link, useNavigate } from "react-router-dom";
import { BackButton, Screen, chrome } from "../../ui/chrome";
import styles from "../diario/Diario.module.css";

function Door({ to, title, detail }: { to: string; title: string; detail: string }) {
  return (
    <Link to={to} className={styles.choice}>
      <strong>{title}</strong>
      <span>{detail}</span>
    </Link>
  );
}

export function HerramientasPage() {
  return (
    <Screen>
      <h1 className={chrome.title}>Herramientas</h1>
      <p className={chrome.lead}>Tres puertas. Entras en una y ya está.</p>
      <Door to="/calma" title="Calmarme" detail="Si el cuerpo va rápido." />
      <Door to="/herramientas/pensar" title="Pensar con claridad" detail="Si la cabeza se adelanta." />
      <Door to="/herramientas/tratarme" title="Tratarme mejor" detail="Si te estás tratando mal." />
    </Screen>
  );
}

export function PensarPage() {
  const navigate = useNavigate();
  return (
    <Screen>
      <BackButton onClick={() => navigate("/herramientas")} />
      <h1 className={chrome.title}>Pensar con claridad</h1>
      <Door to="/flujo/pensamiento" title="Registro de pensamiento" detail="Situación, pensamiento y otra mirada." />
      <Door to="/flujo/hechos" title="Hechos o interpretaciones" detail="Separar lo que pasó de lo que imaginas." />
      <Door to="/flujo/creencia" title="Trabajar una creencia" detail="Bajar hasta lo que hay debajo." />
    </Screen>
  );
}

export function TratarmePage() {
  const navigate = useNavigate();
  return (
    <Screen>
      <BackButton onClick={() => navigate("/herramientas")} />
      <h1 className={chrome.title}>Tratarme mejor</h1>
      <Door to="/flujo/compasion" title="Pausa de autocompasión" detail="La voz con la que tratarías a alguien querido." />
      <Door to="/flujo/preocupacion" title="Aparcar una preocupación" detail="La dejas para un rato concreto." />
      <Door to="/preocupaciones" title="Preocupaciones aparcadas" detail="Lo que dejaste para más tarde." />
    </Screen>
  );
}
