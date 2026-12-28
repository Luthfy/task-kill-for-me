"use client";

import { useTasks } from "@/hooks/useTasks";
import { useUIStore, type TaskFilter } from "@/store/useUIStore";
import type { Task } from "@/types/task";
import { TaskItem } from "./TaskItem";

const MATCHES: Record<TaskFilter, (task: Task) => boolean> = {
  all: () => true,
  active: (task) => !task.isCompleted,
  completed: (task) => task.isCompleted,
};

const EMPTY_MESSAGES: Record<TaskFilter, string> = {
  all: "Belum ada tugas. Tambahkan tugas pertama di atas.",
  active: "Tidak ada tugas aktif.",
  completed: "Belum ada tugas yang selesai.",
};

/** Cocok jika setiap kata pencarian ada di judul atau deskripsi. */
function matchesSearch(task: Task, search: string): boolean {
  const text = `${task.title}\n${task.description ?? ""}`.toLowerCase();
  return search
    .toLowerCase()
    .split(/\s+/)
    .every((word) => text.includes(word));
}

export function TaskList({ search }: { search: string }) {
  const tasks = useTasks();
  const filter = useUIStore((state) => state.filter);

  if (!tasks) return null; // IndexedDB masih dimuat

  const visible = tasks.filter(
    (task) => MATCHES[filter](task) && matchesSearch(task, search),
  );
  if (visible.length === 0) {
    return (
      <p className="py-4 text-neutral-600 dark:text-neutral-400">
        {search.trim()
          ? "Tidak ada tugas yang cocok dengan pencarian."
          : EMPTY_MESSAGES[filter]}
      </p>
    );
  }

  return (
    <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
      {visible.map((task) => (
        <TaskItem key={task.id} task={task} />
      ))}
    </ul>
  );
}
