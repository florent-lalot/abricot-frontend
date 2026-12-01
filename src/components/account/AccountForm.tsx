"use client";

import { useActionState } from "react";
import { updateAccount } from "@/actions/account";
import Field from "@/components/ui/Field";

type AccountFormProps = {
  lastName: string;
  firstName: string;
  email: string;
};

export default function AccountForm({
  lastName,
  firstName,
  email,
}: AccountFormProps) {
  const [state, formAction, pending] = useActionState(updateAccount, undefined);

  return (
    <form action={formAction} noValidate className="flex flex-col gap-6">
      <Field
        id="lastName"
        label="Nom"
        autoComplete="family-name"
        defaultValue={state?.values?.lastName ?? lastName}
        error={state?.fieldErrors?.lastName}
      />
      <Field
        id="firstName"
        label="Prénom"
        autoComplete="given-name"
        defaultValue={state?.values?.firstName ?? firstName}
        error={state?.fieldErrors?.firstName}
      />
      <Field
        id="email"
        label="Email"
        type="email"
        autoComplete="email"
        required
        defaultValue={state?.values?.email ?? email}
        error={state?.fieldErrors?.email}
      />
      <Field
        id="currentPassword"
        label="Mot de passe actuel"
        type="password"
        autoComplete="current-password"
        error={state?.fieldErrors?.currentPassword}
      />
      <Field
        id="newPassword"
        label="Nouveau mot de passe"
        type="password"
        autoComplete="new-password"
        hint="Laissez vide pour ne pas changer de mot de passe."
        error={state?.fieldErrors?.newPassword}
      />

      {state?.error && (
        <p role="alert" className="text-sm text-red-700">
          {state.error}
        </p>
      )}
      {state?.success && (
        <p role="status" className="text-sm text-green-800">
          {state.success}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="bg-grey-800 hover:bg-grey-950 h-[50px] w-fit rounded-[10px] px-6 text-white transition-colors disabled:opacity-60"
      >
        {pending ? "Enregistrement…" : "Modifier les informations"}
      </button>
    </form>
  );
}
