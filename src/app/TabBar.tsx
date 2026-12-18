import { BookOpen, CalendarDays, Sprout, Sun, Wind } from "lucide-react";
import { NavLink } from "react-router-dom";
import styles from "./TabBar.module.css";

const tabs = [
  { to: "/hoy", label: "Hoy", icon: Sun },
  { to: "/diario", label: "Diario", icon: BookOpen },
  { to: "/herramientas", label: "Herramientas", icon: Wind },
  { to: "/crecer", label: "Crecer", icon: Sprout },
  { to: "/progreso", label: "Progreso", icon: CalendarDays },
];

export function TabBar() {
  return (
    <nav className={styles.bar} aria-label="Secciones">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        return (
          <NavLink
            key={tab.to}
            to={tab.to}
            end
            className={({ isActive }) => (isActive ? styles.active : styles.link)}
          >
            <Icon size={22} strokeWidth={1.5} aria-hidden />
            <span>{tab.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}
