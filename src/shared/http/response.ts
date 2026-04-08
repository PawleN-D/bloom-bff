import type { Context } from "hono";
import type { AppEnv } from "../../types";

export const ok = <T>(c: Context<AppEnv>, data: T) =>
  c.json(
    {
      data,
      meta: {
        requestId: c.get("requestId"),
      },
    }
  );
