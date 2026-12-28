import { z } from "zod";
import { syncMetadataSchema } from "./sync";

const titleSchema = z.string().trim().min(1, "Judul wajib diisi");

/** null berarti tanpa grup. Bisa menunjuk grup yang sudah dihapus. */
const groupIdSchema = z.uuid().nullable();

export const taskSchema = syncMetadataSchema.extend({
  id: z.uuid(),
  title: titleSchema,
  description: z.string().optional(),
  groupId: groupIdSchema,
  isCompleted: z.boolean(),
  createdAt: z.number().int(),
  completedAt: z.number().int().nullable(), // null jika belum selesai
});

export const createTaskSchema = z.object({
  title: titleSchema,
  description: z.string().optional(),
  groupId: groupIdSchema,
});

export const updateTaskSchema = z
  .object({
    title: titleSchema,
    description: z.string(),
    groupId: groupIdSchema,
    isCompleted: z.boolean(),
  })
  .partial();

export type Task = z.infer<typeof taskSchema>;
export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
