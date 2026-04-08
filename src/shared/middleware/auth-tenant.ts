import { createMiddleware } from "hono/factory";
import type { AppEnv } from "../../types";
import { HttpError } from "../http/errors";

export const authTenantMiddleware = createMiddleware<AppEnv>(async (c, next) => {
  if (c.req.method === "OPTIONS") {
    return next();
  }

  const authorization = c.req.header("authorization");
  const tenant = c.req.header("x-tenant");

  if (!authorization) {
    throw new HttpError(401, "Missing Authorization header");
  }

  if (!tenant || !tenant.trim()) {
    throw new HttpError(400, "Missing x-tenant header");
  }

  c.set("authToken", authorization);
  c.set("tenant", tenant);

  await next();
});
