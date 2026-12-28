export type PeriodUnit = "day" | "month" | "year";

/** Awal periode dalam zona waktu perangkat. `offset` menggeser per periode. */
export function startOf(unit: PeriodUnit, date: Date, offset = 0): Date {
  const year = date.getFullYear();
  if (unit === "year") return new Date(year + offset, 0, 1);
  const month = date.getMonth();
  if (unit === "month") return new Date(year, month + offset, 1);
  return new Date(year, month, date.getDate() + offset);
}

export function isInPeriod(
  timestamp: number,
  unit: PeriodUnit,
  date: Date,
): boolean {
  return (
    timestamp >= startOf(unit, date).getTime() &&
    timestamp < startOf(unit, date, 1).getTime()
  );
}

const PERIOD_FORMATS: Record<PeriodUnit, Intl.DateTimeFormat> = {
  day: new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }),
  month: new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric" }),
  year: new Intl.DateTimeFormat("id-ID", { year: "numeric" }),
};

const dateTimeFormat = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

const timeFormat = new Intl.DateTimeFormat("id-ID", {
  hour: "2-digit",
  minute: "2-digit",
});

const monthFormat = new Intl.DateTimeFormat("id-ID", { month: "long" });

export const MONTH_NAMES = Array.from({ length: 12 }, (_, month) =>
  monthFormat.format(new Date(2026, month, 1)),
);

export const formatPeriod = (unit: PeriodUnit, date: Date) =>
  PERIOD_FORMATS[unit].format(date);
export const formatDateTime = (timestamp: number) =>
  dateTimeFormat.format(timestamp);
export const formatTime = (timestamp: number) => timeFormat.format(timestamp);

/** Nilai untuk `<input type="date">` (yyyy-mm-dd) menurut waktu lokal. */
export function toDateInputValue(date: Date): string {
  const pad = (value: number, length: number) =>
    String(value).padStart(length, "0");
  return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1, 2)}-${pad(date.getDate(), 2)}`;
}

/** Kebalikan `toDateInputValue`; `null` jika kosong. */
export function fromDateInputValue(value: string): Date | null {
  if (!value) return null;
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}
