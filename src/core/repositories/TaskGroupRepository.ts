import type { TaskGroup, TaskGroupInput } from "@/types/taskGroup";

/** Kontrak penyimpanan grup. UI hanya boleh bergantung pada interface ini. */
export interface TaskGroupRepository {
  /** Semua grup yang belum dihapus, terlama lebih dulu. */
  list(): Promise<TaskGroup[]>;
  create(input: TaskGroupInput): Promise<TaskGroup>;
  /** Melempar error jika grup tidak ada atau sudah dihapus. */
  update(id: string, changes: TaskGroupInput): Promise<TaskGroup>;
  /**
   * Soft delete. Tugas di dalamnya tidak diubah; `groupId` yang menunjuk grup
   * terhapus dianggap tanpa grup.
   */
  remove(id: string): Promise<void>;
}
