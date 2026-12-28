"use client";

import type { ReactNode } from "react";
import { useIdleLock } from "@/hooks/useIdleLock";
import { useAuthLockStore } from "@/store/useAuthLockStore";

export function IdleTimerProvider({ children }: { children: ReactNode }) {
  useIdleLock(useAuthLockStore((state) => state.lock));
  return children;
}
