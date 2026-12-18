export function bytesToBase64(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

export function base64ToBytes(value: string) {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes;
}

export function normalizeSecret(value: string) {
  return value.normalize("NFC").trim().replace(/\s+/g, " ");
}

export function normalizeRecovery(value: string) {
  return value.normalize("NFC").toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function passphraseReady(value: string) {
  return normalizeSecret(value).length >= 8;
}

export function makeRecoveryKey() {
  const alphabet = "abcdefghijkmnpqrstuvwxyz23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(20));
  const chars = [...bytes].map((byte) => alphabet[byte % alphabet.length]).join("");
  return chars.match(/.{1,4}/g)?.join("-") ?? chars;
}
