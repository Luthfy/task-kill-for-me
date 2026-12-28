"use client";

import { useState } from "react";
import { NewGroup } from "@/components/groups/NewGroup";
import { SearchIcon } from "@/components/ui/icons";
import { Input } from "@/components/ui/Input";
import { taskRepository } from "@/core/repositories";
import type { Task } from "@/types/task";
import type { TaskGroup } from "@/types/taskGroup";
import { TaskFilterBar } from "./TaskFilterBar";
import { TaskForm } from "./TaskForm";
import { TaskList } from "./TaskList";
import { TaskSummary } from "./TaskSummary";

interface TaskBoardProps {
  tasks: Task[] | undefined;
  groups: TaskGroup[] | undefined;
}

export function TaskBoard({ tasks, groups }: TaskBoardProps) {
  // State lokal, bukan di store: ikut hilang saat aplikasi terkunci.
  const [search, setSearch] = useState("");

  const total = tasks?.length ?? 0;
  const completed = tasks?.filter((task) => task.isCompleted).length ?? 0;

  return (
    <main className="flex-1 pb-12">
      <div className="on-brand-area -mt-px pt-6 pb-20">
        <div className="mx-auto w-full max-w-2xl px-4 sm:px-6">
          <TaskSummary
            total={total}
            completed={completed}
            isLoading={!tasks}
          />
        </div>
      </div>
      <div className="mx-auto -mt-12 flex w-full max-w-2xl flex-col gap-6 px-4 sm:px-6">
        <section className="rounded-xl bg-surface p-4 shadow-lg shadow-brand/10 sm:p-5">
          <TaskForm
            titleLabel="Tugas baru"
            groups={groups ?? []}
            submitLabel="Tambah"
            onSubmit={async ({ title, description, groupId }) => {
              await taskRepository.create({
                title,
                description: description || undefined,
                groupId,
              });
            }}
          />
        </section>
        <section aria-label="Daftar tugas" className="flex flex-col gap-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <TaskFilterBar
              counts={{
                all: total,
                active: total - completed,
                completed,
              }}
            />
            <div className="relative sm:w-56">
              <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-muted">
                <SearchIcon />
              </span>
              <Input
                type="search"
                className="pl-10"
                aria-label="Cari tugas"
                placeholder="Cari tugas"
                autoComplete="off"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
          </div>
          {tasks && groups && (
            <>
              <NewGroup groups={groups} />
              <TaskList tasks={tasks} groups={groups} search={search} />
            </>
          )}
        </section>
      </div>
    </main>
  );
}
