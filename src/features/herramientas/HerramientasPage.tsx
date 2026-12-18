import { Link } from "react-router-dom";
import { Card, Screen, chrome } from "../../ui/chrome";
import styles from "../diario/Diario.module.css";

const groups = [
  {
    title: "Calmarme",
    items: [
      ["/calma/acompaname", "Acompáñame", "Dos minutos, sin decidir nada."],
      ["/respirar", "Respiración", "Lenta, en caja o un suspiro."],
      ["/flujo/grounding", "Grounding", "Cinco sentidos, aquí."],
      ["/calma", "Necesito calma", "Si no sabes por dónde empezar."],
    ],
  },
  {
    title: "Pensar con claridad",
    items: [
      ["/flujo/pensamiento", "Registro de pensamiento", "Situación, pensamiento y otra mirada."],
      ["/flujo/hechos", "Hechos o interpretaciones", "Separar lo que pasó de lo que imaginas."],
      ["/flujo/creencia", "Trabajar una creencia", "Bajar hasta lo que hay debajo."],
    ],
  },
  {
    title: "Tratarme mejor",
    items: [
      ["/flujo/compasion", "Pausa de autocompasión", "La voz con la que tratarías a alguien querido."],
      ["/flujo/preocupacion", "Aparcar una preocupación", "La dejas para un rato concreto."],
      ["/preocupaciones", "Preocupaciones aparcadas", "Lo que dejaste para más tarde."],
    ],
  },
  {
    title: "Conocerme",
    items: [
      ["/progreso", "Lo que se repite", "Observaciones, cuando hay suficientes registros."],
    ],
  },
] as const;

export function HerramientasPage() {
  return (
    <Screen>
      <h1 className={chrome.title}>Herramientas</h1>
      <p className={chrome.lead}>Para calmarte, pensar con más claridad o tratarte mejor.</p>
      {groups.map((group) => (
        <Card key={group.title}>
          <p className={chrome.kicker}>{group.title}</p>
          {group.items.map(([href, title, detail]) => (
            <Link key={href} to={href} className={styles.choice}>
              <strong>{title}</strong>
              <span>{detail}</span>
            </Link>
          ))}
        </Card>
      ))}
    </Screen>
  );
}
