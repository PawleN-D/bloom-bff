import { Hono } from "hono";
import { ok } from "../../shared/http/response";
import type { AppEnv } from "../../types";
import { getNotesBootstrap } from "./service";

export const notesRoutes = new Hono<AppEnv>();

notesRoutes.get("/bootstrap", async (c) => {
  const payload = await getNotesBootstrap(c);
  return ok(c, payload);
});
