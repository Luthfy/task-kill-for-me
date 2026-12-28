import { z } from "zod";

export const syncStatusSchema = z.enum(["pending", "synced"]);

/** Field yang dibutuhkan setiap record agar siap disinkronkan (v2.0). */
export const syncMetadataSchema = z.object({
  updatedAt: z.number().int(), // Unix ms, dasar conflict resolution
  deletedAt: z.number().int().nullable(), // null jika aktif
  syncStatus: syncStatusSchema,
});

const titleSchema = z.string().trim().min(1, "Judul wajib diisi");

export const taskSchema = syncMetadataSchema.extend({
  id: z.uuid(),
  title: titleSchema,
  description: z.string().optional(),
  isCompleted: z.boolean(),
  createdAt: z.number().int(),
  completedAt: z.number().int().nullable(), // null jika belum selesai
});

export const createTaskSchema = z.object({
  title: titleSchema,
  description: z.string().optional(),
});

export const updateTaskSchema = z
  .object({
    title: titleSchema,
    description: z.string(),
    isCompleted: z.boolean(),
  })
  .partial();

export type SyncStatus = z.infer<typeof syncStatusSchema>;
export type SyncMetadata = z.infer<typeof syncMetadataSchema>;
export type Task = z.infer<typeof taskSchema>;
export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
