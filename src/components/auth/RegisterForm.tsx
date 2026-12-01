"use client";

import { useActionState } from "react";
import { register } from "@/actions/auth";
import Field from "@/components/ui/Field";

export default function RegisterForm() {
  const [state, formAction, pending] = useActionState(register, undefined);

  return (
    <form action={formAction} noValidate className="flex flex-col gap-6">
      <Field
        id="name"
        label="Nom (facultatif)"
        autoComplete="name"
        defaultValue={state?.values?.name}
        error={state?.fieldErrors?.name}
      />
      <Field
        id="email"
        label="Email"
        type="email"
        autoComplete="email"
        required
        defaultValue={state?.values?.email}
        error={state?.fieldErrors?.email}
      />
      <Field
        id="password"
        label="Mot de passe"
        type="password"
        autoComplete="new-password"
        required
        hint="8 caractères minimum, avec majuscule, minuscule, chiffre et un caractère spécial parmi @$!%*?&"
        error={state?.fieldErrors?.password}
      />

      {state?.error && (
        <p role="alert" className="text-sm text-red-700">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="bg-grey-800 hover:bg-grey-950 h-[50px] rounded-[10px] text-white transition-colors disabled:opacity-60"
      >
        {pending ? "Inscription…" : "S'inscrire"}
      </button>
    </form>
  );
}
