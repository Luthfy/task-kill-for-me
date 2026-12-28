import { LocalTaskRepository } from "./LocalTaskRepository";
import type { TaskRepository } from "./TaskRepository";

export type { TaskRepository };

/** Titik tunggal untuk mengganti implementasi penyimpanan. */
export const taskRepository: TaskRepository = new LocalTaskRepository();
