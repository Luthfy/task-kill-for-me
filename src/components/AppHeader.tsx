"use client";

import { Button } from "@/components/ui/Button";
import { useAuthLockStore } from "@/store/useAuthLockStore";

export function AppHeader() {
  const lock = useAuthLockStore((state) => state.lock);
  return (
    <header className="border-b border-neutral-200 dark:border-neutral-800">
      <div className="mx-auto flex w-full max-w-xl items-center justify-between px-6 py-3">
        <h1 className="text-lg font-semibold">Task Kill For Me</h1>
        <Button variant="secondary" onClick={lock}>
          Lock Now
        </Button>
      </div>
    </header>
  );
}
