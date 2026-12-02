"use client";

import { useActionState, useEffect, useState } from "react";
import { createTask } from "@/actions/tasks";
import AssigneePicker from "@/components/tasks/AssigneePicker";
import Field from "@/components/ui/Field";
import Modal from "@/components/ui/Modal";
import type { UserSummary } from "@/lib/projects";

const STATUSES = [
  { value: "TODO", label: "À faire", style: "bg-error-light text-red-700" },
  {
    value: "IN_PROGRESS",
    label: "En cours",
    style: "bg-warning-light text-amber-800",
  },
  {
    value: "DONE",
    label: "Terminée",
    style: "bg-success-light text-green-800",
  },
];

type CreateTaskButtonProps = {
  projectId: string;
  people: UserSummary[];
};

function CreateTaskForm({
  projectId,
  people,
  onSuccess,
}: CreateTaskButtonProps & { onSuccess: () => void }) {
  const [state, formAction, pending] = useActionState(
    createTask.bind(null, projectId),
    undefined,
  );

  useEffect(() => {
    if (state?.success) onSuccess();
  }, [state, onSuccess]);

  return (
    <form action={formAction} noValidate className="flex flex-col gap-6">
      <Field
        id="title"
        label="Titre"
        required
        requiredMark
        defaultValue={state?.values?.title}
        error={state?.fieldErrors?.title}
      />
      <Field
        id="description"
        label="Description"
        required
        requiredMark
        defaultValue={state?.values?.description}
        error={state?.fieldErrors?.description}
      />
      <Field
        id="dueDate"
        label="Échéance"
        type="date"
        required
        requiredMark
        defaultValue={state?.values?.dueDate}
        error={state?.fieldErrors?.dueDate}
      />

      <AssigneePicker people={people} />

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm">Statut :</legend>
        <div className="flex flex-wrap gap-2">
          {STATUSES.map((status) => (
            <label key={status.value}>
              <input
                type="radio"
                name="status"
                value={status.value}
                defaultChecked={
                  (state?.values?.status ?? "TODO") === status.value
                }
                className="peer sr-only"
              />
              <span
                className={`peer-checked:ring-grey-800 peer-focus-visible:ring-grey-800 block cursor-pointer rounded-full px-3 py-1 text-sm peer-checked:ring-2 peer-focus-visible:ring-2 ${status.style}`}
              >
                {status.label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {state?.error && (
        <p role="alert" className="text-sm text-red-700">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="bg-grey-800 hover:bg-grey-950 mt-4 h-[50px] w-fit rounded-[10px] px-6 text-white transition-colors disabled:opacity-60"
      >
        {pending ? "Ajout…" : "+ Ajouter une tâche"}
      </button>
    </form>
  );
}

export default function CreateTaskButton(props: CreateTaskButtonProps) {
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
        <CreateTaskForm {...props} onSuccess={() => setOpen(false)} />
      </Modal>
    </>
  );
}
