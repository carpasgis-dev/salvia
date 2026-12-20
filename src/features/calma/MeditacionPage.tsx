import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { meditations } from "../../content/meditations";
import { keepScreenAwake } from "../../lib/device";
import { Button } from "../../ui/Button";
import { BackButton, Screen, chrome } from "../../ui/chrome";
import styles from "./Calma.module.css";

export function MeditacionPage() {
  const navigate = useNavigate();
  const audioRef = useRef<HTMLAudioElement>(null);
  const [active, setActive] = useState<(typeof meditations)[number] | null>(null);
  const [playing, setPlaying] = useState(false);
  const [hint, setHint] = useState("");

  useEffect(() => {
    if (!playing) return;
    let lock: WakeLockSentinel | null = null;
    void keepScreenAwake().then((next) => {
      lock = next;
    });
    return () => {
      void lock?.release();
    };
  }, [playing]);

  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      audio?.pause();
    };
  }, []);

  async function play(item: (typeof meditations)[number]) {
    const audio = audioRef.current;
    if (!audio) return;
    setHint("");
    if (active?.id !== item.id) {
      audio.src = `${import.meta.env.BASE_URL}${item.src}`;
      setActive(item);
    }
    try {
      await audio.play();
      setPlaying(true);
    } catch {
      setPlaying(false);
      setHint("No he podido empezar el audio. Prueba otra vez.");
    }
  }

  function pause() {
    audioRef.current?.pause();
    setPlaying(false);
  }

  return (
    <Screen>
      <BackButton
        onClick={() => {
          audioRef.current?.pause();
          navigate("/calma");
        }}
      />
      <h1 className={chrome.title}>Una meditación corta</h1>
      <p className={chrome.lead}>Tres prácticas de un minuto. La voz es del sistema, no de una grabación de estudio. Puedes parar cuando quieras.</p>
      {meditations.map((item) => (
        <Button
          key={item.id}
          variant={active?.id === item.id ? "primary" : "secondary"}
          full
          onClick={() => {
            if (active?.id === item.id && playing) pause();
            else void play(item);
          }}
        >
          {active?.id === item.id && playing ? `Pausar · ${item.title}` : item.title}
        </Button>
      ))}
      {active ? <p className={styles.later}>{active.detail}</p> : null}
      {hint ? (
        <p className={chrome.lead} role="status">
          {hint}
        </p>
      ) : null}
      <audio
        ref={audioRef}
        preload="none"
        playsInline
        onEnded={() => setPlaying(false)}
        onPause={() => setPlaying(false)}
      />
    </Screen>
  );
}
