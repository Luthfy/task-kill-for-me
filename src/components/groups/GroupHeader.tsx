"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { EditIcon, TrashIcon } from "@/components/ui/icons";
import { taskGroupRepository } from "@/core/repositories";
import type { TaskGroup } from "@/types/taskGroup";
import { GroupForm } from "./GroupForm";

interface GroupHeaderProps {
  group: TaskGroup;
  groups: TaskGroup[];
  /** Jumlah tugas yang sedang tampil di grup ini. */
  count: number;
}

export function GroupHeader({ group, groups, count }: GroupHeaderProps) {
  const [mode, setMode] = useState<"view" | "edit" | "confirmDelete">("view");
  const [error, setError] = useState<string | null>(null);

  if (mode === "edit") {
    return (
      <GroupForm
        label="Ubah nama grup"
        submitLabel="Simpan"
        initialName={group.name}
        otherGroups={groups.filter(({ id }) => id !== group.id)}
        onSubmit={async (name) => {
          await taskGroupRepository.update(group.id, { name });
          setMode("view");
        }}
        onCancel={() => setMode("view")}
      />
    );
  }

  async function handleDelete() {
    setError(null);
    try {
      await taskGroupRepository.remove(group.id);
    } catch {
      setError("Grup gagal dihapus. Coba lagi.");
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex min-h-11 items-center justify-between gap-2">
        <GroupTitle name={group.name} count={count} />
        {mode === "view" && (
          <div className="flex shrink-0">
            <Button
              variant="quiet"
              aria-label={`Ubah nama grup ${group.name}`}
              title="Ubah nama grup"
              onClick={() => setMode("edit")}
            >
              <EditIcon />
            </Button>
            <Button
              variant="quiet"
              aria-label={`Hapus grup ${group.name}`}
              title="Hapus grup"
              onClick={() => setMode("confirmDelete")}
            >
              <TrashIcon />
            </Button>
          </div>
        )}
      </div>
      {mode === "confirmDelete" && (
        <div className="flex flex-wrap items-center gap-2 pb-1">
          <p className="mr-auto text-sm font-semibold">
            Hapus grup ini? Tugasnya tetap ada di Tanpa grup.
          </p>
          <Button variant="secondary" autoFocus onClick={() => setMode("view")}>
            Batal
          </Button>
          <Button variant="danger" onClick={handleDelete}>
            Ya, hapus
          </Button>
        </div>
      )}
      <p role="alert" className="text-sm text-danger empty:hidden">
        {error}
      </p>
    </div>
  );
}

export function GroupTitle({ name, count }: { name: string; count: number }) {
  return (
    <h3 className="min-w-0 font-semibold wrap-anywhere">
      {name}{" "}
      <span className="font-normal text-muted tabular-nums">{count}</span>
    </h3>
  );
}
