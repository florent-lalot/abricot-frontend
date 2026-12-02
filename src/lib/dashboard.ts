import { redirect } from "next/navigation";
import { authFetch } from "@/lib/api";
import { compareTasks, type Task } from "@/lib/tasks";

export type AssignedTask = Pick<
  Task,
  | "id"
  | "title"
  | "description"
  | "status"
  | "priority"
  | "dueDate"
  | "projectId"
  | "comments"
> & { project: { id: string; name: string } };

export async function getAssignedTasks(): Promise<AssignedTask[]> {
  let response: Response;
  try {
    response = await authFetch("/dashboard/assigned-tasks");
  } catch {
    throw new Error("Service indisponible, réessayez plus tard.");
  }

  if (response.status === 401) {
    redirect("/logout");
  }
  if (!response.ok) {
    throw new Error("Impossible de charger vos tâches.");
  }

  const result = await response.json();
  return (result.data.tasks as AssignedTask[])
    .filter((task) => task.status !== "CANCELLED")
    .sort(compareTasks);
}
