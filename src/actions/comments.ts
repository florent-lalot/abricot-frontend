"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { authFetch } from "@/lib/api";

export type CommentFormState =
  { success?: boolean; error?: string } | undefined;

export async function addComment(
  projectId: string,
  taskId: string,
  prevState: CommentFormState,
  formData: FormData,
): Promise<CommentFormState> {
  const content = String(formData.get("content") ?? "").trim();
  if (!content) {
    return { error: "Écrivez un commentaire avant d'envoyer." };
  }

  let response: Response;
  try {
    response = await authFetch(
      `/projects/${projectId}/tasks/${taskId}/comments`,
      { method: "POST", body: JSON.stringify({ content }) },
    );
  } catch {
    return { error: "Service indisponible, réessayez plus tard." };
  }

  if (response.status === 401) {
    redirect("/logout");
  }
  if (response.status === 400) {
    const result = await response.json();
    return {
      error: result.data?.errors?.[0]?.message ?? "Commentaire invalide.",
    };
  }
  if (!response.ok) {
    return { error: "Une erreur est survenue, réessayez." };
  }

  revalidatePath(`/projects/${projectId}`);
  return { success: true };
}
