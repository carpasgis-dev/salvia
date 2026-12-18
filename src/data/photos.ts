import type { Entry, JournalPhoto } from "./types";

export const MAX_PHOTOS = 6;

const MAX_EDGE = 1600;
const MAX_FILE_BYTES = 30_000_000;

export type ExportPhoto = {
  id: string;
  mime: "image/jpeg";
  data: string;
};

export async function photoFromFile(file: File): Promise<JournalPhoto> {
  const named = /\.(heic|heif|jpe?g|png|webp|gif)$/i.test(file.name);
  if ((!file.type.startsWith("image/") && !named) || file.size > MAX_FILE_BYTES) {
    throw new Error("unread");
  }
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  try {
    const longest = Math.max(bitmap.width, bitmap.height);
    const scale = longest > MAX_EDGE ? MAX_EDGE / longest : 1;
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("unread");
    context.drawImage(bitmap, 0, 0, width, height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82));
    if (!blob) throw new Error("unread");
    return { id: crypto.randomUUID(), blob };
  } finally {
    bitmap.close();
  }
}

export function bytesToBase64(bytes: Uint8Array) {
  let binary = "";
  const size = 0x8000;
  for (let index = 0; index < bytes.length; index += size) {
    binary += String.fromCharCode(...bytes.subarray(index, index + size));
  }
  return btoa(binary);
}

export function base64ToBytes(data: string) {
  const binary = atob(data);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes;
}

export async function encodePhoto(photo: JournalPhoto): Promise<ExportPhoto> {
  const bytes = new Uint8Array(await photo.blob.arrayBuffer());
  return { id: photo.id, mime: "image/jpeg", data: bytesToBase64(bytes) };
}

export function decodePhoto(photo: ExportPhoto): JournalPhoto {
  return { id: photo.id, blob: new Blob([base64ToBytes(photo.data)], { type: "image/jpeg" }) };
}

export async function portableEntry(entry: Entry) {
  if (entry.type !== "freewrite" || !entry.payload.photos?.length) return entry;
  const photos = await Promise.all(entry.payload.photos.map(encodePhoto));
  return { ...entry, payload: { ...entry.payload, photos } };
}
