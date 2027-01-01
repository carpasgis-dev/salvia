import { useEffect } from "react";
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { useSettings } from "../data/hooks";
import { ThemeWatch } from "../features/lock/LockWatch";
import { AjustesPage } from "../features/ajustes/AjustesPage";
import { AyudaPage } from "../features/ajustes/AyudaPage";
import { CompartirPage } from "../features/ajustes/CompartirPage";
import { DatosPage } from "../features/ajustes/DatosPage";
import { FrasesPage } from "../features/ajustes/FrasesPage";
import { PersonalizarPage } from "../features/ajustes/PersonalizarPage";
import { SeguridadPage } from "../features/ajustes/SeguridadPage";
import { SobrePage } from "../features/ajustes/SobrePage";
import { BreathePage } from "../features/breathe/BreathePage";
import { AcompanamePage } from "../features/calma/AcompanamePage";
import { CalmaPage } from "../features/calma/CalmaPage";
import { VolverAMiPage } from "../features/calma/VolverAMiPage";
import { MeditacionPage } from "../features/calma/MeditacionPage";
import { CrecerPage, FlexPage, ImportaPage, SeguraPage } from "../features/crecer/CrecerPage";
import { GoalsPage, HabitsPage, JarPage, RulesPage, ValuesPage, WorriesPage } from "../features/crecer/pages";
import { FlowPage } from "../features/flows/FlowPage";
import { DiarioPage } from "../features/diario/DiarioPage";
import { EntryPage } from "../features/diario/EntryPage";
import { FreeWritePage } from "../features/diario/FreeWritePage";
import { NewEntryPage } from "../features/diario/NewEntryPage";
import { HerramientasPage, PensarPage, TratarmePage } from "../features/herramientas/HerramientasPage";
import { CheckInPage } from "../features/hoy/CheckInPage";
import { HoyPage } from "../features/hoy/HoyPage";
import { ProgresoPage } from "../features/progreso/ProgresoPage";
import { WelcomePage } from "../features/welcome/WelcomePage";
import styles from "./App.module.css";
import { TabBar } from "./TabBar";

const tabRoots = new Set(["/hoy", "/diario", "/herramientas", "/crecer", "/progreso"]);

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function Gate() {
  const settings = useSettings();
  const location = useLocation();
  if (!settings) return <p className={styles.loading}>Un momento…</p>;
  const onWelcome = location.pathname === "/bienvenida";
  if (!settings.onboarded && !onWelcome) {
    return (
      <>
        <ThemeWatch theme={settings.theme ?? "system"} />
        <Navigate to="/bienvenida" replace />
      </>
    );
  }
  if (settings.onboarded && onWelcome) {
    return (
      <>
        <ThemeWatch theme={settings.theme ?? "system"} />
        <Navigate to="/hoy" replace />
      </>
    );
  }
  return (
    <>
      <ThemeWatch theme={settings.theme ?? "system"} />
      <Outlet />
    </>
  );
}

function Shell() {
  const { pathname } = useLocation();
  const showTabs = tabRoots.has(pathname);
  return (
    <div className={styles.frame}>
      <div className={showTabs ? styles.withTabs : styles.full}>
        <Outlet />
      </div>
      {showTabs ? <TabBar /> : null}
    </div>
  );
}

export function AppRoutes() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route element={<Gate />}>
          <Route element={<Shell />}>
            <Route path="/bienvenida" element={<WelcomePage />} />
            <Route path="/hoy" element={<HoyPage />} />
            <Route path="/hoy/check-in" element={<CheckInPage />} />
            <Route path="/calma" element={<CalmaPage />} />
            <Route path="/calma/acompaname" element={<AcompanamePage />} />
            <Route path="/calma/volver-a-mi" element={<VolverAMiPage />} />
            <Route path="/calma/meditacion" element={<MeditacionPage />} />
            <Route path="/respirar" element={<BreathePage />} />
            <Route path="/flujo/:flowId" element={<FlowPage />} />
            <Route path="/preocupaciones" element={<WorriesPage />} />
            <Route path="/diario" element={<DiarioPage />} />
            <Route path="/diario/nueva" element={<NewEntryPage />} />
            <Route path="/diario/escribir" element={<FreeWritePage />} />
            <Route path="/diario/:id" element={<EntryPage />} />
            <Route path="/herramientas" element={<HerramientasPage />} />
            <Route path="/herramientas/pensar" element={<PensarPage />} />
            <Route path="/herramientas/tratarme" element={<TratarmePage />} />
            <Route path="/crecer" element={<CrecerPage />} />
            <Route path="/crecer/importa" element={<ImportaPage />} />
            <Route path="/crecer/flexibilidad" element={<FlexPage />} />
            <Route path="/crecer/segura" element={<SeguraPage />} />
            <Route path="/crecer/habitos" element={<HabitsPage />} />
            <Route path="/crecer/objetivos" element={<GoalsPage />} />
            <Route path="/crecer/valores" element={<ValuesPage />} />
            <Route path="/crecer/reglas" element={<RulesPage />} />
            <Route path="/crecer/frasco" element={<JarPage />} />
            <Route path="/progreso" element={<ProgresoPage />} />
            <Route path="/ajustes" element={<AjustesPage />} />
            <Route path="/ajustes/ayuda" element={<AyudaPage />} />
            <Route path="/ajustes/datos" element={<DatosPage />} />
            <Route path="/ajustes/frases" element={<FrasesPage />} />
            <Route path="/ajustes/sobre" element={<SobrePage />} />
            <Route path="/ajustes/seguridad" element={<SeguridadPage />} />
            <Route path="/ajustes/personalizar" element={<PersonalizarPage />} />
            <Route path="/ajustes/compartir" element={<CompartirPage />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/hoy" replace />} />
      </Routes>
    </>
  );
}

const basename = import.meta.env.BASE_URL.replace(/\/$/, "") || undefined;

export function App() {
  return (
    <BrowserRouter basename={basename}>
      <AppRoutes />
    </BrowserRouter>
  );
}
