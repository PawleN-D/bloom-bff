import { z } from "zod";

export const rosterBootstrapQuerySchema = z.object({
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
});

export type RosterBootstrapQuery = z.infer<typeof rosterBootstrapQuerySchema>;
