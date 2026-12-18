import { useNavigate } from "react-router-dom";
import { BackButton, Screen, chrome } from "../../ui/chrome";

export function SeguridadPage() {
  const navigate = useNavigate();
  return (
    <Screen>
      <BackButton onClick={() => navigate("/ajustes")} />
      <h1 className={chrome.title}>Seguridad</h1>
      <p className={chrome.lead}>
        Salvia se abre al entrar. No hay contraseña. Lo que escribes se queda en este iPhone, y
        quien use el móvil desbloqueado puede leerlo.
      </p>
    </Screen>
  );
}
