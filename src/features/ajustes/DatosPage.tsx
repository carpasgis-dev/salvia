import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { formatDay } from "../../data/dates";
import { documentForDownload, exportSummary, parseExport, type SalviaExport } from "../../data/export";
import { applyImport, buildExportFile, downloadJson, eraseJournal } from "../../data/repository";
import { Button, ButtonLink } from "../../ui/Button";
import { BackButton, Screen, chrome } from "../../ui/chrome";
import styles from "./Ajustes.module.css";

export function DatosPage() {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");
  const [preview, setPreview] = useState<SalviaExport | null>(null);
  const [confirmReplace, setConfirmReplace] = useState(false);
  const [confirmErase, setConfirmErase] = useState(false);
  const [busy, setBusy] = useState(false);

  async function exportFile() {
    const file = await buildExportFile();
    downloadJson(`salvia-${formatDay(new Date())}.json`, await documentForDownload(file));
    setMessage("Copia descargada. Quien abra el archivo podrá leerlo.");
  }

  async function onFile(file: File) {
    setConfirmReplace(false);
    try {
      const raw = JSON.parse(await file.text()) as unknown;
      if (raw && typeof raw === "object" && "encrypted" in raw && (raw as { encrypted?: boolean }).encrypted === true) {
        setPreview(null);
        setMessage("Esa copia pedía contraseña. Salvia ya no la usa, así que no he cambiado nada.");
        return;
      }
      const parsed = parseExport(raw);
      if (!parsed.ok) {
        setPreview(null);
        setMessage(parsed.message);
        return;
      }
      setPreview(parsed.file);
      setMessage("");
    } catch {
      setPreview(null);
      setMessage("No he podido leer ese archivo. No he cambiado nada.");
    }
  }

  async function commit(mode: "merge" | "replace") {
    if (!preview) return;
    setBusy(true);
    await applyImport(preview, mode);
    setBusy(false);
    setPreview(null);
    setConfirmReplace(false);
    setMessage(mode === "merge" ? "Copia fusionada." : "Este iPhone se ha quedado con la copia.");
  }

  return (
    <Screen>
      <BackButton onClick={() => navigate("/ajustes")} />
      <h1 className={chrome.title}>Datos</h1>
      <p className={chrome.lead}>
        La copia es un archivo de texto. Quien lo abra podrá leerlo.
      </p>
      <Button full onClick={() => void exportFile()}>
        Descargar copia
      </Button>
      <ButtonLink to="/ajustes/compartir" variant="ghost" full>
        Elegir entradas para enseñar
      </ButtonLink>
      <Button variant="secondary" full onClick={() => inputRef.current?.click()}>
        Traer una copia
      </Button>
      <input
        ref={inputRef}
        type="file"
        accept="application/json,.json"
        hidden
        aria-label="Elegir una copia de Salvia"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) void onFile(file);
        }}
      />

      {preview ? (
        <section className={chrome.stack}>
          <p>Esta copia tiene {exportSummary(preview)}</p>
          <p className={styles.quiet}>
            Fusionar añade o actualiza. Reemplazar borra lo de este iPhone y deja solo la copia.
          </p>
          <Button full disabled={busy} onClick={() => void commit("merge")}>
            Fusionar
          </Button>
          {confirmReplace ? (
            <Button variant="secondary" full disabled={busy} onClick={() => void commit("replace")}>
              Sí, reemplazar
            </Button>
          ) : (
            <Button variant="secondary" full onClick={() => setConfirmReplace(true)}>
              Reemplazar
            </Button>
          )}
          <Button
            variant="ghost"
            full
            onClick={() => {
              setPreview(null);
              setConfirmReplace(false);
            }}
          >
            Cancelar
          </Button>
        </section>
      ) : null}

      {message ? <p role="status">{message}</p> : null}

      {confirmErase ? (
        <section className={chrome.stack}>
          <h2 className={chrome.title}>Se borra el diario de este iPhone.</h2>
          <p className={chrome.lead}>También los contactos que añadiste. La app sigue aquí.</p>
          <Button full onClick={() => setConfirmErase(false)}>
            Conservar mis datos
          </Button>
          <Button
            variant="secondary"
            full
            onClick={() => {
              void eraseJournal().then(() => {
                setConfirmErase(false);
                setPreview(null);
                setMessage("Diario borrado.");
              });
            }}
          >
            Borrar todo
          </Button>
        </section>
      ) : (
        <Button variant="ghost" full onClick={() => setConfirmErase(true)}>
          Borrar todo
        </Button>
      )}
    </Screen>
  );
}
