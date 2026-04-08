import { asRecord, asString } from "../../shared/schemas/primitives";
import { mapClient } from "../tasks/mapper";

export type NoteDto = {
  id: string;
  content: string;
  category?: string | null;
  createdAt?: string | null;
  clientId?: string | null;
  client?: {
    id: string;
    firstName?: string | null;
    lastName?: string | null;
  } | null;
  user?: {
    firstName?: string | null;
    lastName?: string | null;
  } | null;
};

export const mapNote = (value: unknown): NoteDto | null => {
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
    clientId: asString(record.clientId) || asString(record.client_id),
    client: clientRecord
      ? {
          id: asString(clientRecord.id) || "",
          firstName: asString(clientRecord.firstName) || asString(clientRecord.first_name),
          lastName: asString(clientRecord.lastName) || asString(clientRecord.last_name),
        }
      : null,
    user: userRecord
      ? {
          firstName: asString(userRecord.firstName) || asString(userRecord.first_name),
          lastName: asString(userRecord.lastName) || asString(userRecord.last_name),
        }
      : null,
  };
};

export const mapNotesClient = mapClient;
