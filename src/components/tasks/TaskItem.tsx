"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { EditIcon, TrashIcon } from "@/components/ui/icons";
import { formatDateTime } from "@/core/period";
import { taskRepository } from "@/core/repositories";
import type { Task } from "@/types/task";
import type { TaskGroup } from "@/types/taskGroup";
import { TaskForm } from "./TaskForm";

interface TaskItemProps {
  task: Task;
  groups: TaskGroup[];
}

export function TaskItem({ task, groups }: TaskItemProps) {
  const [mode, setMode] = useState<"view" | "edit" | "confirmDelete">("view");
  const [error, setError] = useState<string | null>(null);

  async function run(action: () => Promise<unknown>) {
    setError(null);
    try {
      await action();
    } catch {
      setError("Perubahan gagal disimpan. Coba lagi.");
    }
  }

  if (mode === "edit") {
    return (
      <li className="p-4 sm:px-5">
        <TaskForm
          titleLabel="Edit tugas"
          groups={groups}
          initialValues={{
            title: task.title,
            description: task.description ?? "",
            groupId: task.groupId,
          }}
          submitLabel="Simpan"
          onSubmit={async (values) => {
            await taskRepository.update(task.id, values);
            setMode("view");
          }}
          onCancel={() => setMode("view")}
        />
      </li>
    );
  }

  return (
    <li className="flex flex-col gap-2 py-2 pr-2 pl-4 sm:pr-3 sm:pl-5">
      <div className="flex items-start gap-1">
        <label className="flex min-w-0 flex-1 cursor-pointer gap-3 py-2.5">
          <input
            type="checkbox"
            aria-label={task.title}
            className="size-6 shrink-0 cursor-pointer accent-action"
            checked={task.isCompleted}
            onChange={(event) => {
              const isCompleted = event.target.checked;
              void run(() => taskRepository.update(task.id, { isCompleted }));
            }}
          />
          <span className="min-w-0">
            <span
              data-struck={task.isCompleted}
              className={`strike-line font-medium wrap-anywhere ${task.isCompleted ? "text-muted" : ""}`}
            >
              {task.title}
            </span>
            {task.description && (
              <span className="mt-0.5 block text-sm wrap-anywhere whitespace-pre-wrap text-muted">
                {task.description}
              </span>
            )}
            <span className="mt-1 flex flex-wrap gap-x-3 text-xs text-muted">
              <Timestamp label="Dibuat" value={task.createdAt} />
              {task.completedAt !== null && (
                <Timestamp label="Selesai" value={task.completedAt} />
              )}
            </span>
          </span>
        </label>
        {mode === "view" && (
          <div className="flex shrink-0">
            <Button
              variant="quiet"
              aria-label={`Edit ${task.title}`}
              title="Edit"
              onClick={() => setMode("edit")}
            >
              <EditIcon />
            </Button>
            <Button
              variant="quiet"
              aria-label={`Hapus ${task.title}`}
              title="Hapus"
              onClick={() => setMode("confirmDelete")}
            >
              <TrashIcon />
            </Button>
          </div>
        )}
      </div>
      {mode === "confirmDelete" && (
        <div className="flex flex-wrap items-center gap-2 pb-2">
          <p className="mr-auto text-sm font-semibold">Hapus tugas ini?</p>
          <Button variant="secondary" autoFocus onClick={() => setMode("view")}>
            Batal
          </Button>
          <Button
            variant="danger"
            onClick={() => run(() => taskRepository.remove(task.id))}
          >
            Ya, hapus
          </Button>
        </div>
      )}
      <p role="alert" className="text-sm text-danger empty:hidden">
        {error}
      </p>
    </li>
  );
}

function Timestamp({ label, value }: { label: string; value: number }) {
  return (
    <span className="whitespace-nowrap">
      {label}{" "}
      <time dateTime={new Date(value).toISOString()}>
        {formatDateTime(value)}
      </time>
    </span>
  );
}
