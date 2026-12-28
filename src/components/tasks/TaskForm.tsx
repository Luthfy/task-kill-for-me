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
  titleLabel: string;
  initialValues?: TaskFormValues;
  submitLabel: string;
  onSubmit: (values: TaskFormValues) => Promise<void>;
  /** Diisi saat mengedit: menampilkan tombol Batal dan kolom deskripsi. */
  onCancel?: () => void;
}

const EMPTY: TaskFormValues = { title: "", description: "" };

export function TaskForm({
  titleLabel,
  initialValues = EMPTY,
  submitLabel,
  onSubmit,
  onCancel,
}: TaskFormProps) {
  const id = useId();
  const titleRef = useRef<HTMLInputElement>(null);
  const [values, setValues] = useState(initialValues);
  const [showDescription, setShowDescription] = useState(Boolean(onCancel));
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
      setShowDescription(Boolean(onCancel));
      titleRef.current?.focus();
    } catch {
      setError("Tugas gagal disimpan. Coba lagi.");
    } finally {
      setIsSaving(false);
    }
  }

  const submitButton = (
    <Button type="submit" disabled={isSaving || !values.title.trim()}>
      {submitLabel}
    </Button>
  );

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div className="flex flex-col gap-2">
        <label htmlFor={`${id}-title`} className="text-sm font-semibold">
          {titleLabel}
        </label>
        <div className="flex gap-2">
          <Input
            ref={titleRef}
            id={`${id}-title`}
            autoComplete="off"
            autoFocus
            placeholder="Tulis tugas"
            value={values.title}
            onChange={(event) =>
              setValues({ ...values, title: event.target.value })
            }
          />
          {!onCancel && submitButton}
        </div>
      </div>
      {showDescription ? (
        <div className="flex flex-col gap-2">
          <label
            htmlFor={`${id}-description`}
            className="text-sm font-semibold"
          >
            Deskripsi (opsional)
          </label>
          <Textarea
            id={`${id}-description`}
            rows={3}
            autoFocus={!onCancel}
            value={values.description}
            onChange={(event) =>
              setValues({ ...values, description: event.target.value })
            }
          />
        </div>
      ) : (
        <Button
          variant="quiet"
          className="-mb-2 -ml-3 self-start"
          onClick={() => setShowDescription(true)}
        >
          + Tambah deskripsi
        </Button>
      )}
      <p role="alert" className="text-sm text-danger empty:hidden">
        {error}
      </p>
      {onCancel && (
        <div className="flex gap-2">
          {submitButton}
          <Button variant="secondary" onClick={onCancel}>
            Batal
          </Button>
        </div>
      )}
    </form>
  );
}
