"use client";

import { useActionState, useEffect } from "react";
import type { ProjectFormState } from "@/actions/projects";
import AssigneePicker from "@/components/tasks/AssigneePicker";
import Field from "@/components/ui/Field";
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

export type TaskFormInitial = {
  title: string;
  description: string;
  dueDate: string;
  status: string;
  assigneeIds: string[];
};

type TaskFormProps = {
  action: (
    prevState: ProjectFormState,
    formData: FormData,
  ) => Promise<ProjectFormState>;
  people: UserSummary[];
  initial?: TaskFormInitial;
  submitLabel: string;
  pendingLabel: string;
  buttonWidth?: string;
  onSuccess: () => void;
};

export default function TaskForm({
  action,
  people,
  initial,
  submitLabel,
  pendingLabel,
  buttonWidth = "w-fit px-6",
  onSuccess,
}: TaskFormProps) {
  const [state, formAction, pending] = useActionState(action, undefined);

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
        defaultValue={state?.values?.title ?? initial?.title}
        error={state?.fieldErrors?.title}
      />
      <Field
        id="description"
        label="Description"
        required
        requiredMark
        defaultValue={state?.values?.description ?? initial?.description}
        error={state?.fieldErrors?.description}
      />
      <Field
        id="dueDate"
        label="Échéance"
        type="date"
        required
        requiredMark
        defaultValue={state?.values?.dueDate ?? initial?.dueDate}
        error={state?.fieldErrors?.dueDate}
      />

      <AssigneePicker people={people} initial={initial?.assigneeIds} />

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
                  (state?.values?.status ?? initial?.status ?? "TODO") ===
                  status.value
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
        className={`bg-grey-800 hover:bg-grey-950 mt-4 h-[50px] ${buttonWidth} rounded-[10px] text-white transition-colors disabled:opacity-60`}
      >
        {pending ? pendingLabel : submitLabel}
      </button>
    </form>
  );
}
