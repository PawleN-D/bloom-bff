export type UnknownRecord = Record<string, unknown>;

export const asRecord = (value: unknown): UnknownRecord | null =>
  typeof value === "object" && value !== null ? (value as UnknownRecord) : null;

export const asString = (value: unknown): string | null =>
  typeof value === "string" ? value : null;
