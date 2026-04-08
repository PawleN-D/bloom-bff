import { asRecord, asString } from "../../shared/schemas/primitives";
import { mapClient, mapTask } from "../tasks/mapper";

export type DashboardUserDto = {
  id?: string;
  firstName?: string | null;
  lastName?: string | null;
  role?: string | null;
  email?: string | null;
};

export type DashboardNoteDto = {
  id: string;
  content: string;
  category?: string | null;
  createdAt?: string | null;
  user?: {
    firstName?: string | null;
    lastName?: string | null;
  } | null;
  client?: {
    id: string;
    firstName?: string | null;
    lastName?: string | null;
  } | null;
};

export const mapDashboardUser = (value: unknown): DashboardUserDto => {
  const record = asRecord(value);
  if (!record) return {};
  return {
    id: asString(record.id) || undefined,
    firstName: asString(record.firstName) || asString(record.first_name),
    lastName: asString(record.lastName) || asString(record.last_name),
    role: asString(record.role),
    email: asString(record.email),
  };
};

export const mapDashboardNote = (value: unknown): DashboardNoteDto | null => {
  const record = asRecord(value);
  if (!record) return null;
  const id = asString(record.id);
  const content = asString(record.content);
  if (!id || !content) return null;

  const userRecord = asRecord(record.user);
  const clientRecord = asRecord(record.client);

  return {
    id,
    content,
    category: asString(record.category),
    createdAt: asString(record.createdAt) || asString(record.created_at),
    user: userRecord
      ? {
          firstName: asString(userRecord.firstName) || asString(userRecord.first_name),
          lastName: asString(userRecord.lastName) || asString(userRecord.last_name),
        }
      : null,
    client: clientRecord
      ? {
          id: asString(clientRecord.id) || "",
          firstName: asString(clientRecord.firstName) || asString(clientRecord.first_name),
          lastName: asString(clientRecord.lastName) || asString(clientRecord.last_name),
        }
      : null,
  };
};

export const mapDashboardTask = mapTask;
export const mapDashboardClient = mapClient;
