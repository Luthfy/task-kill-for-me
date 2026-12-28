"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";

interface TaskFormValues {
  title: string;
  description: string;
}

interface TaskFormProps {
  initialValues?: TaskFormValues;
  submitLabel: string;
  onSubmit: (values: TaskFormValues) => Promise<void>;
  /** Jika diisi, tombol Batal ditampilkan. */
  onCancel?: () => void;
}

const EMPTY: TaskFormValues = { title: "", description: "" };

export function TaskForm({
  initialValues = EMPTY,
  submitLabel,
  onSubmit,
  onCancel,
}: TaskFormProps) {
  const id = useId();
  const titleRef = useRef<HTMLInputElement>(null);
  const [values, setValues] = useState(initialValues);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setIsSaving(true);
    setError(null);
    try {
      await onSubmit({
        title: values.title.trim(),
        description: values.description.trim(),
      });
      setValues(initialValues);
      titleRef.current?.focus();
    } catch {
      setError("Tugas gagal disimpan. Coba lagi.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <label htmlFor={`${id}-title`} className="text-sm font-medium">
          Judul
        </label>
        <Input
          ref={titleRef}
          id={`${id}-title`}
          autoComplete="off"
          autoFocus
          value={values.title}
          onChange={(event) =>
            setValues({ ...values, title: event.target.value })
          }
        />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor={`${id}-description`} className="text-sm font-medium">
          Deskripsi (opsional)
        </label>
        <Textarea
          id={`${id}-description`}
          rows={2}
          value={values.description}
          onChange={(event) =>
            setValues({ ...values, description: event.target.value })
          }
        />
      </div>
      <p
        role="alert"
        className="text-sm text-red-700 empty:hidden dark:text-red-400"
      >
        {error}
      </p>
      <div className="flex gap-2">
        <Button type="submit" disabled={isSaving || !values.title.trim()}>
          {submitLabel}
        </Button>
        {onCancel && (
          <Button variant="secondary" onClick={onCancel}>
            Batal
          </Button>
        )}
      </div>
    </form>
  );
}
