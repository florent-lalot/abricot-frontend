"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { authFetch } from "@/lib/api";

export type AccountState =
  | {
      success?: string;
      error?: string;
      fieldErrors?: Record<string, string>;
      values?: Record<string, string>;
    }
  | undefined;

async function send(path: string, body: object) {
  try {
    return await authFetch(path, {
      method: "PUT",
      body: JSON.stringify(body),
    });
  } catch {
    return null;
  }
}

function toFieldErrors(result: {
  data?: { errors?: { field: string; message: string }[] };
}) {
  const fieldErrors: Record<string, string> = {};
  for (const err of result.data?.errors ?? []) {
    const field = err.field === "name" ? "firstName" : err.field;
    fieldErrors[field] = err.message;
  }
  return fieldErrors;
}

export async function updateAccount(
  prevState: AccountState,
  formData: FormData,
): Promise<AccountState> {
  const lastName = String(formData.get("lastName") ?? "").trim();
  const firstName = String(formData.get("firstName") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const currentPassword = String(formData.get("currentPassword") ?? "");
  const newPassword = String(formData.get("newPassword") ?? "");

  const name = `${firstName} ${lastName}`.trim();
  const values = { lastName, firstName, email };
  const unavailable = {
    error: "Service indisponible, réessayez plus tard.",
    values,
  };
  const failed = { error: "Une erreur est survenue, réessayez.", values };

  if (newPassword) {
    const res = await send("/auth/password", { currentPassword, newPassword });
    if (!res) return unavailable;

    if (!res.ok) {
      const result = await res.json();
      if (res.status === 400) {
        return { fieldErrors: toFieldErrors(result), values };
      }
      if (result.error === "INVALID_CURRENT_PASSWORD") {
        return {
          fieldErrors: { currentPassword: "Mot de passe actuel incorrect." },
          values,
        };
      }
      if (res.status === 401) redirect("/logout");
      return failed;
    }
  }

  const res = await send("/auth/profile", { name, email });
  if (!res) return unavailable;

  if (!res.ok) {
    const result = await res.json();
    if (res.status === 400) {
      return { fieldErrors: toFieldErrors(result), values };
    }
    if (res.status === 409) {
      return {
        fieldErrors: { email: "Cet email est déjà utilisé." },
        values,
      };
    }
    if (res.status === 401) redirect("/logout");
    return failed;
  }

  revalidatePath("/", "layout");
  return { success: "Vos informations ont été mises à jour.", values };
}
