import { z } from "zod";

export const qrParamsSchema = z.object({
  code: z.string().min(1, "QR code is required"),
});

export type QrParams = z.infer<typeof qrParamsSchema>;
