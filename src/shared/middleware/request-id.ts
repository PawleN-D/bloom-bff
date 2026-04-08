import { createMiddleware } from "hono/factory";
import type { AppEnv } from "../../types";

const createRequestId = () => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `req_${Date.now()}_${Math.random().toString(36).slice(2)}`;
};

export const requestIdMiddleware = createMiddleware<AppEnv>(async (c, next) => {
  const requestId = c.req.header("x-request-id") || createRequestId();
  c.set("requestId", requestId);
  await next();
  c.header("x-request-id", requestId);
});
