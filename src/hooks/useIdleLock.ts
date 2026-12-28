"use client";

import { useEffect } from "react";

export const DEFAULT_IDLE_TIMEOUT_MS = 5 * 60 * 1000;

const ACTIVITY_EVENTS = [
  "mousemove",
  "mousedown",
  "keydown",
  "touchstart",
  "wheel",
] as const;

/**
 * Memanggil `onIdle` setelah `timeoutMs` tanpa interaksi. Tab yang disembunyikan
 * tidak menerima interaksi, jadi ikut terhitung idle.
 *
 * Timer browser tertunda saat tab di latar belakang atau laptop tidur, sehingga
 * waktu yang berlalu juga diperiksa ketika tab kembali aktif dan sebelum sebuah
 * interaksi dihitung sebagai aktivitas baru.
 */
export function useIdleLock(
  onIdle: () => void,
  timeoutMs: number = DEFAULT_IDLE_TIMEOUT_MS,
) {
  useEffect(() => {
    let lastActivity = Date.now();
    let timer: ReturnType<typeof setTimeout>;

    const check = () => {
      clearTimeout(timer);
      const remaining = lastActivity + timeoutMs - Date.now();
      if (remaining <= 0) {
        onIdle();
        return;
      }
      timer = setTimeout(check, remaining);
    };

    const handleActivity = () => {
      // Timer yang berjalan akan menjadwal ulang dirinya dari `lastActivity`.
      if (Date.now() - lastActivity >= timeoutMs) check();
      else lastActivity = Date.now();
    };

    const options = { capture: true, passive: true };
    timer = setTimeout(check, timeoutMs);
    for (const event of ACTIVITY_EVENTS) {
      window.addEventListener(event, handleActivity, options);
    }
    document.addEventListener("visibilitychange", check);
    window.addEventListener("focus", check);

    return () => {
      clearTimeout(timer);
      for (const event of ACTIVITY_EVENTS) {
        window.removeEventListener(event, handleActivity, options);
      }
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("focus", check);
    };
  }, [onIdle, timeoutMs]);
}
