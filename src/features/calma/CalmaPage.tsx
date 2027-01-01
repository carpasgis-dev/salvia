import { useNavigate } from "react-router-dom";
import { ButtonLink } from "../../ui/Button";
import { BackButton, Screen, chrome } from "../../ui/chrome";

export function CalmaPage() {
  const navigate = useNavigate();
  return (
    <Screen>
      <BackButton onClick={() => navigate("/hoy")} />
      <h1 className={chrome.title}>Necesito calma</h1>
      <p className={chrome.lead}>No tienes que elegir la herramienta perfecta.</p>
      <ButtonLink to="/calma/volver-a-mi" full>Volver a mí · una pausa breve</ButtonLink>
      <ButtonLink to="/calma/acompaname" variant="secondary" full>Acompáñame 2 minutos</ButtonLink>
      <ButtonLink to="/flujo/activacion" variant="ghost" full>Me he activado con mi relación</ButtonLink>
      <ButtonLink to="/flujo/exigencia" variant="secondary" full>Estoy siendo demasiado exigente</ButtonLink>
      <ButtonLink to="/calma/meditacion" variant="secondary" full>Una meditación corta</ButtonLink>
      <ButtonLink to="/respirar" variant="secondary" full>Respiración</ButtonLink>
      <ButtonLink to="/flujo/grounding" variant="secondary" full>Grounding 5-4-3-2-1</ButtonLink>
      <ButtonLink to="/ajustes/ayuda" variant="ghost" full>Ayuda profesional</ButtonLink>
    </Screen>
  );
}
