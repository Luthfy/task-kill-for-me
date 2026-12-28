"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { taskGroupRepository } from "@/core/repositories";

/** Daftar grup yang ikut berubah saat IndexedDB berubah; `undefined` selama memuat. */
export function useTaskGroups() {
  return useLiveQuery(() => taskGroupRepository.list(), []);
}
