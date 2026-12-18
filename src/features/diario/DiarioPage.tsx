import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { dayLabel } from "../../data/dates";
import { useEntries } from "../../data/hooks";
import { entryColor, entryMatchesFilter, entrySearchText, entrySnippet, entryTypeLabel } from "../../data/present";
import type { Entry } from "../../data/types";
import { ButtonLink } from "../../ui/Button";
import { Screen, chrome } from "../../ui/chrome";
import styles from "./Diario.module.css";

const filters: { id: string; label: string }[] = [
  { id: "all", label: "Todo" },
  { id: "checkin", label: "Check-in" },
  { id: "freewrite", label: "Escritura" },
  { id: "thought", label: "Pensamiento" },
  { id: "accompany", label: "Calma" },
  { id: "grow", label: "Crecer" },
];

function groupByDay(entries: Entry[]) {
  const groups: { date: string; items: Entry[] }[] = [];
  for (const entry of entries) {
    const last = groups[groups.length - 1];
    if (!last || last.date !== entry.date) groups.push({ date: entry.date, items: [entry] });
    else last.items.push(entry);
  }
  return groups;
}

export function DiarioPage() {
  const entries = useEntries();
  const [params, setParams] = useSearchParams();
  const day = params.get("dia");
  const [query, setQuery] = useState("");
  const [type, setType] = useState<(typeof filters)[number]["id"]>("all");

  const visible = useMemo(() => {
    const source = entries ?? [];
    const needle = query.trim().toLowerCase();
    const filtered = source.filter((entry) => {
      if (day && entry.date !== day) return false;
      if (!entryMatchesFilter(entry.type, type)) return false;
      if (needle && !entrySearchText(entry).includes(needle)) return false;
      return true;
    });
    return filtered.sort((a, b) => {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return b.createdAt - a.createdAt;
    });
  }, [day, entries, query, type]);

  const groups = groupByDay(visible);

  return (
    <Screen>
      <h1 className={chrome.title}>Diario</h1>
      <input
        className={styles.search}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Buscar"
        aria-label="Buscar en el diario"
        type="search"
      />
      <div className={styles.filters} role="toolbar" aria-label="Filtros">
        {filters.map((filter) => (
          <button
            key={filter.id}
            type="button"
            className={type === filter.id ? styles.chipOn : styles.chip}
            aria-pressed={type === filter.id}
            onClick={() => setType(filter.id)}
          >
            {filter.label}
          </button>
        ))}
        {day ? (
          <button
            type="button"
            className={styles.chipOn}
            onClick={() => setParams({})}
          >
            {dayLabel(day)} · ver todo
          </button>
        ) : null}
      </div>
      <ButtonLink to="/diario/nueva" full>
        Nueva entrada
      </ButtonLink>

      {entries === undefined ? <p className={chrome.lead}>Un momento…</p> : null}

      {entries && entries.length === 0 ? (
        <p className={chrome.lead}>Cuando quieras, la primera entrada puede ser de un momento.</p>
      ) : null}

      {entries && entries.length > 0 && groups.length === 0 ? (
        <p className={chrome.lead}>No hay entradas con ese filtro.</p>
      ) : null}

      {groups.map((group) => (
        <section key={group.date}>
          <h2 className={styles.day}>{dayLabel(group.date)}</h2>
          <div className={styles.list}>
            {group.items.map((entry) => (
              <Link key={entry.id} to={`/diario/${entry.id}`} className={styles.row}>
                <span className={styles.mark} style={{ background: entryColor(entry) }} />
                <span>
                  <span className={styles.kind}>{entryTypeLabel[entry.type]}</span>
                  <span className={styles.snippet}>{entrySnippet(entry)}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </Screen>
  );
}
