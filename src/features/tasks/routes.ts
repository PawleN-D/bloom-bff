import { Hono } from "hono";
import { ok } from "../../shared/http/response";
import type { AppEnv } from "../../types";
import { getTasksBootstrap } from "./service";

export const tasksRoutes = new Hono<AppEnv>();

tasksRoutes.get("/bootstrap", async (c) => {
  const payload = await getTasksBootstrap(c);
  return ok(c, payload);
});
