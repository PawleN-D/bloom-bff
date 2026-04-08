import type { Context } from "hono";
import { unwrapList } from "../../shared/http/data";
import { UpstreamClient } from "../../shared/http/upstream-client";
import type { AppEnv } from "../../types";
import { mapNote, mapNotesClient } from "./mapper";

export const getNotesBootstrap = async (c: Context<AppEnv>) => {
  const upstream = new UpstreamClient(c);
  const [notesRaw, clientsRaw] = await Promise.all([
    upstream.get<unknown>("/api/notes"),
    upstream.get<unknown>("/api/clients"),
  ]);

  const notes = unwrapList<unknown>(notesRaw)
    .map(mapNote)
    .filter((note): note is NonNullable<ReturnType<typeof mapNote>> => note !== null);
  const clients = unwrapList<unknown>(clientsRaw)
    .map(mapNotesClient)
    .filter((client): client is NonNullable<ReturnType<typeof mapNotesClient>> => client !== null);

  return { notes, clients };
};
