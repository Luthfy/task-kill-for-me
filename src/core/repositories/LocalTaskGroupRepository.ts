import { db } from "@/core/db";
import {
  taskGroupInputSchema,
  taskGroupSchema,
  type TaskGroup,
  type TaskGroupInput,
} from "@/types/taskGroup";
import { EncryptedStore } from "./EncryptedStore";
import type { TaskGroupRepository } from "./TaskGroupRepository";

export class LocalTaskGroupRepository implements TaskGroupRepository {
  private readonly store = new EncryptedStore<TaskGroup>(
    db.taskGroups,
    taskGroupSchema,
  );

  async list(): Promise<TaskGroup[]> {
    const groups = await this.store.list();
    return groups.sort((a, b) => a.createdAt - b.createdAt);
  }

  async create(input: TaskGroupInput): Promise<TaskGroup> {
    const data = taskGroupInputSchema.parse(input);
    return this.store.create((now) => ({ ...data, createdAt: now }));
  }

  async update(id: string, changes: TaskGroupInput): Promise<TaskGroup> {
    const data = taskGroupInputSchema.parse(changes);
    return this.store.update(id, () => data);
  }

  async remove(id: string): Promise<void> {
    await this.store.remove(id);
  }
}
