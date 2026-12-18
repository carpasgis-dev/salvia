import { defaultAccompanyPhrases } from "../content/accompany";
import { isUnlocked, openValue } from "../crypto/session";
import { db } from "./db";
import type { Settings, Vault } from "./types";

export function emptyVault(phrases = defaultAccompanyPhrases): Vault {
  return {
    phrases: [...phrases],
    questions: null,
    tags: [],
    hiddenEmotions: [],
  };
}

export function normalizeSettings(row: Settings): Settings {
  return {
    id: "main",
    onboarded: row.onboarded ?? false,
    installHintDismissed: row.installHintDismissed ?? false,
    accompanyPhrases: row.accompanyPhrases?.length
      ? row.accompanyPhrases
      : [...defaultAccompanyPhrases],
    lockMinutes: row.lockMinutes ?? 5,
    theme: row.theme ?? "system",
    crypto: row.crypto ?? null,
    vault: row.vault ?? null,
  };
}

function readyVault(vault: Vault): Vault {
  return {
    phrases: vault.phrases?.length ? vault.phrases : [...defaultAccompanyPhrases],
    questions: vault.questions ?? null,
    tags: vault.tags ?? [],
    hiddenEmotions: vault.hiddenEmotions ?? [],
  };
}

export async function readVault(): Promise<Vault> {
  const row = await db.settings.get("main");
  if (!row) return emptyVault();
  const settings = normalizeSettings(row);
  if (settings.vault && "phrases" in settings.vault) return readyVault(settings.vault);
  if (settings.vault && isUnlocked()) {
    try {
      return readyVault(await openValue<Vault>(settings.vault));
    } catch {
      return emptyVault();
    }
  }
  return emptyVault(settings.accompanyPhrases);
}

export async function writeVault(vault: Vault) {
  const next = readyVault(vault);
  await db.settings.update("main", { vault: next, accompanyPhrases: next.phrases });
}
