"use client";

import { useUIStore, type AppView } from "@/store/useUIStore";

const TABS: { value: AppView; label: string }[] = [
  { value: "tasks", label: "Tugas" },
  { value: "resume", label: "Resume" },
  { value: "backup", label: "Cadangan" },
];

export function AppTabs() {
  const view = useUIStore((state) => state.view);
  const setView = useUIStore((state) => state.setView);

  return (
    <nav aria-label="Tampilan" className="on-brand-area -mt-px">
      <div className="mx-auto flex w-full max-w-2xl gap-6 px-4 sm:px-6">
        {TABS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-current={view === value ? "page" : undefined}
            onClick={() => setView(value)}
            className="min-h-11 cursor-pointer border-b-4 border-transparent font-semibold text-on-brand-muted transition hover:text-on-brand aria-[current=page]:border-strike aria-[current=page]:text-on-brand"
          >
            {label}
          </button>
        ))}
      </div>
    </nav>
  );
}
