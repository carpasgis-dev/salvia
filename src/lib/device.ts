export function isInstalled() {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  const standalone = window.matchMedia("(display-mode: standalone)").matches;
  const safari = (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return standalone || safari;
}

export async function askToPersist() {
  try {
    if (!navigator.storage?.persist) return false;
    return await navigator.storage.persist();
  } catch {
    return false;
  }
}

export async function keepScreenAwake() {
  try {
    if (!navigator.wakeLock?.request) return null;
    return await navigator.wakeLock.request("screen");
  } catch {
    return null;
  }
}
