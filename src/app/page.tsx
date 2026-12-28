import { AppHeader } from "@/components/AppHeader";
import { LockGate } from "@/components/lock/LockGate";
import { TaskBoard } from "@/components/tasks/TaskBoard";

export default function Home() {
  return (
    <LockGate>
      <AppHeader />
      <TaskBoard />
    </LockGate>
  );
}
