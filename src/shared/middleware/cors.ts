import { createMiddleware } from "hono/factory";
import type { AppEnv } from "../../types";

const parseAllowedOrigins = (value?: string): Set<string> => {
  if (!value) return new Set();
  return new Set(
    value
      .split(",")
      .map((entry) => entry.trim())
      .filter(Boolean)
  );
};

export const corsMiddleware = createMiddleware<AppEnv>(async (c, next) => {
  const origin = c.req.header("origin");
  const allowedOrigins = parseAllowedOrigins(c.env.CORS_ALLOWED_ORIGINS);
  const isAllowed =
    !origin || allowedOrigins.has("*") || (origin ? allowedOrigins.has(origin) : false);

  if (origin && isAllowed) {
    c.header("Access-Control-Allow-Origin", origin);
    c.header("Vary", "Origin");
    c.header(
      "Access-Control-Allow-Headers",
      "Authorization, Content-Type, x-tenant, x-request-id"
    );
    c.header("Access-Control-Allow-Methods", "GET, OPTIONS");
    c.header("Access-Control-Allow-Credentials", "true");
  }

  if (c.req.method === "OPTIONS") {
    return c.body(null, 204);
  }

  await next();
});
