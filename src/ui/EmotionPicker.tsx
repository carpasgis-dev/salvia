import { emotionFamilies, findEmotion } from "../content/emotions";
import type { EmotionSelection } from "../data/types";
import styles from "./EmotionPicker.module.css";

const MAX = 3;

export function EmotionPicker({
  selected,
  onChange,
  hidden = [],
}: {
  selected: EmotionSelection[];
  onChange: (next: EmotionSelection[]) => void;
  hidden?: string[];
}) {
  function toggle(id: string) {
    const current = selected.find((item) => item.id === id);
    if (current) {
      onChange(selected.filter((item) => item.id !== id));
      return;
    }
    if (selected.length >= MAX) return;
    onChange([...selected, { id, intensity: 5 }]);
  }

  function setIntensity(id: string, intensity: number) {
    onChange(selected.map((item) => (item.id === id ? { ...item, intensity } : item)));
  }

  return (
    <div className={styles.groups}>
      {emotionFamilies.map((family) => (
        <div key={family.id}>
          <p className={styles.family}>{family.name}</p>
          <div className={styles.chips}>
            {family.shades.filter((shade) => !hidden.includes(shade.id) || selected.some((item) => item.id === shade.id)).map((shade) => {
              const on = selected.some((item) => item.id === shade.id);
              const locked = !on && selected.length >= MAX;
              return (
                <button
                  key={shade.id}
                  type="button"
                  aria-pressed={on}
                  className={[on ? styles.chipOn : styles.chip, locked ? styles.locked : ""]
                    .filter(Boolean)
                    .join(" ")}
                  onClick={() => toggle(shade.id)}
                >
                  {shade.name}
                </button>
              );
            })}
          </div>
        </div>
      ))}
      {selected.length > 0 ? (
        <div className={styles.sliders}>
          {selected.map((item) => {
            const emotion = findEmotion(item.id);
            const name = emotion?.shade.name ?? "Emoción";
            return (
              <label key={item.id} className={styles.slider}>
                <span>{name}</span>
                <strong className={styles.intensity}>{item.intensity}</strong>
                <input
                  type="range"
                  min={0}
                  max={10}
                  step={1}
                  value={item.intensity}
                  aria-valuetext={`${item.intensity} de 10`}
                  onChange={(event) => setIntensity(item.id, Number(event.target.value))}
                />
              </label>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
