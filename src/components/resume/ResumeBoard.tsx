"use client";

import { useState } from "react";
import {
  formatPeriod,
  formatTime,
  isInPeriod,
  startOf,
  type PeriodUnit,
} from "@/core/period";
import type { Task } from "@/types/task";
import { PeriodPicker } from "./PeriodPicker";

type CompletedTask = Task & { completedAt: number };

/** Tugas selesai, terbaru lebih dulu, dikelompokkan per tanggal. */
function groupByDay(tasks: CompletedTask[]): [number, CompletedTask[]][] {
  const groups = new Map<number, CompletedTask[]>();
  for (const task of tasks.toSorted((a, b) => b.completedAt - a.completedAt)) {
    const day = startOf("day", new Date(task.completedAt)).getTime();
    groups.set(day, [...(groups.get(day) ?? []), task]);
  }
  return [...groups];
}

export function ResumeBoard({ tasks }: { tasks: Task[] | undefined }) {
  const now = new Date();
  const [unit, setUnit] = useState<PeriodUnit>("day");
  // `null` berarti mengikuti waktu sekarang.
  const [selected, setSelected] = useState<Date | null>(null);
  const date = selected ?? now;

  const created = (tasks ?? []).filter((task) =>
    isInPeriod(task.createdAt, unit, date),
  );
  const completed = (tasks ?? []).filter(
    (task): task is CompletedTask =>
      task.completedAt !== null && isInPeriod(task.completedAt, unit, date),
  );
  const firstYear = (tasks ?? []).reduce(
    (year, task) => Math.min(year, new Date(task.createdAt).getFullYear()),
    now.getFullYear(),
  );

  return (
    <main className="flex-1 pb-12">
      <div className="on-brand-area -mt-px pt-6 pb-20">
        <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 sm:px-6">
          <h2 className="text-on-brand-muted">{formatPeriod(unit, date)}</h2>
          <dl className={`flex gap-10 ${tasks ? "" : "invisible"}`}>
            <Stat label="Selesai" value={completed.length} />
            <Stat label="Dibuat" value={created.length} />
          </dl>
        </div>
      </div>
      <div className="mx-auto -mt-12 flex w-full max-w-2xl flex-col gap-6 px-4 sm:px-6">
        <section
          aria-label="Pilih periode"
          className="rounded-xl bg-surface p-4 shadow-lg shadow-brand/10 sm:p-5"
        >
          <PeriodPicker
            unit={unit}
            date={date}
            now={now}
            firstYear={firstYear}
            onUnitChange={setUnit}
            onDateChange={(next) => {
              const isCurrent =
                startOf(unit, next).getTime() === startOf(unit, now).getTime();
              setSelected(isCurrent ? null : next);
            }}
          />
        </section>
        {tasks && (
          <section
            aria-label="Tugas yang selesai"
            className="flex flex-col gap-5"
          >
            {completed.length === 0 && (
              <p className="rounded-xl border border-dashed border-field px-5 py-10 text-center text-muted">
                Tidak ada tugas yang selesai pada periode ini.
              </p>
            )}
            {groupByDay(completed).map(([day, dayTasks]) => (
              <div key={day} className="flex flex-col gap-2">
                <h3 className="flex justify-between gap-4 text-sm font-semibold">
                  {unit === "day"
                    ? "Tugas selesai"
                    : formatPeriod("day", new Date(day))}
                  {unit !== "day" && (
                    <span className="shrink-0 text-muted">
                      {dayTasks.length} selesai
                    </span>
                  )}
                </h3>
                <ul className="divide-y divide-line rounded-xl bg-surface">
                  {dayTasks.map((task) => (
                    <li
                      key={task.id}
                      className="flex justify-between gap-4 px-4 py-3 sm:px-5"
                    >
                      <span className="min-w-0 font-medium wrap-anywhere">
                        {task.title}
                      </span>
                      <time
                        dateTime={new Date(task.completedAt).toISOString()}
                        className="shrink-0 text-muted tabular-nums"
                      >
                        {formatTime(task.completedAt)}
                      </time>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        )}
      </div>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col-reverse gap-1">
      <dt className="text-on-brand-muted">{label}</dt>
      <dd className="display-type text-4xl tabular-nums sm:text-5xl">
        {value}
      </dd>
    </div>
  );
}
