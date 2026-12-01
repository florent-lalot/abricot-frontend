"use client";

import { useActionState } from "react";
import { login } from "@/actions/auth";

export default function LoginForm() {
  const [state, formAction, pending] = useActionState(login, undefined);

  return (
    <form action={formAction} noValidate className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <label htmlFor="email" className="text-sm">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          defaultValue={state?.values?.email}
          className="border-grey-200 h-[50px] rounded-lg border bg-white px-4"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="password" className="text-sm">
          Mot de passe
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="border-grey-200 h-[50px] rounded-lg border bg-white px-4"
        />
      </div>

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
        {pending ? "Connexion…" : "Se connecter"}
      </button>
    </form>
  );
}
