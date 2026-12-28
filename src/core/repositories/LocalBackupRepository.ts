import { db } from "@/core/db";
import type { BackupData } from "@/types/backup";
import { taskSchema, type Task } from "@/types/task";
import { taskGroupSchema, type TaskGroup } from "@/types/taskGroup";
import type { BackupRepository, ImportResult } from "./BackupRepository";
import { EncryptedStore } from "./EncryptedStore";

export class LocalBackupRepository implements BackupRepository {
  private readonly tasks = new EncryptedStore<Task>(db.tasks, taskSchema);
  private readonly taskGroups = new EncryptedStore<TaskGroup>(
    db.taskGroups,
    taskGroupSchema,
  );

  exportData(): Promise<BackupData> {
    return db.transaction("r", db.tasks, db.taskGroups, async () => ({
      tasks: await this.tasks.list(),
      taskGroups: await this.taskGroups.list(),
    }));
  }

  async importData(data: BackupData): Promise<ImportResult> {
    // Satu transaksi: jika gagal di tengah, tidak ada yang berubah.
    return db.transaction("rw", db.tasks, db.taskGroups, async () => {
      const { groups, replacedIds } = resolveGroupNames(
        data.taskGroups,
        await this.taskGroups.list(),
      );
      const tasks = data.tasks.map((task) => ({
        ...task,
        groupId:
          task.groupId && (replacedIds.get(task.groupId) ?? task.groupId),
      }));
      return {
        taskGroups: await this.taskGroups.merge(groups),
        tasks: await this.tasks.merge(tasks),
      };
    });
  }
}

/**
 * Nama grup tidak boleh ganda. Grup baru yang namanya sudah dipakai grup lain
 * dilebur ke grup itu; `replacedIds` memetakan id lamanya.
 */
function resolveGroupNames(incoming: TaskGroup[], existing: TaskGroup[]) {
  const current = new Map(existing.map((group) => [group.id, group]));
  const replacedIds = new Map<string, string>();
  const groups: TaskGroup[] = [];

  for (const group of incoming) {
    const name = group.name.toLowerCase();
    const sameName = [...current.values()].find(
      ({ id, name: other }) => id !== group.id && other.toLowerCase() === name,
    );
    const local = current.get(group.id);
    if (sameName) {
      // Grup yang sudah ada di sini tetap memakai nama lokalnya.
      if (!local) replacedIds.set(group.id, sameName.id);
    } else if (!local || group.updatedAt > local.updatedAt) {
      current.set(group.id, group);
      groups.push(group);
    }
  }
  return { groups, replacedIds };
}
