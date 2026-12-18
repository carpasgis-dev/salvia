import { cleanup } from "@testing-library/react";
import "fake-indexeddb/auto";
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach } from "vitest";
import { lock } from "../crypto/session";
import { db } from "../data/db";

beforeEach(async () => {
  window.scrollTo = () => {};
  await db.open();
});

afterEach(async () => {
  cleanup();
  lock();
  await db.entries.clear();
  await db.contacts.clear();
  await db.records.clear();
  await db.settings.clear();
});
