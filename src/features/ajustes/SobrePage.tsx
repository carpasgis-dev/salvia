import { useNavigate } from "react-router-dom";
import { BackButton, Screen, chrome } from "../../ui/chrome";
import { SageLeaf } from "../../ui/SageLeaf";

export function SobrePage() {
  const navigate = useNavigate();
  return (
    <Screen>
      <BackButton onClick={() => navigate("/ajustes")} />
      <SageLeaf />
      <h1 className={chrome.title}>Sobre Salvia</h1>
      <p>Un lugar tranquilo para entenderte.</p>
      <p>
        Lo que escribes se queda en este iPhone. No hay cuenta, ni contraseña, ni servidor, y la app
        no habla con ningún otro sitio. Quien use el móvil desbloqueado puede abrir Salvia.
      </p>
      <p>
        Salvia acompaña. No diagnostica, no puntúa y no sustituye a un profesional. El check-in
        pone nombre a cómo estás. Acompáñame baja el ritmo del cuerpo antes de pensar.
      </p>
      <p>
        Para instalarla: ábrela en Safari, pulsa Compartir y elige Añadir a pantalla de inicio.
        Úsala desde ese icono, también en modo avión. Si borras el icono, puedes perder lo
        escrito: conviene descargar una copia de vez en cuando.
      </p>
    </Screen>
  );
}
