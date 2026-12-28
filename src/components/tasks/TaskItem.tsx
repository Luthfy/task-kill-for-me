"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { taskRepository } from "@/core/repositories";
import type { Task } from "@/types/task";
import { TaskForm } from "./TaskForm";

export function TaskItem({ task }: { task: Task }) {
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
      <li className="py-4">
        <TaskForm
          initialValues={{
            title: task.title,
            description: task.description ?? "",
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
    <li className="flex flex-col gap-2 py-4">
      <div className="flex items-start gap-3">
        <input
          type="checkbox"
          id={`task-${task.id}`}
          className="mt-1 size-4 shrink-0 accent-teal-700"
          checked={task.isCompleted}
          onChange={(event) => {
            const isCompleted = event.target.checked;
            void run(() => taskRepository.update(task.id, { isCompleted }));
          }}
        />
        <div className="min-w-0 flex-1">
          <label
            htmlFor={`task-${task.id}`}
            className={`wrap-anywhere ${task.isCompleted ? "text-neutral-500 line-through dark:text-neutral-400" : ""}`}
          >
            {task.title}
          </label>
          {task.description && (
            <p className="text-sm wrap-anywhere whitespace-pre-wrap text-neutral-600 dark:text-neutral-400">
              {task.description}
            </p>
          )}
        </div>
        {mode === "view" && (
          <div className="flex shrink-0 gap-2">
            <Button
              variant="secondary"
              aria-label={`Edit ${task.title}`}
              onClick={() => setMode("edit")}
            >
              Edit
            </Button>
            <Button
              variant="secondary"
              aria-label={`Hapus ${task.title}`}
              onClick={() => setMode("confirmDelete")}
            >
              Hapus
            </Button>
          </div>
        )}
      </div>
      {mode === "confirmDelete" && (
        <div className="flex flex-wrap items-center justify-end gap-2">
          <p className="text-sm">Hapus tugas ini?</p>
          <Button
            variant="danger"
            onClick={() => run(() => taskRepository.remove(task.id))}
          >
            Ya, hapus
          </Button>
          <Button variant="secondary" autoFocus onClick={() => setMode("view")}>
            Batal
          </Button>
        </div>
      )}
      <p
        role="alert"
        className="text-sm text-red-700 empty:hidden dark:text-red-400"
      >
        {error}
      </p>
    </li>
  );
}
