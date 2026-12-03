import type { UserSummary } from "@/lib/projects";
import type { TaskPriority } from "@/lib/tasks";
import { displayName } from "./documents";
import { AIError } from "./errors";

export type GeneratedTask = {
  title: string;
  description: string;
  priority: TaskPriority;
  dueDate: string | null;
  assigneeIds: string[];
};

const PRIORITIES: TaskPriority[] = ["LOW", "MEDIUM", "HIGH", "URGENT"];
const MAX_TASKS = 10;

function isValidDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

// Une IA peut se tromper (JSON entouré de texte, priorité inventée, assigné
// inconnu). On nettoie donc sa réponse selon les règles du backend avant de
// l'afficher : un défaut est corrigé ou ignoré, jamais transmis tel quel.
export function parseGeneratedTasks(
  raw: string,
  people: UserSummary[],
): GeneratedTask[] {
  // Le modèle ajoute parfois du texte ou des balises autour du JSON : on isole l'objet.
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start === -1 || end <= start) {
    throw new AIError("invalid", "La réponse de l'IA est inexploitable.");
  }

  let data: { tasks?: unknown };
  try {
    data = JSON.parse(raw.slice(start, end + 1));
  } catch {
    throw new AIError("invalid", "La réponse de l'IA est inexploitable.");
  }

  const items = Array.isArray(data.tasks) ? data.tasks : [];
  const idByName = new Map(
    people.map((user) => [displayName(user).toLowerCase(), user.id]),
  );

  const tasks = items.slice(0, MAX_TASKS).flatMap((item): GeneratedTask[] => {
    if (typeof item !== "object" || item === null) return [];
    const { title, description, priority, dueDate, assignees } = item as Record<
      string,
      unknown
    >;

    const cleanTitle =
      typeof title === "string" ? title.trim().slice(0, 200) : "";
    if (cleanTitle.length < 2) return [];

    const cleanPriority = String(priority).toUpperCase() as TaskPriority;

    const assigneeIds = Array.isArray(assignees)
      ? assignees.flatMap((name) => {
          const id = idByName.get(String(name).trim().toLowerCase());
          return id ? [id] : [];
        })
      : [];

    return [
      {
        title: cleanTitle,
        description:
          typeof description === "string"
            ? description.trim().slice(0, 1000)
            : "",
        priority: PRIORITIES.includes(cleanPriority) ? cleanPriority : "MEDIUM",
        dueDate:
          typeof dueDate === "string" && isValidDate(dueDate) ? dueDate : null,
        assigneeIds: [...new Set(assigneeIds)],
      },
    ];
  });

  if (tasks.length === 0) {
    throw new AIError("invalid", "L'IA n'a proposé aucune tâche exploitable.");
  }
  return tasks;
}
