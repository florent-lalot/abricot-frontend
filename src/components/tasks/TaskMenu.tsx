"use client";

import { useState, useTransition } from "react";
import { deleteTask, updateTask } from "@/actions/tasks";
import TaskForm from "@/components/tasks/TaskForm";
import Modal from "@/components/ui/Modal";
import type { UserSummary } from "@/lib/projects";

export type TaskMenuTask = {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  status: string;
  assigneeIds: string[];
};

type TaskMenuProps = {
  projectId: string;
  task: TaskMenuTask;
  people: UserSummary[];
};

export default function TaskMenu({ projectId, task, people }: TaskMenuProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteError, setDeleteError] = useState<string>();
  const [pending, startTransition] = useTransition();

  function confirmDelete() {
    startTransition(async () => {
      const result = await deleteTask(projectId, task.id);
      if (result.error) {
        setDeleteError(result.error);
      } else {
        setDeleteOpen(false);
      }
    });
  }

  return (
    <div
      className="relative"
      onKeyDown={(event) => {
        if (event.key === "Escape") setMenuOpen(false);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setMenuOpen(false);
        }
      }}
    >
      <button
        type="button"
        aria-expanded={menuOpen}
        aria-label={`Actions pour la tâche ${task.title}`}
        onClick={() => setMenuOpen((value) => !value)}
        className="border-grey-200 hover:bg-grey-100 relative z-10 flex h-14 w-14 items-center justify-center rounded-[10px] border bg-white"
      >
        <svg
          width="16"
          height="4"
          viewBox="0 0 16 4"
          fill="currentColor"
          aria-hidden="true"
        >
          <circle cx="2" cy="2" r="1.5" />
          <circle cx="8" cy="2" r="1.5" />
          <circle cx="14" cy="2" r="1.5" />
        </svg>
      </button>

      {menuOpen && (
        <ul className="border-grey-200 absolute top-full right-0 z-20 mt-1 flex w-40 flex-col rounded-lg border bg-white py-1 shadow-md">
          <li>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setEditOpen(true);
              }}
              className="hover:bg-grey-100 w-full px-4 py-2 text-left text-sm"
            >
              Modifier
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setDeleteError(undefined);
                setDeleteOpen(true);
              }}
              className="hover:bg-grey-100 w-full px-4 py-2 text-left text-sm text-red-700"
            >
              Supprimer
            </button>
          </li>
        </ul>
      )}

      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Modifier"
      >
        <TaskForm
          action={updateTask.bind(null, projectId, task.id)}
          people={people}
          initial={task}
          submitLabel="Enregistrer"
          pendingLabel="Enregistrement…"
          buttonWidth="w-[240px] text-base"
          onSuccess={() => setEditOpen(false)}
        />
      </Modal>

      <Modal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Supprimer la tâche"
      >
        <p className="mb-6">
          Voulez-vous vraiment supprimer la tâche «&nbsp;{task.title}&nbsp;» ?
          Cette action est définitive.
        </p>
        {deleteError && (
          <p role="alert" className="mb-4 text-sm text-red-700">
            {deleteError}
          </p>
        )}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={confirmDelete}
            disabled={pending}
            className="h-[50px] rounded-[10px] bg-red-700 px-6 text-white transition-colors hover:bg-red-800 disabled:opacity-60"
          >
            {pending ? "Suppression…" : "Supprimer"}
          </button>
          <button
            type="button"
            onClick={() => setDeleteOpen(false)}
            className="border-grey-200 hover:bg-grey-100 h-[50px] rounded-[10px] border px-6 transition-colors"
          >
            Annuler
          </button>
        </div>
      </Modal>
    </div>
  );
}
