"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { authFetch } from "@/lib/api";

export type ProjectFormState =
  | {
      success?: boolean;
      error?: string;
      fieldErrors?: Record<string, string>;
      values?: Record<string, string>;
    }
  | undefined;

export async function createProject(
  prevState: ProjectFormState,
  formData: FormData,
): Promise<ProjectFormState> {
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const contributors = formData.getAll("contributors").map(String);
  const values = { name, description };

  const missing: Record<string, string> = {};
  if (!name) missing.name = "Le titre est requis.";
  if (!description) missing.description = "La description est requise.";
  if (Object.keys(missing).length > 0) {
    return { fieldErrors: missing, values };
  }

  let response: Response;
  try {
    response = await authFetch("/projects", {
      method: "POST",
      body: JSON.stringify({ name, description, contributors }),
    });
  } catch {
    return { error: "Service indisponible, réessayez plus tard.", values };
  }

  if (response.status === 401) {
    redirect("/logout");
  }
  if (response.status === 400) {
    const result = await response.json();
    const fieldErrors: Record<string, string> = {};
    for (const err of result.data?.errors ?? []) {
      fieldErrors[err.field] = err.message;
    }
    return { fieldErrors, values };
  }
  if (!response.ok) {
    return { error: "Une erreur est survenue, réessayez.", values };
  }

  revalidatePath("/projects");
  return { success: true };
}
