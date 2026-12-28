"use client";

import { Button } from "@/components/ui/Button";
import { LockIcon } from "@/components/ui/icons";
import { Wordmark } from "@/components/Wordmark";
import { useAuthLockStore } from "@/store/useAuthLockStore";

export function AppHeader() {
  const lock = useAuthLockStore((state) => state.lock);
  return (
    <header className="on-brand-area">
      <div className="mx-auto flex w-full max-w-2xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Wordmark className="text-xl" />
        <Button variant="onBrand" onClick={lock}>
          <LockIcon />
          Lock Now
        </Button>
      </div>
    </header>
  );
}
