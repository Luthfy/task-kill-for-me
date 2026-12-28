import { AppHeader } from "@/components/AppHeader";
import { AppTabs } from "@/components/AppTabs";
import { AppViews } from "@/components/AppViews";
import { LockGate } from "@/components/lock/LockGate";

export default function Home() {
  return (
    <LockGate>
      <AppHeader />
      <AppTabs />
      <AppViews />
    </LockGate>
  );
}
