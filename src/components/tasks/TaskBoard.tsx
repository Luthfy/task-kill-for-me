"use client";

import { useState } from "react";
import { Input } from "@/components/ui/Input";
import { taskRepository } from "@/core/repositories";
import { TaskFilterBar } from "./TaskFilterBar";
import { TaskForm } from "./TaskForm";
import { TaskList } from "./TaskList";

export function TaskBoard() {
  // State lokal, bukan di store: ikut hilang saat aplikasi terkunci.
  const [search, setSearch] = useState("");

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-6 p-6">
      <TaskForm
        submitLabel="Tambah"
        onSubmit={async ({ title, description }) => {
          await taskRepository.create({
            title,
            description: description || undefined,
          });
        }}
      />
      <div className="flex flex-col gap-2">
        <Input
          type="search"
          aria-label="Cari tugas"
          placeholder="Cari tugas"
          autoComplete="off"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <TaskFilterBar />
        <TaskList search={search} />
      </div>
    </main>
  );
}
