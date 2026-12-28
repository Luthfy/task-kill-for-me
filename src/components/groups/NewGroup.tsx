"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { taskGroupRepository } from "@/core/repositories";
import type { TaskGroup } from "@/types/taskGroup";
import { GroupForm } from "./GroupForm";

export function NewGroup({ groups }: { groups: TaskGroup[] }) {
  const [isOpen, setIsOpen] = useState(false);

  if (!isOpen) {
    return (
      <Button
        variant="secondary"
        className="self-start"
        onClick={() => setIsOpen(true)}
      >
        + Grup baru
      </Button>
    );
  }

  return (
    <GroupForm
      label="Grup baru"
      submitLabel="Buat grup"
      otherGroups={groups}
      onSubmit={async (name) => {
        await taskGroupRepository.create({ name });
        setIsOpen(false);
      }}
      onCancel={() => setIsOpen(false)}
    />
  );
}
