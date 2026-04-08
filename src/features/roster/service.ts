import type { Context } from "hono";
import { unwrapList } from "../../shared/http/data";
import { UpstreamClient } from "../../shared/http/upstream-client";
import type { AppEnv } from "../../types";
import { mapRosterClient, mapRosterTask, mapRosterWorker } from "./mapper";
import type { RosterBootstrapQuery } from "./schema";

export const getRosterBootstrap = async (
  c: Context<AppEnv>,
  query: RosterBootstrapQuery
) => {
  const upstream = new UpstreamClient(c);

  const [tasksRaw, usersRaw, clientsRaw] = await Promise.all([
    upstream.get<unknown>("/api/tasks", {
      query: {
        startDate: query.startDate,
        endDate: query.endDate,
      },
    }),
    upstream.get<unknown>("/api/users", {
      query: {
        active: "true",
      },
    }),
    upstream.get<unknown>("/api/clients"),
  ]);

  const tasks = unwrapList<unknown>(tasksRaw)
    .map(mapRosterTask)
    .filter((task): task is NonNullable<ReturnType<typeof mapRosterTask>> => task !== null);

  const workers = unwrapList<unknown>(usersRaw)
    .map(mapRosterWorker)
    .filter((worker): worker is NonNullable<ReturnType<typeof mapRosterWorker>> => worker !== null);

  const clients = unwrapList<unknown>(clientsRaw)
    .map(mapRosterClient)
    .filter((client): client is NonNullable<ReturnType<typeof mapRosterClient>> => client !== null);

  return { tasks, workers, clients };
};
