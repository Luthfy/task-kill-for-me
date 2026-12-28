import type { BackupRepository } from "./BackupRepository";
import { LocalBackupRepository } from "./LocalBackupRepository";
import { LocalTaskGroupRepository } from "./LocalTaskGroupRepository";
import { LocalTaskRepository } from "./LocalTaskRepository";
import type { TaskGroupRepository } from "./TaskGroupRepository";
import type { TaskRepository } from "./TaskRepository";

export type { BackupRepository, TaskGroupRepository, TaskRepository };

/** Titik tunggal untuk mengganti implementasi penyimpanan. */
export const taskRepository: TaskRepository = new LocalTaskRepository();
export const taskGroupRepository: TaskGroupRepository =
  new LocalTaskGroupRepository();
export const backupRepository: BackupRepository = new LocalBackupRepository();
