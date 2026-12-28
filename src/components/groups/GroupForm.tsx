"use client";

import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { TaskGroup } from "@/types/taskGroup";

interface GroupFormProps {
  label: string;
  submitLabel: string;
  initialName?: string;
  /** Grup lain, untuk mencegah nama ganda. */
  otherGroups: TaskGroup[];
  onSubmit: (name: string) => Promise<void>;
  onCancel: () => void;
}

export function GroupForm({
  label,
  submitLabel,
  initialName = "",
  otherGroups,
  onSubmit,
  onCancel,
}: GroupFormProps) {
  const id = useId();
  const [name, setName] = useState(initialName);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = name.trim();
    const isTaken = otherGroups.some(
      (group) => group.name.toLowerCase() === trimmed.toLowerCase(),
    );
    if (isTaken) {
      setError("Nama grup sudah dipakai.");
      return;
    }
    setIsSaving(true);
    setError(null);
    try {
      await onSubmit(trimmed);
    } catch {
      setError("Grup gagal disimpan. Coba lagi.");
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      <div className="flex flex-wrap gap-2">
        <Input
          id={id}
          className="basis-48 flex-1"
          autoComplete="off"
          autoFocus
          placeholder="Nama grup"
          value={name}
          onChange={(event) => setName(event.target.value)}
          aria-invalid={error !== null}
          aria-describedby={`${id}-error`}
        />
        <Button type="submit" disabled={isSaving || !name.trim()}>
          {submitLabel}
        </Button>
        <Button variant="secondary" onClick={onCancel}>
          Batal
        </Button>
      </div>
      <p
        id={`${id}-error`}
        role="alert"
        className="text-sm text-danger empty:hidden"
      >
        {error}
      </p>
    </form>
  );
}
