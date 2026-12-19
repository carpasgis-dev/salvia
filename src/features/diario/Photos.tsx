import { useEffect, useState } from "react";
import type { JournalPhoto } from "../../data/types";
import styles from "./Diario.module.css";

export function PhotoFrames({
  photos,
  layout,
  onRemove,
}: {
  photos?: JournalPhoto[];
  layout: "strip" | "stack";
  onRemove?: (id: string) => void;
}) {
  const [urls, setUrls] = useState<string[]>([]);
  const [failed, setFailed] = useState<string[]>([]);

  useEffect(() => {
    if (!photos?.length) {
      setUrls([]);
      setFailed([]);
      return;
    }
    setFailed([]);
    let cancelled = false;
    const created: string[] = [];
    void Promise.all(
      photos.map(async (photo) => {
        const bytes = await photo.blob.arrayBuffer();
        const type = photo.blob.type.startsWith("image/") ? photo.blob.type : "image/jpeg";
        const url = URL.createObjectURL(new Blob([bytes], { type }));
        created.push(url);
        return url;
      }),
    )
      .then((next) => {
        if (cancelled) {
          for (const url of next) URL.revokeObjectURL(url);
          return;
        }
        setUrls(next);
      })
      .catch(() => {
        if (!cancelled) setUrls([]);
      });
    return () => {
      cancelled = true;
      for (const url of created) URL.revokeObjectURL(url);
    };
  }, [photos]);

  if (!photos?.length) return null;

  return (
    <div className={layout === "strip" ? styles.thumbs : styles.frames}>
      {photos.map((photo, index) => (
        <div key={photo.id} className={layout === "strip" ? styles.thumb : styles.frame}>
          {failed.includes(photo.id) ? (
            <p>No he podido mostrar esta foto.</p>
          ) : urls[index] ? (
            <img
              src={urls[index]}
              alt={onRemove ? "" : `Foto ${index + 1}`}
              onError={() => setFailed((current) => (current.includes(photo.id) ? current : [...current, photo.id]))}
            />
          ) : null}
          {onRemove ? (
            <button type="button" className={styles.remove} aria-label="Quitar foto" onClick={() => onRemove(photo.id)}>
              ×
            </button>
          ) : null}
        </div>
      ))}
    </div>
  );
}
