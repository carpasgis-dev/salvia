import { describe, expect, it } from "vitest";
import { dayOfYear, questionForDate } from "./questions";

describe("pregunta del día", () => {
  it("se queda igual si el día no cambia", () => {
    const morning = new Date(2026, 11, 18, 8);
    const night = new Date(2026, 11, 18, 23);
    expect(questionForDate(morning)).toBe(questionForDate(night));
  });

  it("cambia de un día a otro", () => {
    const today = new Date(2026, 11, 18);
    const tomorrow = new Date(2026, 11, 19);
    expect(dayOfYear(tomorrow)).toBe(dayOfYear(today) + 1);
    expect(questionForDate(today)).not.toBe(questionForDate(tomorrow));
  });
});
