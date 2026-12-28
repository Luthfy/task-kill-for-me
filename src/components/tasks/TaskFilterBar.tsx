"use client";

import { useUIStore, type TaskFilter } from "@/store/useUIStore";

const FILTERS: { value: TaskFilter; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "active", label: "Aktif" },
  { value: "completed", label: "Selesai" },
];

export function TaskFilterBar({
  counts,
}: {
  counts: Record<TaskFilter, number>;
}) {
  const filter = useUIStore((state) => state.filter);
  const setFilter = useUIStore((state) => state.setFilter);

  return (
    <div role="group" aria-label="Filter tugas" className="flex gap-1">
      {FILTERS.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          aria-pressed={filter === value}
          onClick={() => setFilter(value)}
          className="min-h-11 flex-1 cursor-pointer rounded-lg px-3 text-sm font-semibold whitespace-nowrap text-muted transition hover:text-ink aria-pressed:bg-ink aria-pressed:text-surface"
        >
          {label} <span className="tabular-nums">{counts[value]}</span>
        </button>
      ))}
    </div>
  );
}
