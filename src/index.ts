import { Hono } from "hono";
import { dashboardRoutes } from "./features/dashboard/routes";
import { notesRoutes } from "./features/notes/routes";
import { rosterRoutes } from "./features/roster/routes";
import { tasksRoutes } from "./features/tasks/routes";
import { normalizeErrorResponse } from "./shared/http/errors";
import { ok } from "./shared/http/response";
import { authTenantMiddleware } from "./shared/middleware/auth-tenant";
import { corsMiddleware } from "./shared/middleware/cors";
import { requestIdMiddleware } from "./shared/middleware/request-id";
import type { AppEnv } from "./types";

const app = new Hono<AppEnv>();

app.use("*", requestIdMiddleware);
app.use("*", corsMiddleware);
app.use("/v1/*", authTenantMiddleware);

app.get("/health", (c) => ok(c, { status: "ok" }));

app.route("/v1/tasks", tasksRoutes);
app.route("/v1/dashboard", dashboardRoutes);
app.route("/v1/roster", rosterRoutes);
app.route("/v1/notes", notesRoutes);

app.notFound((c) =>
  c.json(
    {
      error: "Not found",
      requestId: c.get("requestId"),
    },
    404
  )
);

app.onError((error, c) => normalizeErrorResponse(c, error));

export default app;
