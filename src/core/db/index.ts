import Dexie, { type EntityTable } from "dexie";
import type { Task } from "@/types/task";

class TasklistDB extends Dexie {
  tasks!: EntityTable<Task, "id">;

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
  }
}

export const db = new TasklistDB();
