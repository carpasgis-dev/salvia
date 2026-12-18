import { describe, expect, it } from "vitest";
import { countThisWeek, dayLabel, weekLine } from "./dates";

describe("fechas", () => {
  const friday = new Date(2026, 11, 18, 15);

  it("nombra hoy y ayer sin juzgar la semana", () => {
    expect(dayLabel("2026-12-18", friday)).toBe("Hoy");
    expect(dayLabel("2026-12-17", friday)).toBe("Ayer");
    expect(weekLine(0)).toBe("Esta semana todavía no hay registros.");
    expect(weekLine(1)).toBe("1 registro esta semana.");
    expect(weekLine(4)).toBe("4 registros esta semana.");
  });

  it("cuenta solo de lunes a domingo", () => {
    const wednesday = new Date(2026, 11, 16);
    const count = countThisWeek(
      [{ date: "2026-12-14" }, { date: "2026-12-20" }, { date: "2026-12-21" }],
      wednesday,
    );
    expect(count).toBe(2);
  });
});
