"use client";

import type { ReactNode } from "react";
import { GroupHeader, GroupTitle } from "@/components/groups/GroupHeader";
import { useUIStore, type TaskFilter } from "@/store/useUIStore";
import type { Task } from "@/types/task";
import type { TaskGroup } from "@/types/taskGroup";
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

interface TaskListProps {
  tasks: Task[];
  groups: TaskGroup[];
  search: string;
}

export function TaskList({ tasks, groups, search }: TaskListProps) {
  const filter = useUIStore((state) => state.filter);
  const isSearching = search.trim() !== "";
  const visible = tasks.filter(
    (task) => MATCHES[filter](task) && matchesSearch(task, search),
  );
  // Grup kosong hanya berguna saat semua tugas sedang ditampilkan.
  const showEmptyGroups = filter === "all" && !isSearching;

  if (visible.length === 0 && !(showEmptyGroups && groups.length > 0)) {
    return (
      <EmptyMessage>
        {isSearching
          ? "Tidak ada tugas yang cocok dengan pencarian."
          : EMPTY_MESSAGES[filter]}
      </EmptyMessage>
    );
  }

  const groupIds = new Set(groups.map((group) => group.id));
  // Termasuk tugas yang grupnya sudah dihapus.
  const ungrouped = visible.filter(
    ({ groupId }) => groupId === null || !groupIds.has(groupId),
  );

  return (
    <div className="flex flex-col gap-5">
      {groups.map((group) => {
        const groupTasks = visible.filter((task) => task.groupId === group.id);
        if (groupTasks.length === 0 && !showEmptyGroups) return null;
        return (
          <section
            key={group.id}
            aria-label={`Grup ${group.name}`}
            className="flex flex-col gap-1"
          >
            <GroupHeader
              group={group}
              groups={groups}
              count={groupTasks.length}
            />
            {groupTasks.length > 0 ? (
              <TaskItems tasks={groupTasks} groups={groups} />
            ) : (
              <EmptyMessage>Belum ada tugas di grup ini.</EmptyMessage>
            )}
          </section>
        );
      })}
      {ungrouped.length > 0 && (
        <section
          aria-label={groups.length > 0 ? "Tanpa grup" : undefined}
          className="flex flex-col gap-3"
        >
          {groups.length > 0 && (
            <GroupTitle name="Tanpa grup" count={ungrouped.length} />
          )}
          <TaskItems tasks={ungrouped} groups={groups} />
        </section>
      )}
    </div>
  );
}

function TaskItems({ tasks, groups }: { tasks: Task[]; groups: TaskGroup[] }) {
  return (
    <ul className="divide-y divide-line rounded-xl bg-surface">
      {tasks.map((task) => (
        <TaskItem key={task.id} task={task} groups={groups} />
      ))}
    </ul>
  );
}

function EmptyMessage({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-xl border border-dashed border-field px-5 py-8 text-center text-muted">
      {children}
    </p>
  );
}
