"use client";

import { Activity } from "react";
import { useTaskGroups } from "@/hooks/useTaskGroups";
import { useTasks } from "@/hooks/useTasks";
import { useUIStore } from "@/store/useUIStore";
import { BackupBoard } from "./backup/BackupBoard";
import { ResumeBoard } from "./resume/ResumeBoard";
import { TaskBoard } from "./tasks/TaskBoard";

/** `Activity` menjaga teks yang sedang diketik saat berpindah tab. */
export function AppViews() {
  const tasks = useTasks();
  const groups = useTaskGroups();
  const view = useUIStore((state) => state.view);

  return (
    <>
      <Activity mode={view === "tasks" ? "visible" : "hidden"}>
        <TaskBoard tasks={tasks} groups={groups} />
      </Activity>
      <Activity mode={view === "resume" ? "visible" : "hidden"}>
        <ResumeBoard tasks={tasks} />
      </Activity>
      <Activity mode={view === "backup" ? "visible" : "hidden"}>
        <BackupBoard />
      </Activity>
    </>
  );
}
