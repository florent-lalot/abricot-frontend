"use client";

import { useState } from "react";
import AiTaskPanel from "@/components/ai/AiTaskPanel";
import Modal from "@/components/ui/Modal";
import { SparkleIcon } from "@/components/ui/icons";
import type { UserSummary } from "@/lib/projects";

type AiTaskButtonProps = {
  projectId: string;
  people: UserSummary[];
};

export default function AiTaskButton({ projectId, people }: AiTaskButtonProps) {
  const [open, setOpen] = useState(false);
  const [hasTasks, setHasTasks] = useState(false);

  function openModal() {
    setHasTasks(false);
    setOpen(true);
  }

  return (
    <>
      <button
        type="button"
        onClick={openModal}
        className="bg-brand-main hover:bg-brand-dark text-grey-950 flex h-[50px] items-center gap-2 rounded-[10px] px-6 transition-colors"
      >
        <SparkleIcon size={14} />
        IA
      </button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        variant="ai"
        title={
          <>
            <SparkleIcon size={20} className="text-brand-main" />
            {hasTasks ? "Vos tâches…" : "Créer une tâche"}
          </>
        }
      >
        <AiTaskPanel
          projectId={projectId}
          people={people}
          onClose={() => setOpen(false)}
          onTasksChange={setHasTasks}
        />
      </Modal>
    </>
  );
}
