import { Document } from "llamaindex";
import type { Project, UserSummary } from "@/lib/projects";
import { STATUS_LABELS, type Task } from "@/lib/tasks";

const PRIORITY_LABELS: Record<Task["priority"], string> = {
  LOW: "basse",
  MEDIUM: "moyenne",
  HIGH: "haute",
  URGENT: "urgente",
};

export function displayName(user: UserSummary) {
  return user.name ?? user.email;
}

function projectToDocument(project: Project): Document {
  const team = [
    `${displayName(project.owner)} (propriétaire)`,
    ...project.members.map((member) => displayName(member.user)),
  ];

  const text = [
    `Projet : ${project.name}`,
    `Description : ${project.description || "aucune description"}`,
    `Équipe : ${team.join(", ")}`,
  ].join("\n");

  return new Document({
    id_: `project-${project.id}`,
    text,
    metadata: { type: "projet", projectId: project.id },
  });
}

function taskToDocument(task: Task): Document {
  const assignees = task.assignees.map((a) => displayName(a.user));

  const lines = [
    `Tâche : ${task.title}`,
    `Description : ${task.description || "aucune description"}`,
    `Statut : ${STATUS_LABELS[task.status]}`,
    `Priorité : ${PRIORITY_LABELS[task.priority]}`,
    `Échéance : ${task.dueDate ? task.dueDate.slice(0, 10) : "aucune"}`,
    `Assignée à : ${assignees.length > 0 ? assignees.join(", ") : "personne"}`,
  ];

  if (task.comments.length > 0) {
    lines.push("Commentaires :");
    for (const comment of task.comments) {
      lines.push(`- ${displayName(comment.author)} : ${comment.content}`);
    }
  }

  return new Document({
    id_: `task-${task.id}`,
    text: lines.join("\n"),
    metadata: { type: "tâche", taskId: task.id, status: task.status },
  });
}

export function buildProjectDocuments(
  project: Project,
  tasks: Task[],
): Document[] {
  return [projectToDocument(project), ...tasks.map(taskToDocument)];
}
