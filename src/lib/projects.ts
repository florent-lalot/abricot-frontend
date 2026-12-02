import { notFound, redirect } from "next/navigation";
import { authFetch } from "@/lib/api";

export type UserSummary = {
  id: string;
  email: string;
  name: string | null;
};

export type Project = {
  id: string;
  name: string;
  description: string | null;
  owner: UserSummary;
  members: {
    id: string;
    role: "ADMIN" | "CONTRIBUTOR";
    user: UserSummary;
  }[];
  _count: { tasks: number };
  userRole: "ADMIN" | "CONTRIBUTOR";
};

export type ProjectWithProgress = Project & {
  totalTasks: number;
  doneTasks: number;
};

export async function getProjects(): Promise<Project[]> {
  let response: Response;
  try {
    response = await authFetch("/projects");
  } catch {
    throw new Error("Service indisponible, réessayez plus tard.");
  }

  if (response.status === 401) {
    redirect("/logout");
  }
  if (!response.ok) {
    throw new Error("Impossible de charger les projets.");
  }

  const result = await response.json();
  return result.data.projects;
}

async function getProjectTasks(
  projectId: string,
): Promise<{ status: string }[]> {
  try {
    const response = await authFetch(`/projects/${projectId}/tasks`);
    if (!response.ok) return [];
    const result = await response.json();
    return result.data.tasks;
  } catch {
    return [];
  }
}

export async function getProjectsWithProgress(): Promise<
  ProjectWithProgress[]
> {
  const projects = await getProjects();

  return Promise.all(
    projects.map(async (project) => {
      const tasks = (await getProjectTasks(project.id)).filter(
        (task) => task.status !== "CANCELLED",
      );

      return {
        ...project,
        totalTasks: tasks.length,
        doneTasks: tasks.filter((task) => task.status === "DONE").length,
      };
    }),
  );
}

export async function getProject(id: string): Promise<Project> {
  let response: Response;
  try {
    response = await authFetch(`/projects/${id}`);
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
    throw new Error("Impossible de charger le projet.");
  }

  const result = await response.json();
  return result.data.project;
}
