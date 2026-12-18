import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { db } from "../data/db";
import { updateSettings } from "../data/repository";
import { AppRoutes } from "./App";

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  );
}

describe("Salvia", () => {
  it("explica la privacidad la primera vez", async () => {
    renderAt("/hoy");
    expect(await screen.findByText(/se quedan aquí/i)).toBeInTheDocument();
  });

  it("guarda un check-in y da las gracias", async () => {
    await updateSettings({ onboarded: true, installHintDismissed: true });
    const user = userEvent.setup();
    renderAt("/hoy/check-in");
    await user.click(await screen.findByRole("radio", { name: "Bien" }));
    await user.click(await screen.findByRole("button", { name: "Guardar así" }));
    expect(await screen.findByText(/Gracias por pararte a mirarlo/)).toBeInTheDocument();
    const saved = await db.entries.toArray();
    expect(saved).toHaveLength(1);
    expect(saved[0]?.type).toBe("checkin");
  });
});
