"use client";

import type { ReactNode } from "react";
import { useAuthLockStore } from "@/store/useAuthLockStore";
import { IdleTimerProvider } from "./IdleTimerProvider";
import { LockScreen } from "./LockScreen";

/** Saat terkunci, `children` di-unmount dari DOM, bukan disembunyikan dengan CSS. */
export function LockGate({ children }: { children: ReactNode }) {
  const isLocked = useAuthLockStore((state) => state.isLocked);
  if (isLocked) return <LockScreen />;
  return <IdleTimerProvider>{children}</IdleTimerProvider>;
}
