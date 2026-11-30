import { z } from "zod";

export const welcomeParamsSchema = z.object({
  id: z.string().min(1, "Destination ID or slug is required"),
});

export const dashboardQuerySchema = z.object({
  destination: z.string().optional().default("lima"),
});

export type WelcomeParams = z.infer<typeof welcomeParamsSchema>;
export type DashboardQuery = z.infer<typeof dashboardQuerySchema>;
