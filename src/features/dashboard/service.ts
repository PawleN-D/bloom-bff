import type { Context } from "hono";
import type { AppEnv } from "../../types";
import { unwrapList } from "../../shared/http/data";
import { UpstreamClient } from "../../shared/http/upstream-client";
import {
  mapDashboardClient,
  mapDashboardNote,
  mapDashboardTask,
  mapDashboardUser,
} from "./mapper";

export const getWorkerDashboardBootstrap = async (c: Context<AppEnv>) => {
  const upstream = new UpstreamClient(c);
  const [meRaw, tasksRaw, notesRaw] = await Promise.all([
    upstream.get<unknown>("/api/auth/me"),
    upstream.get<unknown>("/api/tasks"),
    upstream.get<unknown>("/api/notes"),
  ]);

  const tasks = unwrapList<unknown>(tasksRaw)
    .map(mapDashboardTask)
    .filter((task): task is NonNullable<ReturnType<typeof mapDashboardTask>> => task !== null);
  const recentNotes = unwrapList<unknown>(notesRaw)
    .map(mapDashboardNote)
    .filter((note): note is NonNullable<ReturnType<typeof mapDashboardNote>> => note !== null)
    .slice(0, 5);

  return {
    me: mapDashboardUser(meRaw),
    tasks,
    recentNotes,
  };
};

export const getManagerDashboardBootstrap = async (c: Context<AppEnv>) => {
  const upstream = new UpstreamClient(c);
  const [riskSummary, complianceAlerts, staffStats, actions, clientsRaw] = await Promise.all([
    upstream.get<unknown>("/api/manager/risk-summary"),
    upstream.get<unknown>("/api/manager/compliance-alerts"),
    upstream.get<unknown>("/api/manager/staff-stats"),
    upstream.get<unknown>("/api/manager/actions"),
    upstream.get<unknown>("/api/clients"),
  ]);

  const clients = unwrapList<unknown>(clientsRaw)
    .map(mapDashboardClient)
    .filter((client): client is NonNullable<ReturnType<typeof mapDashboardClient>> => client !== null);

  return {
    riskSummary,
    complianceAlerts,
    staffStats,
    actions,
    clients,
  };
};
