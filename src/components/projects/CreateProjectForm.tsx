"use client";

import { useActionState, useEffect } from "react";
import { createProject } from "@/actions/projects";
import ContributorPicker from "@/components/projects/ContributorPicker";
import Field from "@/components/ui/Field";

export default function CreateProjectForm({
  onSuccess,
}: {
  onSuccess: () => void;
}) {
  const [state, formAction, pending] = useActionState(createProject, undefined);

  useEffect(() => {
    if (state?.success) onSuccess();
  }, [state, onSuccess]);

  return (
    <form action={formAction} noValidate className="flex flex-col gap-6">
      <Field
        id="name"
        label="Titre"
        required
        requiredMark
        defaultValue={state?.values?.name}
        error={state?.fieldErrors?.name}
      />
      <Field
        id="description"
        label="Description"
        required
        requiredMark
        defaultValue={state?.values?.description}
        error={state?.fieldErrors?.description}
      />
      <ContributorPicker />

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
        {pending ? "Ajout…" : "Ajouter un projet"}
      </button>
    </form>
  );
}
