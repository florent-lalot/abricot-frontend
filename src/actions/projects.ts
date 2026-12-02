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

export async function updateProject(
  projectId: string,
  prevState: ProjectFormState,
  formData: FormData,
): Promise<ProjectFormState> {
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const contributors = formData.getAll("contributors").map(String);
  const removed = formData.getAll("remove").map(String);
  const values = { name, description };

  const missing: Record<string, string> = {};
  if (!name) missing.name = "Le titre est requis.";
  if (!description) missing.description = "La description est requise.";
  if (Object.keys(missing).length > 0) {
    return { fieldErrors: missing, values };
  }

  let response: Response;
  try {
    response = await authFetch(`/projects/${projectId}`, {
      method: "PUT",
      body: JSON.stringify({ name, description }),
    });
  } catch {
    return { error: "Service indisponible, réessayez plus tard.", values };
  }

  if (response.status === 401) {
    redirect("/logout");
  }
  if (response.status === 403) {
    return {
      error: "Vous n'avez pas les droits pour modifier ce projet.",
      values,
    };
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

  const results = await Promise.all([
    ...contributors.map((email) =>
      authFetch(`/projects/${projectId}/contributors`, {
        method: "POST",
        body: JSON.stringify({ email, role: "CONTRIBUTOR" }),
      }),
    ),
    ...removed.map((userId) =>
      authFetch(`/projects/${projectId}/contributors/${userId}`, {
        method: "DELETE",
      }),
    ),
  ]).catch(() => null);

  revalidatePath(`/projects/${projectId}`);
  revalidatePath("/projects");

  if (!results || results.some((r) => !r.ok && r.status !== 409)) {
    return {
      error:
        "Le projet a été modifié, mais les contributeurs n'ont pas pu être tous mis à jour.",
      values,
    };
  }
  return { success: true };
}
