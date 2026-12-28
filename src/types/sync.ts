import { z } from "zod";

export const syncStatusSchema = z.enum(["pending", "synced"]);

/** Field yang dibutuhkan setiap record agar siap disinkronkan (v2.0). */
export const syncMetadataSchema = z.object({
  updatedAt: z.number().int(), // Unix ms, dasar conflict resolution
  deletedAt: z.number().int().nullable(), // null jika aktif
  syncStatus: syncStatusSchema,
});

export type SyncStatus = z.infer<typeof syncStatusSchema>;
export type SyncMetadata = z.infer<typeof syncMetadataSchema>;
