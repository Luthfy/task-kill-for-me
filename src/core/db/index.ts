import Dexie, { type EntityTable } from "dexie";
import type { EncryptedPayload } from "@/core/crypto/cipher";
import type { Task } from "@/types/task";
import type { EncryptedRecord } from "./encryptedRecord";

/** Kunci data yang terenkripsi oleh password, beserta parameter PBKDF2-nya. */
export interface VaultRecord {
  id: string;
  salt: Uint8Array<ArrayBuffer>;
  iterations: number;
  wrappedKey: EncryptedPayload;
}

class TasklistDB extends Dexie {
  tasks!: EntityTable<EncryptedRecord, "id">;
  taskGroups!: EntityTable<EncryptedRecord, "id">;
  vault!: EntityTable<VaultRecord, "id">;

  constructor() {
    super("tasklist");
    // Hanya field berindeks yang ditulis di sini. `isCompleted` (boolean) dan
    // `deletedAt` (bisa null) bukan key IndexedDB yang valid, jadi difilter di query.
    this.version(1).stores({
      tasks: "id, createdAt, updatedAt, syncStatus",
    });
    // v2: `completedAt`. Waktu selesai tugas lama tidak pernah dicatat, jadi
    // diperkirakan dari perubahan terakhirnya.
    this.version(2)
      .stores({ tasks: "id, createdAt, updatedAt, syncStatus" })
      .upgrade((tx) =>
        tx
          .table<Task>("tasks")
          .toCollection()
          .modify((task) => {
            task.completedAt = task.isCompleted ? task.updatedAt : null;
          }),
      );
    // v3: isi tugas dan grup dienkripsi, jadi `createdAt` tidak lagi diindeks.
    // Tugas lama dienkripsi saat unlock (lihat `encryptLegacyTasks`).
    this.version(3).stores({
      tasks: "id, updatedAt, syncStatus",
      taskGroups: "id, updatedAt, syncStatus",
      vault: "id",
    });
  }
}

export const db = new TasklistDB();
