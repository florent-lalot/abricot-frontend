"use client";

import { useActionState, useEffect, useState } from "react";
import { updateProject } from "@/actions/projects";
import ContributorPicker from "@/components/projects/ContributorPicker";
import Field from "@/components/ui/Field";
import Modal from "@/components/ui/Modal";
import type { UserSummary } from "@/lib/projects";

type EditProjectButtonProps = {
  projectId: string;
  name: string;
  description: string;
  members: UserSummary[];
};

function EditProjectForm({
  projectId,
  name,
  description,
  members,
  onSuccess,
}: EditProjectButtonProps & { onSuccess: () => void }) {
  const [state, formAction, pending] = useActionState(
    updateProject.bind(null, projectId),
    undefined,
  );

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
        defaultValue={state?.values?.name ?? name}
        error={state?.fieldErrors?.name}
      />
      <Field
        id="description"
        label="Description"
        required
        requiredMark
        defaultValue={state?.values?.description ?? description}
        error={state?.fieldErrors?.description}
      />

      <ContributorPicker members={members} />

      {state?.error && (
        <p role="alert" className="text-sm text-red-700">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="bg-grey-800 hover:bg-grey-950 mt-4 h-[50px] w-[181px] rounded-[10px] px-6 text-base text-white transition-colors disabled:opacity-60"
      >
        {pending ? "Enregistrement…" : "Enregistrer"}
      </button>
    </form>
  );
}

export default function EditProjectButton(props: EditProjectButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-brand-text text-sm underline underline-offset-2"
      >
        Modifier
      </button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Modifier un projet"
      >
        <EditProjectForm {...props} onSuccess={() => setOpen(false)} />
      </Modal>
    </>
  );
}
