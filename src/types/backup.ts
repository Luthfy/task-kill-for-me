import { z } from "zod";
import { taskSchema } from "./task";
import { taskGroupSchema } from "./taskGroup";

/** Isi file cadangan setelah didekripsi. */
export const backupDataSchema = z.object({
  tasks: z.array(taskSchema),
  taskGroups: z.array(taskGroupSchema),
});

export type BackupData = z.infer<typeof backupDataSchema>;
