import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { answerReady, flows, summarize, activeSteps, type Answers } from "../../content/flows";
import { formatDay } from "../../data/dates";
import { useEntry, useVault } from "../../data/hooks";
import { createEntry, createRecord, saveEntry, savePlainRecord } from "../../data/repository";
import type { EmotionSelection, FlowPayload } from "../../data/types";
import { Button } from "../../ui/Button";
import { BackButton, NumberScale, Screen, chrome } from "../../ui/chrome";
import { EmotionPicker } from "../../ui/EmotionPicker";
import styles from "./Flow.module.css";

function textOf(value: Answers[string] | undefined) {
  return typeof value === "string" ? value : "";
}

function numberOf(value: Answers[string] | undefined) {
  return typeof value === "number" ? value : null;
}

function stringsOf(value: Answers[string] | undefined) {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

function emotionsOf(value: Answers[string] | undefined): EmotionSelection[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => (typeof item === "object" && item !== null && "id" in item ? [item] : []));
}

export function FlowPage() {
  const { flowId = "" } = useParams();
  const flow = flows[flowId];
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const existingId = params.get("id") ?? undefined;
  const existing = useEntry(existingId);
  const vault = useVault();
  const seed = (location.state as { seed?: Answers } | null)?.seed;
  const [stepId, setStepId] = useState(flow?.steps[0]?.id ?? "");
  const [answers, setAnswers] = useState<Answers>(seed ?? {});
  const [hydrated, setHydrated] = useState(!existingId);
  const [hint, setHint] = useState("");
  const [saveRule, setSaveRule] = useState(false);
  const [left, setLeft] = useState(0);

  const steps = useMemo(() => (flow ? activeSteps(flow, answers) : []), [answers, flow]);
  const index = Math.max(0, steps.findIndex((step) => step.id === stepId));
  const step = steps[index] ?? steps[0];

  useEffect(() => {
    if (!existingId || hydrated || !existing || !flow || !("answers" in existing.payload)) return;
    setAnswers(existing.payload.answers ?? {});
    setHydrated(true);
  }, [existing, existingId, flow, hydrated]);

  useEffect(() => {
    if (step?.kind !== "timer") return;
    const seconds = (step.minutes ?? 1) * 60;
    setLeft(seconds);
    const timer = window.setInterval(() => {
      setLeft((value) => (value <= 1 ? 0 : value - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [step?.id, step?.kind, step?.minutes]);

  if (!flow || !step) {
    return (
      <Screen>
        <BackButton onClick={() => navigate(-1)} />
        <h1 className={chrome.title}>No encuentro esta herramienta.</h1>
      </Screen>
    );
  }

  if (existingId && existing === null) {
    return (
      <Screen>
        <BackButton onClick={() => navigate(-1)} />
        <h1 className={chrome.title}>No encuentro esta entrada.</h1>
      </Screen>
    );
  }

  if (existingId && !hydrated) {
    return (
      <Screen>
        <p className={chrome.lead}>Un momento…</p>
      </Screen>
    );
  }

  function setAnswer(id: string, value: Answers[string]) {
    setAnswers((current) => ({ ...current, [id]: value }));
    setHint("");
  }

  function go(next: number) {
    const target = steps[next];
    if (!target) return;
    setStepId(target.id);
    setHint("");
  }

  function forward() {
    if (!answerReady(step, answers)) {
      setHint(step.kind === "single" || step.kind === "multi" || step.kind === "scale" ? "Elige una para seguir." : "Si quieres seguir, escribe unas palabras.");
      return;
    }
    if (index < steps.length - 1) go(index + 1);
    else setStepId("cierre");
  }

  async function finish() {
    const lines = summarize(flow, answers);
    const payload: FlowPayload = { flowId: flow.id, title: flow.title, lines, answers };
    const entry = existing && existing.type === flow.entryType
      ? { ...existing, payload, updatedAt: Date.now() }
      : createEntry(flow.entryType, payload);
    await saveEntry(entry);
    if (saveRule && flow.ruleFrom) {
      const text = answers[flow.ruleFrom];
      if (typeof text === "string" && text.trim()) {
        await savePlainRecord(createRecord("rule", "rule", {
          createdAt: Date.now(),
          updatedAt: Date.now(),
          text: text.trim(),
          flexible: "",
          origin: "",
          weight: null,
          history: [],
          archived: false,
          source: flow.title,
        }, formatDay(new Date())));
      }
    }
    if (flow.id === "preocupacion" && typeof answers.texto === "string") {
      const status = answers.despues === "act" ? "act" : answers.despues === "accept" ? "accept" : answers.despues === "done" ? "done" : "parked";
      await savePlainRecord(createRecord("worry", "worry", {
        createdAt: Date.now(),
        updatedAt: Date.now(),
        text: answers.texto,
        status,
        note: "",
      }));
    }
    navigate(`/diario/${entry.id}`, { replace: true });
  }

  if (stepId === "cierre") {
    const ruleText = flow.ruleFrom ? answers[flow.ruleFrom] : "";
    const offerRule = Boolean(flow.ruleWhen?.(answers) && typeof ruleText === "string" && ruleText.trim());
    return (
      <Screen>
        <h1 className={chrome.title}>{flow.done}</h1>
        {offerRule ? (
          <label className={styles.option}>
            <input type="checkbox" checked={saveRule} onChange={(event) => setSaveRule(event.target.checked)} />
            {" "}Guardar esta regla para reconocerla la próxima vez.
          </label>
        ) : null}
        <Button full onClick={() => void finish()}>Guardar en el diario</Button>
        <Button variant="secondary" full onClick={() => setStepId(steps[steps.length - 1]?.id ?? step.id)}>Atrás</Button>
      </Screen>
    );
  }

  const selectedLink = step.link && (!step.link.whenOption || answers[step.id] === step.link.whenOption);

  return (
    <Screen>
      <BackButton
        onClick={() => {
          if (index === 0) navigate(-1);
          else go(index - 1);
        }}
        label={index === 0 ? "Salir" : "Atrás"}
      />
      <p className={chrome.kicker}>{flow.title}</p>
      <h1 className={chrome.title}>{step.title}</h1>
      {step.help ? <p className={chrome.lead}>{step.help}</p> : null}

      {step.kind === "text" ? (
        <textarea
          className={styles.area}
          value={textOf(answers[step.id])}
          onChange={(event) => setAnswer(step.id, event.target.value)}
          placeholder={step.placeholder}
          aria-label={step.title}
        />
      ) : null}

      {step.kind === "fields" ? (
        <div className={styles.stack}>
          {(step.fields ?? []).map((field) => (
            <label key={field.id} className={styles.field}>
              <span>{field.label}</span>
              <textarea
                className={styles.area}
                value={textOf(answers[field.id])}
                placeholder={field.placeholder}
                onChange={(event) => setAnswer(field.id, event.target.value)}
              />
            </label>
          ))}
        </div>
      ) : null}

      {step.kind === "single" || step.kind === "multi" ? (
        <div className={styles.stack} role={step.kind === "single" ? "radiogroup" : "group"} aria-label={step.title}>
          {(step.options ?? []).map((option) => {
            const current = answers[step.id];
            const picked = stringsOf(current);
            const on = step.kind === "single" ? current === option.id : picked.includes(option.id);
            return (
              <button
                key={option.id}
                type="button"
                className={on ? styles.optionOn : styles.option}
                aria-pressed={on}
                onClick={() => {
                  if (step.kind === "single") setAnswer(step.id, option.id);
                  else {
                    const list = picked;
                    setAnswer(step.id, list.includes(option.id) ? list.filter((item) => item !== option.id) : [...list, option.id]);
                  }
                }}
              >
                {option.label}
                {option.detail ? <span className={styles.detail}>{option.detail}</span> : null}
              </button>
            );
          })}
        </div>
      ) : null}

      {step.kind === "scale" && (step.max ?? 10) <= 10 ? (
        <NumberScale
          label={step.title}
          value={numberOf(answers[step.id])}
          onChange={(value) => setAnswer(step.id, value)}
        />
      ) : null}
      {step.kind === "scale" && (step.max ?? 10) > 10 ? (
        <label className={styles.field}>
          <strong>{numberOf(answers[step.id]) ?? "Elige un número"}</strong>
          <input
            type="range"
            min={step.min ?? 0}
            max={step.max ?? 100}
            step={1}
            value={numberOf(answers[step.id]) ?? step.min ?? 0}
            onChange={(event) => setAnswer(step.id, Number(event.target.value))}
          />
        </label>
      ) : null}

      {step.kind === "emotions" ? (
        <EmotionPicker
          selected={emotionsOf(answers[step.id])}
          hidden={vault?.hiddenEmotions}
          onChange={(next) => setAnswer(step.id, next)}
        />
      ) : null}

      {step.kind === "timer" ? (
        <p className={styles.timer}>{left === 0 ? "Cuando quieras." : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`}</p>
      ) : null}

      {selectedLink ? <Link to={step.link!.href} className={chrome.lead}>{step.link!.label}</Link> : null}
      {hint ? <p role="status">{hint}</p> : null}
      <Button full onClick={forward}>{index < steps.length - 1 ? "Sigo" : "Terminar"}</Button>
    </Screen>
  );
}
