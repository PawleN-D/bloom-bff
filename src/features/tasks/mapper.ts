import { asRecord, asString } from "../../shared/schemas/primitives";

type TaskCompletionDto = {
  id?: string;
  completedAt: string;
  notes?: string | null;
  userId?: string | null;
  status?: string | null;
  refusalReason?: string | null;
  originalNoteId?: string | null;
};

export type TaskDto = {
  id: string;
  title: string;
  description?: string | null;
  priority: string;
  category: string;
  dueDate?: string | null;
  isRecurring?: boolean;
  assignedToId?: string | null;
  assignedTo?: {
    id: string;
    firstName?: string | null;
    lastName?: string | null;
  } | null;
  client?: {
    id: string;
    firstName?: string | null;
    lastName?: string | null;
  } | null;
  completions: TaskCompletionDto[];
};

export type ClientDto = {
  id: string;
  firstName: string;
  lastName: string;
};

export type WorkerDto = {
  id: string;
  firstName?: string | null;
  lastName?: string | null;
  role?: string | null;
};

const asBoolean = (value: unknown): boolean | undefined =>
  typeof value === "boolean" ? value : undefined;

const mapCompletion = (value: unknown): TaskCompletionDto | null => {
  const record = asRecord(value);
  if (!record) return null;
  const completedAt = asString(record.completedAt) || asString(record.completed_at);
  if (!completedAt) return null;
  return {
    id: asString(record.id) || undefined,
    completedAt,
    notes: asString(record.notes),
    userId: asString(record.userId) || asString(record.user_id),
    status: asString(record.status),
    refusalReason: asString(record.refusalReason) || asString(record.refusal_reason),
    originalNoteId: asString(record.originalNoteId) || asString(record.original_note_id),
  };
};

export const mapTask = (value: unknown): TaskDto | null => {
  const record = asRecord(value);
  if (!record) return null;

  const id = asString(record.id);
  const title = asString(record.title) || "Task";
  const priority = asString(record.priority) || "MEDIUM";
  const category = asString(record.category) || "PERSONAL_CARE";
  if (!id) return null;

  const assignedToRecord =
    asRecord(record.assignedTo) || asRecord(record.assigned_to) || null;
  const clientRecord = asRecord(record.client) || null;

  const completionsRaw = Array.isArray(record.completions)
    ? record.completions
    : Array.isArray(record.taskCompletions)
      ? record.taskCompletions
      : [];
  const completions = completionsRaw
    .map(mapCompletion)
    .filter((completion): completion is TaskCompletionDto => completion !== null);

  return {
    id,
    title,
    description: asString(record.description),
    priority,
    category,
    dueDate: asString(record.dueDate) || asString(record.due_date),
    isRecurring: asBoolean(record.isRecurring) ?? asBoolean(record.is_recurring),
    assignedToId: asString(record.assignedToId) || asString(record.assigned_to_id),
    assignedTo: assignedToRecord
      ? {
          id: asString(assignedToRecord.id) || "",
          firstName: asString(assignedToRecord.firstName) || asString(assignedToRecord.first_name),
          lastName: asString(assignedToRecord.lastName) || asString(assignedToRecord.last_name),
        }
      : null,
    client: clientRecord
      ? {
          id: asString(clientRecord.id) || "",
          firstName: asString(clientRecord.firstName) || asString(clientRecord.first_name),
          lastName: asString(clientRecord.lastName) || asString(clientRecord.last_name),
        }
      : null,
    completions,
  };
};

export const mapClient = (value: unknown): ClientDto | null => {
  const record = asRecord(value);
  if (!record) return null;
  const id = asString(record.id);
  if (!id) return null;
  return {
    id,
    firstName: asString(record.firstName) || asString(record.first_name) || "",
    lastName: asString(record.lastName) || asString(record.last_name) || "",
  };
};

export const mapWorker = (value: unknown): WorkerDto | null => {
  const record = asRecord(value);
  if (!record) return null;
  const id = asString(record.id);
  if (!id) return null;
  return {
    id,
    firstName: asString(record.firstName) || asString(record.first_name),
    lastName: asString(record.lastName) || asString(record.last_name),
    role: asString(record.role),
  };
};
