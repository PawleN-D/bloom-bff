import { Hono } from "hono";
import { ok } from "../../shared/http/response";
import type { AppEnv } from "../../types";
import { getManagerDashboardBootstrap, getWorkerDashboardBootstrap } from "./service";

export const dashboardRoutes = new Hono<AppEnv>();

dashboardRoutes.get("/worker", async (c) => {
  const payload = await getWorkerDashboardBootstrap(c);
  return ok(c, payload);
});

dashboardRoutes.get("/manager", async (c) => {
  const payload = await getManagerDashboardBootstrap(c);
  return ok(c, payload);
});
