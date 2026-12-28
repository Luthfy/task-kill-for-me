import { z } from "zod";
import { syncMetadataSchema } from "./sync";

export const taskGroupInputSchema = z.object({
  name: z.string().trim().min(1, "Nama grup wajib diisi"),
});

export const taskGroupSchema = syncMetadataSchema.extend({
  id: z.uuid(),
  ...taskGroupInputSchema.shape,
  createdAt: z.number().int(),
});

export type TaskGroup = z.infer<typeof taskGroupSchema>;
export type TaskGroupInput = z.infer<typeof taskGroupInputSchema>;
