"use client";

import { useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import {
  BackupFileError,
  decryptBackup,
  encryptBackup,
} from "@/core/backup/backupFile";
import { toDateInputValue } from "@/core/period";
import { backupRepository } from "@/core/repositories";

type Action = "export" | "import";

interface Result {
  action: Action;
  message: string;
  isError?: boolean;
}

export function BackupBoard() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [running, setRunning] = useState<Action | null>(null);
  const [result, setResult] = useState<Result | null>(null);

  async function run(action: Action, task: () => Promise<string>) {
    setRunning(action);
    setResult(null);
    try {
      setResult({ action, message: await task() });
    } catch (error) {
      const fallback =
        action === "export"
          ? "Ekspor gagal. Coba lagi."
          : "Impor gagal. Tidak ada data yang diubah.";
      setResult({
        action,
        message: error instanceof BackupFileError ? error.message : fallback,
        isError: true,
      });
    }
    setRunning(null);
  }

  const handleExport = () =>
    run("export", async () => {
      const data = await backupRepository.exportData();
      const date = toDateInputValue(new Date());
      downloadFile(
        `task-kill-for-me-${date}.json`,
        await encryptBackup(data),
      );
      return `${data.tasks.length} tugas dan ${data.taskGroups.length} grup diekspor.`;
    });

  const handleImport = (file: File) =>
    run("import", async () => {
      const data = await decryptBackup(await file.text());
      const { tasks, taskGroups } = await backupRepository.importData(data);
      if (tasks + taskGroups === 0) {
        return "Tidak ada perubahan. Data di sini sudah sama atau lebih baru.";
      }
      return `${tasks} tugas dan ${taskGroups} grup ditambahkan atau diperbarui.`;
    });

  return (
    <main className="flex-1 pb-12">
      <div className="on-brand-area -mt-px pt-6 pb-20">
        <h2 className="mx-auto w-full max-w-2xl px-4 text-on-brand-muted sm:px-6">
          Pindahkan atau simpan salinan tugas
        </h2>
      </div>
      <div className="mx-auto -mt-12 flex w-full max-w-2xl flex-col gap-6 px-4 sm:px-6">
        <BackupSection
          title="Ekspor"
          result={result?.action === "export" ? result : null}
          action={
            <Button disabled={running !== null} onClick={handleExport}>
              {running === "export" ? "Mengekspor…" : "Ekspor data"}
            </Button>
          }
        >
          <p>Unduh semua tugas dan grup sebagai satu file terenkripsi.</p>
          <p>
            Simpan file ini di tempat pribadi. Kuncinya ada di kode situs, jadi
            orang yang punya file dan tahu alamat aplikasi ini bisa membukanya.
          </p>
        </BackupSection>
        <BackupSection
          title="Impor"
          result={result?.action === "import" ? result : null}
          action={
            <>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                aria-label="File cadangan"
                hidden
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  // Agar file yang sama bisa dipilih lagi.
                  event.target.value = "";
                  if (file) void handleImport(file);
                }}
              />
              <Button
                variant="secondary"
                disabled={running !== null}
                onClick={() => fileInputRef.current?.click()}
              >
                {running === "import" ? "Mengimpor…" : "Pilih file cadangan"}
              </Button>
            </>
          }
        >
          <p>
            Isi file digabungkan dengan data di sini. Jika tugas yang sama ada
            di keduanya, versi terbaru yang dipakai. Tugas di file yang sudah
            Anda hapus di sini akan muncul lagi.
          </p>
        </BackupSection>
      </div>
    </main>
  );
}

interface BackupSectionProps {
  title: string;
  children: ReactNode;
  action: ReactNode;
  result: Result | null;
}

function BackupSection({
  title,
  children,
  action,
  result,
}: BackupSectionProps) {
  return (
    <section
      aria-label={title}
      className="flex flex-col items-start gap-4 rounded-xl bg-surface p-4 shadow-lg shadow-brand/10 sm:p-5"
    >
      <h3 className="font-semibold">{title}</h3>
      <div className="flex flex-col gap-2 text-sm text-muted">{children}</div>
      {action}
      <p
        role="status"
        className={`text-sm font-semibold empty:hidden ${result?.isError ? "text-danger" : ""}`}
      >
        {result?.message}
      </p>
    </section>
  );
}

function downloadFile(name: string, content: string) {
  const url = URL.createObjectURL(
    new Blob([content], { type: "application/json" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  // Beri waktu browser mulai mengunduh sebelum URL dicabut.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
