interface SegmentedControlProps<T extends string> {
  label: string;
  options: { value: T; label: string; count?: number }[];
  value: T;
  onChange: (value: T) => void;
}

export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
}: SegmentedControlProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex gap-1">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className="min-h-11 flex-1 cursor-pointer rounded-lg px-3 text-sm font-semibold whitespace-nowrap text-muted transition hover:text-ink aria-pressed:bg-ink aria-pressed:text-surface"
        >
          {option.label}
          {option.count !== undefined && (
            <span className="tabular-nums"> {option.count}</span>
          )}
        </button>
      ))}
    </div>
  );
}
