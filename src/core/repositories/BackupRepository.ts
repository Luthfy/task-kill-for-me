import type { BackupData } from "@/types/backup";

/** Jumlah record yang ditambahkan, diperbarui, atau dipulihkan. */
export interface ImportResult {
  tasks: number;
  taskGroups: number;
}

export interface BackupRepository {
  /** Semua tugas dan grup yang belum dihapus. */
  exportData(): Promise<BackupData>;
  /** Menggabungkan dengan data yang ada; tidak pernah menghapus. */
  importData(data: BackupData): Promise<ImportResult>;
}
