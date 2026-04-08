type UnknownRecord = Record<string, unknown>;

const asRecord = (value: unknown): UnknownRecord | null =>
  typeof value === "object" && value !== null ? (value as UnknownRecord) : null;

export const extractData = <T>(payload: unknown): T => {
  if (!payload) return payload as T;
  const root = asRecord(payload);
  if (!root) return payload as T;

  const nested = asRecord(root.data);
  if (nested && nested.data !== undefined) {
    return nested.data as T;
  }

  if (root.data !== undefined) {
    return root.data as T;
  }

  return payload as T;
};

export const unwrapList = <T>(payload: unknown): T[] => {
  if (Array.isArray(payload)) return payload as T[];
  if (payload && typeof payload === "object" && "data" in payload) {
    const nested = (payload as { data?: unknown }).data;
    if (Array.isArray(nested)) return nested as T[];
  }
  return [];
};
