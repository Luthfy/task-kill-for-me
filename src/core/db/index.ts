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
  }
}

export const db = new TasklistDB();
