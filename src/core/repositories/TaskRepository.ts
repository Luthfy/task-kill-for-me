import type { CreateTaskInput, Task, UpdateTaskInput } from "@/types/task";

/** Kontrak penyimpanan task. UI hanya boleh bergantung pada interface ini. */
export interface TaskRepository {
  /** Semua task yang belum dihapus, terbaru lebih dulu. */
  list(): Promise<Task[]>;
  create(input: CreateTaskInput): Promise<Task>;
  /** Melempar error jika task tidak ada atau sudah dihapus. */
  update(id: string, changes: UpdateTaskInput): Promise<Task>;
  /** Soft delete: mengisi `deletedAt`, record tetap tersimpan untuk sync. */
  remove(id: string): Promise<void>;
}
