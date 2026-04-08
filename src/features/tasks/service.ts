import type { Context } from "hono";
import type { AppEnv } from "../../types";
import { unwrapList } from "../../shared/http/data";
import { UpstreamClient } from "../../shared/http/upstream-client";
import { mapClient, mapTask, mapWorker } from "./mapper";

const MANAGEMENT_ROLES = new Set(["ADMIN", "ORG_OWNER", "SUPER_ADMIN", "MANAGER"]);

type MePayload = {
  role?: string;
};

export const getTasksBootstrap = async (c: Context<AppEnv>) => {
  const upstream = new UpstreamClient(c);
  const me = await upstream.get<MePayload>("/api/auth/me");
  const role = (me?.role || "").toUpperCase();
  const includeWorkers = MANAGEMENT_ROLES.has(role);

  const [tasksRaw, clientsRaw, workersRaw] = await Promise.all([
    upstream.get<unknown>("/api/tasks"),
    upstream.get<unknown>("/api/clients"),
    includeWorkers
      ? upstream.get<unknown>("/api/users", { query: { role: "WORKER", active: "true" } })
      : Promise.resolve([]),
  ]);

  const tasks = unwrapList<unknown>(tasksRaw)
    .map(mapTask)
    .filter((task): task is NonNullable<ReturnType<typeof mapTask>> => task !== null);
  const clients = unwrapList<unknown>(clientsRaw)
    .map(mapClient)
    .filter((client): client is NonNullable<ReturnType<typeof mapClient>> => client !== null);
  const workers = unwrapList<unknown>(workersRaw)
    .map(mapWorker)
    .filter((worker): worker is NonNullable<ReturnType<typeof mapWorker>> => worker !== null);

  return {
    tasks,
    clients,
    workers: includeWorkers ? workers : [],
  };
};
