import { Link } from "react-router-dom";
import { Card, Screen, chrome } from "../../ui/chrome";
import { safetyPractices } from "./pages";
import styles from "../diario/Diario.module.css";

export function CrecerPage() {
  return (
    <Screen>
      <h1 className={chrome.title}>Crecer</h1>
      <p className={chrome.lead}>Hábitos, lo que te importa y la flexibilidad que quieres practicar.</p>
      <Card>
        <p className={chrome.kicker}>El día a día</p>
        <Link to="/crecer/habitos" className={styles.choice}><strong>Hábitos</strong><span>Días cumplidos, sin racha.</span></Link>
        <Link to="/crecer/objetivos" className={styles.choice}><strong>Objetivos</strong><span>Un porqué y un paso pequeño.</span></Link>
        <Link to="/crecer/valores" className={styles.choice}><strong>Valores</strong><span>Lo que importa y lo que vives.</span></Link>
        <Link to="/flujo/limites" className={styles.choice}><strong>Límites</strong><span>Qué pasó, qué sientes y qué pides.</span></Link>
        <Link to="/crecer/frasco" className={styles.choice}><strong>Frasco de logros</strong><span>Uno al azar, en calma.</span></Link>
      </Card>
      <Card>
        <p className={chrome.kicker}>Aprender a sentirme segura</p>
        {safetyPractices.map(([title, detail]) => (
          <Link key={title} to="/flujo/experimento" state={{ seed: { plantilla: title } }} className={styles.choice}>
            <strong>{title}</strong>
            <span>{detail}</span>
          </Link>
        ))}
        <Link to="/flujo/segura" className={styles.choice}><strong>Un momento de seguridad</strong><span>Si quieres guardarlo para releerlo.</span></Link>
      </Card>
      <Card>
        <p className={chrome.kicker}>Flexibilidad</p>
        <Link to="/flujo/exigencia" className={styles.choice}><strong>El protocolo</strong><span>Cuando la exigencia ya está aquí.</span></Link>
        <Link to="/flujo/quiero" className={styles.choice}><strong>¿Quiero o debería?</strong><span>Separar el deseo de la orden.</span></Link>
        <Link to="/flujo/juez" className={styles.choice}><strong>El juez interior</strong><span>La voz que no deja pasar nada.</span></Link>
        <Link to="/flujo/manera" className={styles.choice}><strong>Mi manera no es la única</strong><span>Si hay daño, el camino es el límite.</span></Link>
        <Link to="/flujo/suficiente" className={styles.choice}><strong>Suficientemente bien</strong><span>Parar antes de que sea perfecto.</span></Link>
        <Link to="/flujo/inesperado" className={styles.choice}><strong>Un día que no sale como esperabas</strong><span>Rehacer el plan sin castigarte.</span></Link>
        <Link to="/crecer/reglas" className={styles.choice}><strong>Mis reglas internas</strong><span>La versión rígida y una más flexible.</span></Link>
        <Link to="/flujo/experimento" className={styles.choice}><strong>Un experimento</strong><span>Predecir, probar y ver qué ha pasado.</span></Link>
      </Card>
    </Screen>
  );
}
