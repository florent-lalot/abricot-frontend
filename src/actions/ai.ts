"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { authFetch } from "@/lib/api";
import { AIError } from "@/lib/ai/errors";
import { generateTasks } from "@/lib/ai/generate";
import type { GeneratedTask } from "@/lib/ai/schema";
import { getProject } from "@/lib/projects";
import { getTasks } from "@/lib/tasks";

const MIN_LENGTH = 3;
const MAX_LENGTH = 1000;
const MAX_SAVED_TASKS = 10;

export type GenerateResult = { tasks?: GeneratedTask[]; error?: string };

export async function generateTasksAction(
  projectId: string,
  request: string,
  current: GeneratedTask[] = [],
): Promise<GenerateResult> {
  const text = request.trim();

  if (text.length < MIN_LENGTH) {
    return { error: "Décrivez les tâches que vous souhaitez ajouter." };
  }
  if (text.length > MAX_LENGTH) {
    return {
      error: `Votre demande est trop longue (${MAX_LENGTH} caractères maximum).`,
    };
  }

  const [project, tasks] = await Promise.all([
    getProject(projectId),
    getTasks(projectId),
  ]);

  try {
    // Les arguments d'une Server Action viennent du navigateur : on les nettoie avant de les mettre dans le prompt.
    const previous = (Array.isArray(current) ? current : [])
      .slice(0, MAX_SAVED_TASKS)
      .filter((task) => typeof task?.title === "string")
      .map((task) => ({
        title: task.title.slice(0, 200),
        description: String(task.description ?? "").slice(0, 1000),
        priority: task.priority,
        dueDate: typeof task.dueDate === "string" ? task.dueDate : null,
        assigneeIds: Array.isArray(task.assigneeIds)
          ? task.assigneeIds.map(String)
          : [],
      }));

    return { tasks: await generateTasks(text, project, tasks, previous) };
  } catch (error) {
    if (error instanceof AIError) {
      return { error: error.message };
    }
    return { error: "Une erreur est survenue, réessayez." };
  }
}

export type SaveResult = { created: number; failed: number[] };

function toIsoDate(value: string | null): string | undefined {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

export async function createGeneratedTasks(
  projectId: string,
  tasks: GeneratedTask[],
): Promise<SaveResult> {
  if (!Array.isArray(tasks)) {
    return { created: 0, failed: [] };
  }

  // Création une par une : on sait précisément lesquelles ont échoué, pour ne les reproposer qu'elles.
  const toSave = tasks.slice(0, MAX_SAVED_TASKS);
  const failed: number[] = [];
  let created = 0;

  for (const [index, task] of toSave.entries()) {
    let response: Response | null = null;
    try {
      response = await authFetch(`/projects/${projectId}/tasks`, {
        method: "POST",
        body: JSON.stringify({
          title: task.title,
          description: task.description || undefined,
          priority: task.priority,
          dueDate: toIsoDate(task.dueDate),
          assigneeIds: task.assigneeIds,
        }),
      });
    } catch {
      response = null;
    }

    if (response?.status === 401) {
      redirect("/logout");
    }
    if (response?.ok) {
      created++;
    } else {
      failed.push(index);
    }
  }

  revalidatePath(`/projects/${projectId}`);
  revalidatePath("/projects");
  return { created, failed };
}
