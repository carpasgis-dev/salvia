import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useContacts } from "../../data/hooks";
import { addContact, removeContact } from "../../data/repository";
import { Button } from "../../ui/Button";
import { BackButton, Screen, chrome } from "../../ui/chrome";
import styles from "./Ajustes.module.css";

export function AyudaPage() {
  const navigate = useNavigate();
  const contacts = useContacts() ?? [];
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const ready = name.trim().length > 0 && phone.trim().length > 0;

  return (
    <Screen>
      <BackButton onClick={() => navigate("/ajustes")} />
      <h1 className={chrome.title}>Ayuda profesional</h1>
      <p className={chrome.lead}>
        Salvia acompaña. No sustituye a un profesional. Si lo estás pasando muy mal, hay personas
        al otro lado.
      </p>
      <a className={styles.call} href="tel:112">
        <strong>112</strong>
        <span>Emergencias, si hay peligro inmediato.</span>
      </a>
      <a className={styles.call} href="tel:024">
        <strong>024</strong>
        <span>
          Línea de atención a la conducta suicida del Ministerio de Sanidad. Gratuita, confidencial
          y disponible las 24 horas.
        </span>
      </a>

      <h2 className={chrome.kicker}>Tus contactos</h2>
      {contacts.length === 0 ? (
        <p className={styles.quiet}>Puedes añadir a tu psicóloga o a una persona de confianza.</p>
      ) : (
        contacts.map((contact) => (
          <div key={contact.id} className={styles.row}>
            <a href={`tel:${contact.phone}`}>
              <strong>{contact.name}</strong>
              <span className={styles.quiet}> {contact.phone}</span>
            </a>
            <button
              type="button"
              className={styles.remove}
              onClick={() => void removeContact(contact.id)}
            >
              Quitar
            </button>
          </div>
        ))
      )}

      <label className={styles.form}>
        Nombre
        <input
          className={chrome.field}
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={80}
          autoComplete="name"
        />
      </label>
      <label className={styles.form}>
        Teléfono
        <input
          className={chrome.field}
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          maxLength={40}
          inputMode="tel"
          autoComplete="tel"
        />
      </label>
      <Button
        full
        disabled={!ready}
        onClick={() => {
          void addContact(name, phone).then(() => {
            setName("");
            setPhone("");
          });
        }}
      >
        Añadir
      </Button>
    </Screen>
  );
}
