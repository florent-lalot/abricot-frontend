"use client";

import { useActionState, useId } from "react";
import { addComment } from "@/actions/comments";

export default function CommentForm({
  projectId,
  taskId,
}: {
  projectId: string;
  taskId: string;
}) {
  const [state, formAction, pending] = useActionState(
    addComment.bind(null, projectId, taskId),
    undefined,
  );
  const id = useId();

  return (
    <form action={formAction} className="flex flex-col gap-2 pb-6">
      <label htmlFor={id} className="sr-only">
        Ajouter un commentaire
      </label>
      <div className="flex gap-3">
        <input
          id={id}
          name="content"
          type="text"
          autoComplete="off"
          placeholder="Ajouter un commentaire…"
          aria-invalid={state?.error ? true : undefined}
          className="border-grey-200 placeholder:text-grey-600 h-[50px] min-w-0 flex-1 rounded-lg border bg-white px-4 placeholder:text-sm"
        />
        <button
          type="submit"
          disabled={pending}
          className="bg-grey-800 hover:bg-grey-950 h-[50px] rounded-[10px] px-6 text-white transition-colors disabled:opacity-60"
        >
          {pending ? "Envoi…" : "Envoyer"}
        </button>
      </div>
      {state?.error && (
        <p role="alert" className="text-sm text-red-700">
          {state.error}
        </p>
      )}
    </form>
  );
}
