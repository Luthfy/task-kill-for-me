"use client";

import { useUIStore, type TaskFilter } from "@/store/useUIStore";
import type { Task } from "@/types/task";
import { TaskItem } from "./TaskItem";

const MATCHES: Record<TaskFilter, (task: Task) => boolean> = {
  all: () => true,
  active: (task) => !task.isCompleted,
  completed: (task) => task.isCompleted,
};

const EMPTY_MESSAGES: Record<TaskFilter, string> = {
  all: "Tulis tugas pertama di kolom atas, lalu tekan Enter.",
  active: "Tidak ada tugas aktif.",
  completed: "Belum ada yang selesai. Centang tugas untuk mencoretnya.",
};

/** Cocok jika setiap kata pencarian ada di judul atau deskripsi. */
function matchesSearch(task: Task, search: string): boolean {
  const text = `${task.title}\n${task.description ?? ""}`.toLowerCase();
  return search
    .toLowerCase()
    .split(/\s+/)
    .every((word) => text.includes(word));
}

export function TaskList({ tasks, search }: { tasks: Task[]; search: string }) {
  const filter = useUIStore((state) => state.filter);
  const visible = tasks.filter(
    (task) => MATCHES[filter](task) && matchesSearch(task, search),
  );

  if (visible.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-field px-5 py-10 text-center text-muted">
        {search.trim()
          ? "Tidak ada tugas yang cocok dengan pencarian."
          : EMPTY_MESSAGES[filter]}
      </p>
    );
  }

  return (
    <ul className="divide-y divide-line rounded-xl bg-surface">
      {visible.map((task) => (
        <TaskItem key={task.id} task={task} />
      ))}
    </ul>
  );
}
