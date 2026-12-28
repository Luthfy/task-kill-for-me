"use client";

import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { useUIStore, type TaskFilter } from "@/store/useUIStore";

export function TaskFilterBar({
  counts,
}: {
  counts: Record<TaskFilter, number>;
}) {
  const filter = useUIStore((state) => state.filter);
  const setFilter = useUIStore((state) => state.setFilter);

  return (
    <SegmentedControl
      label="Filter tugas"
      options={[
        { value: "all", label: "Semua", count: counts.all },
        { value: "active", label: "Aktif", count: counts.active },
        { value: "completed", label: "Selesai", count: counts.completed },
      ]}
      value={filter}
      onChange={setFilter}
    />
  );
}
