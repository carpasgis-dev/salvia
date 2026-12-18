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

  useEffect(() => {
    if (!photos?.length) {
      setUrls([]);
      return;
    }
    const next = photos.map((photo) => URL.createObjectURL(photo.blob));
    setUrls(next);
    return () => {
      for (const url of next) URL.revokeObjectURL(url);
    };
  }, [photos]);

  if (!photos?.length) return null;

  return (
    <div className={layout === "strip" ? styles.thumbs : styles.frames}>
      {photos.map((photo, index) => (
        <div key={photo.id} className={layout === "strip" ? styles.thumb : styles.frame}>
          {urls[index] ? (
            <img src={urls[index]} alt={onRemove ? "" : `Foto ${index + 1}`} />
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
