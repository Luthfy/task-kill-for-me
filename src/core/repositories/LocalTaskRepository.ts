import { db } from "@/core/db";
import {
  createTaskSchema,
  updateTaskSchema,
  type CreateTaskInput,
  type Task,
  type UpdateTaskInput,
} from "@/types/task";
import type { TaskRepository } from "./TaskRepository";

export class LocalTaskRepository implements TaskRepository {
  async list(): Promise<Task[]> {
    return db.tasks
      .orderBy("createdAt")
      .reverse()
      .filter((task) => task.deletedAt === null)
      .toArray();
  }

  async create(input: CreateTaskInput): Promise<Task> {
    const data = createTaskSchema.parse(input);
    const now = Date.now();
    const task: Task = {
      ...data,
      id: crypto.randomUUID(),
      isCompleted: false,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
      syncStatus: "pending",
    };
    await db.tasks.add(task);
    return task;
  }

  async update(id: string, changes: UpdateTaskInput): Promise<Task> {
    return this.write(id, updateTaskSchema.parse(changes));
  }

  async remove(id: string): Promise<void> {
    await this.write(id, { deletedAt: Date.now() });
  }

  /** Setiap perubahan memperbarui `updatedAt` dan menandai record belum tersinkron. */
  private async write(id: string, changes: Partial<Task>): Promise<Task> {
    return db.transaction("rw", db.tasks, async () => {
      const current = await db.tasks.get(id);
      if (!current || current.deletedAt !== null) {
        throw new Error(`Task tidak ditemukan: ${id}`);
      }
      const next: Task = {
        ...current,
        ...changes,
        updatedAt: Date.now(),
        syncStatus: "pending",
      };
      await db.tasks.put(next);
      return next;
    });
  }
}
