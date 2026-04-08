import { asRecord, asString } from "../../shared/schemas/primitives";
import { mapClient, mapTask, mapWorker } from "../tasks/mapper";

const WORKER_ROLES = new Set(["WORKER", "CARE_WORKER"]);

export const mapRosterTask = mapTask;
export const mapRosterClient = mapClient;

export const mapRosterWorker = (value: unknown) => {
  const worker = mapWorker(value);
  if (!worker) return null;
  const role = (worker.role || "").toUpperCase();
  if (role && !WORKER_ROLES.has(role)) return null;
  return worker;
};

export const asDateQuery = (value: unknown): string | null => {
  const raw = asString(value);
  if (!raw) return null;
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString();
};

export const readRange = (query: unknown): { startDate: string; endDate: string } | null => {
  const record = asRecord(query);
  if (!record) return null;
  const startDate = asDateQuery(record.startDate);
  const endDate = asDateQuery(record.endDate);
  if (!startDate || !endDate) return null;
  return { startDate, endDate };
};
