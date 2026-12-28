function headline(total: number, remaining: number): string {
  if (total === 0) return "Belum ada tugas";
  if (remaining === 0) return "Semua beres";
  return `${remaining} tugas tersisa`;
}

interface TaskSummaryProps {
  total: number;
  completed: number;
  /** Ruangnya tetap disediakan saat memuat agar tata letak tidak bergeser. */
  isLoading: boolean;
}

export function TaskSummary({ total, completed, isLoading }: TaskSummaryProps) {
  return (
    <div className={`flex flex-col gap-3 ${isLoading ? "invisible" : ""}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="display-type text-4xl sm:text-5xl">
          {headline(total, total - completed)}
        </h2>
        <p className="text-on-brand-muted">
          {completed} dari {total} selesai
        </p>
      </div>
      <div
        role="progressbar"
        aria-label="Tugas selesai"
        aria-valuemin={0}
        aria-valuemax={Math.max(total, 1)}
        aria-valuenow={completed}
        className="h-1.5 overflow-hidden rounded-full bg-on-brand/20"
      >
        <div
          className="h-full origin-left rounded-full bg-strike transition-transform duration-300 motion-reduce:transition-none"
          style={{ transform: `scaleX(${total ? completed / total : 0})` }}
        />
      </div>
    </div>
  );
}
