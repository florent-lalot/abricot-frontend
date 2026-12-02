"use client";

import { useState } from "react";
import { createTask } from "@/actions/tasks";
import TaskForm from "@/components/tasks/TaskForm";
import Modal from "@/components/ui/Modal";
import type { UserSummary } from "@/lib/projects";

type CreateTaskButtonProps = {
  projectId: string;
  people: UserSummary[];
};

export default function CreateTaskButton({
  projectId,
  people,
}: CreateTaskButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="bg-grey-800 hover:bg-grey-950 h-[50px] rounded-[10px] px-6 text-white transition-colors"
      >
        Créer une tâche
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Créer une tâche">
        <TaskForm
          action={createTask.bind(null, projectId)}
          people={people}
          submitLabel="+ Ajouter une tâche"
          pendingLabel="Ajout…"
          onSuccess={() => setOpen(false)}
        />
      </Modal>
    </>
  );
}
