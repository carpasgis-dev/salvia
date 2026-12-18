import Dexie, { type Table } from "dexie";
import type { Settings, StoredContact, StoredEntry, StoredRecord } from "./types";

export class SalviaDB extends Dexie {
  entries!: Table<StoredEntry, string>;
  contacts!: Table<StoredContact, string>;
  settings!: Table<Settings, string>;
  records!: Table<StoredRecord, string>;

  constructor() {
    super("salvia");
    this.version(1).stores({
      entries: "id, type, date, createdAt",
      contacts: "id, createdAt",
      settings: "id",
    });
    this.version(2).stores({
      entries: "id, type, date, createdAt",
      contacts: "id, createdAt",
      settings: "id",
      records: "id, bucket, type, date, createdAt",
    });
  }
}

export const db = new SalviaDB();
