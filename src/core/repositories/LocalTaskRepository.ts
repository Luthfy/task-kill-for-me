import { db } from "@/core/db";
import {
  createTaskSchema,
  taskSchema,
  updateTaskSchema,
  type CreateTaskInput,
  type Task,
  type UpdateTaskInput,
} from "@/types/task";
import { EncryptedStore } from "./EncryptedStore";
import type { TaskRepository } from "./TaskRepository";

export class LocalTaskRepository implements TaskRepository {
  private readonly store = new EncryptedStore<Task>(db.tasks, taskSchema);

  async list(): Promise<Task[]> {
    const tasks = await this.store.list();
    return tasks.sort((a, b) => b.createdAt - a.createdAt);
  }

  async create(input: CreateTaskInput): Promise<Task> {
    const data = createTaskSchema.parse(input);
    return this.store.create((now) => ({
      ...data,
      isCompleted: false,
      createdAt: now,
      completedAt: null,
    }));
  }

  async update(id: string, changes: UpdateTaskInput): Promise<Task> {
    const data = updateTaskSchema.parse(changes);
    return this.store.update(id, (current, now) => {
      const { isCompleted = current.isCompleted } = data;
      if (isCompleted === current.isCompleted) return data;
      return { ...data, completedAt: isCompleted ? now : null };
    });
  }

  async remove(id: string): Promise<void> {
    await this.store.remove(id);
  }
}
