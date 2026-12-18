import { useEffect } from "react";
import { isUnlocked, lock } from "../../crypto/session";

export function LockWatch({ minutes }: { minutes: number }) {
  useEffect(() => {
    if (!isUnlocked()) return;
    let timer = window.setTimeout(() => lock(), minutes * 60_000);
    const reset = () => {
      if (!isUnlocked()) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => lock(), minutes * 60_000);
    };
    const onHide = () => {
      if (document.visibilityState === "hidden") lock();
    };
    const events = ["pointerdown", "keydown", "touchstart"] as const;
    for (const event of events) window.addEventListener(event, reset, { passive: true });
    document.addEventListener("visibilitychange", onHide);
    return () => {
      window.clearTimeout(timer);
      for (const event of events) window.removeEventListener(event, reset);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [minutes]);
  return null;
}

export function ThemeWatch({ theme }: { theme: string }) {
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  return null;
}
