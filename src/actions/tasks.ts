"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ProjectFormState } from "@/actions/projects";
import { authFetch } from "@/lib/api";

function readTaskForm(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const dueDate = String(formData.get("dueDate") ?? "");
  const status = String(formData.get("status") ?? "TODO");
  const assigneeIds = formData.getAll("assigneeIds").map(String);
  const values = { title, description, dueDate, status };

  const missing: Record<string, string> = {};
  if (!title) missing.title = "Le titre est requis.";
  if (!description) missing.description = "La description est requise.";
  if (!dueDate) missing.dueDate = "L'échéance est requise.";

  return { title, description, dueDate, status, assigneeIds, values, missing };
}

async function errorFromResponse(
  response: Response,
  values: Record<string, string>,
  forbiddenMessage: string,
): Promise<ProjectFormState> {
  if (response.status === 401) {
    redirect("/logout");
  }
  if (response.status === 403) {
    return { error: forbiddenMessage, values };
  }
  if (response.status === 400) {
    const result = await response.json();
    const fieldErrors: Record<string, string> = {};
    for (const err of result.data?.errors ?? []) {
      fieldErrors[err.field] = err.message;
    }
    return { fieldErrors, values };
  }
  return { error: "Une erreur est survenue, réessayez.", values };
}

export async function createTask(
  projectId: string,
  prevState: ProjectFormState,
  formData: FormData,
): Promise<ProjectFormState> {
  const form = readTaskForm(formData);
  if (Object.keys(form.missing).length > 0) {
    return { fieldErrors: form.missing, values: form.values };
  }

  let response: Response;
  try {
    response = await authFetch(`/projects/${projectId}/tasks`, {
      method: "POST",
      body: JSON.stringify({
        title: form.title,
        description: form.description,
        dueDate: new Date(form.dueDate).toISOString(),
        assigneeIds: form.assigneeIds,
      }),
    });
  } catch {
    return {
      error: "Service indisponible, réessayez plus tard.",
      values: form.values,
    };
  }

  if (!response.ok) {
    return errorFromResponse(
      response,
      form.values,
      "Vous n'avez pas les droits pour créer une tâche ici.",
    );
  }

  if (form.status !== "TODO") {
    const created = await response.json();
    const taskId = created.data?.task?.id;
    const update = taskId
      ? await authFetch(`/projects/${projectId}/tasks/${taskId}`, {
          method: "PUT",
          body: JSON.stringify({ status: form.status }),
        }).catch(() => null)
      : null;
    if (!update?.ok) {
      revalidatePath(`/projects/${projectId}`);
      return {
        error:
          "La tâche a été créée, mais son statut n'a pas pu être enregistré.",
        values: form.values,
      };
    }
  }

  revalidatePath(`/projects/${projectId}`);
  revalidatePath("/projects");
  return { success: true };
}

export async function updateTask(
  projectId: string,
  taskId: string,
  prevState: ProjectFormState,
  formData: FormData,
): Promise<ProjectFormState> {
  const form = readTaskForm(formData);
  if (Object.keys(form.missing).length > 0) {
    return { fieldErrors: form.missing, values: form.values };
  }

  let response: Response;
  try {
    response = await authFetch(`/projects/${projectId}/tasks/${taskId}`, {
      method: "PUT",
      body: JSON.stringify({
        title: form.title,
        description: form.description,
        dueDate: new Date(form.dueDate).toISOString(),
        status: form.status,
        assigneeIds: form.assigneeIds,
      }),
    });
  } catch {
    return {
      error: "Service indisponible, réessayez plus tard.",
      values: form.values,
    };
  }

  if (!response.ok) {
    return errorFromResponse(
      response,
      form.values,
      "Vous n'avez pas les droits pour modifier cette tâche.",
    );
  }

  revalidatePath(`/projects/${projectId}`);
  revalidatePath("/projects");
  return { success: true };
}

export async function deleteTask(
  projectId: string,
  taskId: string,
): Promise<{ error?: string; success?: boolean }> {
  let response: Response;
  try {
    response = await authFetch(`/projects/${projectId}/tasks/${taskId}`, {
      method: "DELETE",
    });
  } catch {
    return { error: "Service indisponible, réessayez plus tard." };
  }

  if (response.status === 401) {
    redirect("/logout");
  }
  if (response.status === 403) {
    return { error: "Vous n'avez pas les droits pour supprimer cette tâche." };
  }
  if (!response.ok && response.status !== 404) {
    return { error: "Une erreur est survenue, réessayez." };
  }

  revalidatePath(`/projects/${projectId}`);
  revalidatePath("/projects");
  return { success: true };
}
