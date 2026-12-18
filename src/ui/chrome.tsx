import type { ReactNode } from "react";
import { ChevronLeft } from "lucide-react";
import styles from "./chrome.module.css";

export function Screen({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={[styles.screen, className].filter(Boolean).join(" ")}>{children}</div>;
}

export function Card({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <section className={[styles.card, className].filter(Boolean).join(" ")}>{children}</section>;
}

export function BackButton({
  onClick,
  label = "Volver",
}: {
  onClick: () => void;
  label?: string;
}) {
  return (
    <button type="button" className={styles.back} onClick={onClick}>
      <ChevronLeft size={22} strokeWidth={1.5} aria-hidden />
      {label}
    </button>
  );
}

export function Dots({ count, index }: { count: number; index: number }) {
  return (
    <div className={styles.dots} aria-hidden>
      {Array.from({ length: count }, (_, dot) => (
        <span key={dot} className={dot === index ? styles.dotOn : styles.dot} />
      ))}
    </div>
  );
}

export function NumberScale({
  value,
  onChange,
  label,
}: {
  value: number | null;
  onChange: (value: number) => void;
  label: string;
}) {
  return (
    <div className={styles.scale} role="radiogroup" aria-label={label}>
      {Array.from({ length: 11 }, (_, number) => {
        const selected = value === number;
        return (
          <button
            key={number}
            type="button"
            role="radio"
            aria-checked={selected}
            className={selected ? styles.numOn : styles.num}
            onClick={() => onChange(number)}
          >
            {number}
          </button>
        );
      })}
    </div>
  );
}

export const chrome = styles;
