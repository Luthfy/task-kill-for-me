/** Nama aplikasi; "Task" dicoret, sama seperti tugas yang sudah selesai. */
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <h1 className={`display-type text-balance ${className}`}>
      <span className="relative">
        Task
        <span
          aria-hidden="true"
          className="absolute inset-x-[-0.08em] top-[54%] h-[0.11em] bg-strike"
        />
      </span>{" "}
      Kill For Me
    </h1>
  );
}
