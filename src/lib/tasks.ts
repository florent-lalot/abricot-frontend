import { notFound, redirect } from "next/navigation";
import { authFetch } from "@/lib/api";
import type { UserSummary } from "@/lib/projects";

export type TaskStatus = "TODO" | "IN_PROGRESS" | "DONE" | "CANCELLED";
export type TaskPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export type Task = {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  projectId: string;
  assignees: { id: string; user: UserSummary }[];
  comments: {
    id: string;
    content: string;
    createdAt: string;
    author: UserSummary;
  }[];
};

const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  URGENT: 4,
  HIGH: 3,
  MEDIUM: 2,
  LOW: 1,
};

export function compareTasks(
  a: Pick<Task, "priority" | "dueDate">,
  b: Pick<Task, "priority" | "dueDate">,
) {
  const byPriority = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
  if (byPriority !== 0) return byPriority;

  if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
  if (a.dueDate) return -1;
  if (b.dueDate) return 1;
  return 0;
}

export async function getTasks(projectId: string): Promise<Task[]> {
  let response: Response;
  try {
    response = await authFetch(`/projects/${projectId}/tasks`);
  } catch {
    throw new Error("Service indisponible, réessayez plus tard.");
  }

  if (response.status === 401) {
    redirect("/logout");
  }
  if (response.status === 403 || response.status === 404) {
    notFound();
  }
  if (!response.ok) {
    throw new Error("Impossible de charger les tâches.");
  }

  const result = await response.json();
  return (result.data.tasks as Task[])
    .filter((task) => task.status !== "CANCELLED")
    .sort(compareTasks);
}

export const STATUS_LABELS: Record<TaskStatus, string> = {
  TODO: "À faire",
  IN_PROGRESS: "En cours",
  DONE: "Terminée",
  CANCELLED: "Annulée",
};
