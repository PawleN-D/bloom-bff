import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { ok } from "../../shared/http/response";
import type { AppEnv } from "../../types";
import { rosterBootstrapQuerySchema } from "./schema";
import { getRosterBootstrap } from "./service";

export const rosterRoutes = new Hono<AppEnv>();

rosterRoutes.get(
  "/bootstrap",
  zValidator("query", rosterBootstrapQuerySchema),
  async (c) => {
    const query = c.req.valid("query");
    const payload = await getRosterBootstrap(c, query);
    return ok(c, payload);
  }
);
