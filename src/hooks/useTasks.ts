"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { taskRepository } from "@/core/repositories";

/** Daftar task yang ikut berubah saat IndexedDB berubah; `undefined` selama memuat. */
export function useTasks() {
  return useLiveQuery(() => taskRepository.list(), []);
}
