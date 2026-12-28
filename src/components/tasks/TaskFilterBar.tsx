"use client";

import { Button } from "@/components/ui/Button";
import { useUIStore, type TaskFilter } from "@/store/useUIStore";

const FILTERS: { value: TaskFilter; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "active", label: "Aktif" },
  { value: "completed", label: "Selesai" },
];

export function TaskFilterBar() {
  const filter = useUIStore((state) => state.filter);
  const setFilter = useUIStore((state) => state.setFilter);

  return (
    <div role="group" aria-label="Filter tugas" className="flex gap-2">
      {FILTERS.map(({ value, label }) => (
        <Button
          key={value}
          variant={filter === value ? "primary" : "secondary"}
          aria-pressed={filter === value}
          onClick={() => setFilter(value)}
        >
          {label}
        </Button>
      ))}
    </div>
  );
}
