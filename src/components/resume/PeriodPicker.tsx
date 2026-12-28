"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/Button";
import { NextIcon, PreviousIcon } from "@/components/ui/icons";
import { fieldStyles } from "@/components/ui/Input";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import {
  fromDateInputValue,
  MONTH_NAMES,
  startOf,
  toDateInputValue,
  type PeriodUnit,
} from "@/core/period";

const UNITS: { value: PeriodUnit; label: string }[] = [
  { value: "day", label: "Hari" },
  { value: "month", label: "Bulan" },
  { value: "year", label: "Tahun" },
];

const CURRENT_LABELS: Record<PeriodUnit, string> = {
  day: "Hari ini",
  month: "Bulan ini",
  year: "Tahun ini",
};

const controlStyles = `${fieldStyles} min-h-11`;

interface PeriodPickerProps {
  unit: PeriodUnit;
  date: Date;
  now: Date;
  /** Tahun paling awal yang bisa dipilih. */
  firstYear: number;
  onUnitChange: (unit: PeriodUnit) => void;
  onDateChange: (date: Date) => void;
}

export function PeriodPicker({
  unit,
  date,
  now,
  firstYear,
  onUnitChange,
  onDateChange,
}: PeriodPickerProps) {
  const year = date.getFullYear();
  const currentYear = now.getFullYear();
  const isCurrent =
    startOf(unit, date).getTime() === startOf(unit, now).getTime();
  const isFirst = startOf(unit, date).getTime() <= new Date(firstYear, 0, 1).getTime();

  return (
    <div className="flex flex-col gap-4">
      <SegmentedControl
        label="Jenis periode"
        options={UNITS}
        value={unit}
        onChange={onUnitChange}
      />
      <div className="flex gap-2">
        <Button
          variant="secondary"
          className="px-3"
          aria-label="Periode sebelumnya"
          disabled={isFirst}
          onClick={() => onDateChange(startOf(unit, date, -1))}
        >
          <PreviousIcon />
        </Button>
        <div className="flex min-w-0 flex-1 flex-wrap gap-2">
          {unit === "day" && (
            <DayInput
              date={date}
              min={new Date(firstYear, 0, 1)}
              max={now}
              onChange={onDateChange}
            />
          )}
          {unit === "month" && (
            <select
              aria-label="Bulan"
              className={`${controlStyles} min-w-32 flex-3`}
              value={date.getMonth()}
              onChange={(event) =>
                onDateChange(new Date(year, Number(event.target.value), 1))
              }
            >
              {MONTH_NAMES.map((name, month) => (
                <option
                  key={name}
                  value={month}
                  disabled={year === currentYear && month > now.getMonth()}
                >
                  {name}
                </option>
              ))}
            </select>
          )}
          {unit !== "day" && (
            <select
              aria-label="Tahun"
              className={`${controlStyles} min-w-20 flex-2`}
              value={year}
              onChange={(event) => {
                const next = new Date(
                  Number(event.target.value),
                  date.getMonth(),
                  1,
                );
                onDateChange(next > now ? now : next);
              }}
            >
              {Array.from({ length: currentYear - firstYear + 1 }, (_, i) => (
                <option key={i} value={currentYear - i}>
                  {currentYear - i}
                </option>
              ))}
            </select>
          )}
        </div>
        <Button
          variant="secondary"
          className="px-3"
          aria-label="Periode berikutnya"
          disabled={isCurrent}
          onClick={() => onDateChange(startOf(unit, date, 1))}
        >
          <NextIcon />
        </Button>
      </div>
      {!isCurrent && (
        <Button
          variant="quiet"
          className="-my-2 -ml-3 self-start"
          onClick={() => onDateChange(now)}
        >
          Kembali ke {CURRENT_LABELS[unit].toLowerCase()}
        </Button>
      )}
    </div>
  );
}

interface DayInputProps {
  date: Date;
  min: Date;
  max: Date;
  onChange: (date: Date) => void;
}

/**
 * Tidak dikontrol React: saat tahun diketik angka demi angka, nilainya sempat
 * berada di luar rentang dan tidak boleh ditimpa sebelum selesai.
 */
function DayInput({ date, min, max, onChange }: DayInputProps) {
  const ref = useRef<HTMLInputElement>(null);
  const value = toDateInputValue(date);

  useEffect(() => {
    if (ref.current && ref.current.value !== value) ref.current.value = value;
  }, [value]);

  return (
    <input
      ref={ref}
      type="date"
      aria-label="Tanggal"
      className={controlStyles}
      defaultValue={value}
      min={toDateInputValue(min)}
      max={toDateInputValue(max)}
      onChange={(event) => {
        const next = fromDateInputValue(event.target.value);
        if (next && next >= min && next <= max) onChange(next);
      }}
      onBlur={(event) => {
        event.target.value = value;
      }}
    />
  );
}
