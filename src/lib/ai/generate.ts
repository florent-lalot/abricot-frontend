import { Settings } from "llamaindex";
import type { Project, UserSummary } from "@/lib/projects";
import type { Task } from "@/lib/tasks";
import { buildProjectDocuments, displayName } from "./documents";
import { AIError } from "./errors";
import { buildIndex, retrieveContext } from "./rag";
import { parseGeneratedTasks, type GeneratedTask } from "./schema";

// Les assignés sont donnés à l'IA par leur nom (pas par leur id) : elle les manipule mieux ainsi.
function describeCurrentTasks(current: GeneratedTask[], people: UserSummary[]) {
  const nameById = new Map(people.map((user) => [user.id, displayName(user)]));

  return JSON.stringify(
    {
      tasks: current.map((task) => ({
        title: task.title,
        description: task.description,
        priority: task.priority,
        dueDate: task.dueDate,
        assignees: task.assigneeIds.flatMap((id) => nameById.get(id) ?? []),
      })),
    },
    null,
    2,
  );
}

// Le prompt fixe le rôle, la date du jour (pour des échéances futures), l'équipe
// (pour n'assigner que des membres réels), le contexte retrouvé par le RAG et
// le format de sortie exact. En affinement, la liste actuelle est ajoutée.
function buildSystemPrompt(
  people: UserSummary[],
  context: string[],
  current: GeneratedTask[],
) {
  const today = new Date().toISOString().slice(0, 10);
  const isRefinement = current.length > 0;

  return [
    "Tu es l'assistant de gestion de projet de l'application Abricot.",
    "Tu transformes la demande de l'utilisateur en tâches concrètes à ajouter au projet.",
    "",
    `Date du jour : ${today}`,
    `Équipe du projet : ${people.map(displayName).join(", ")}`,
    "",
    "Contexte du projet (extraits les plus pertinents) :",
    context.join("\n---\n"),
    ...(isRefinement
      ? [
          "",
          "Liste actuelle des tâches proposées à l'utilisateur :",
          describeCurrentTasks(current, people),
        ]
      : []),
    "",
    "Règles :",
    "- Réponds en français.",
    isRefinement
      ? "- La demande modifie la liste actuelle (ajouter, retirer ou changer des tâches). Renvoie toujours la liste complète à jour, y compris les tâches inchangées, avec 10 tâches maximum."
      : "- Propose entre 1 et 6 tâches, courtes et actionnables.",
    "- Ne recrée pas une tâche qui existe déjà dans le contexte du projet.",
    "- priority vaut exactement LOW, MEDIUM, HIGH ou URGENT.",
    "- dueDate est au format AAAA-MM-JJ, postérieure à la date du jour, ou null si aucune échéance n'est utile.",
    "- assignees contient uniquement des noms de l'équipe, ou une liste vide.",
    "- Réponds uniquement par un objet JSON, sans texte autour, de cette forme :",
    '{"tasks":[{"title":"...","description":"...","priority":"MEDIUM","dueDate":"2026-12-20","assignees":["Prénom Nom"]}]}',
  ].join("\n");
}

// Classe les erreurs de l'API Mistral pour afficher un message adapté à l'utilisateur.
function toAIError(error: unknown): AIError {
  if (error instanceof AIError) return error;

  const status = (error as { status?: number })?.status;
  const message = error instanceof Error ? error.message : "";
  if (status === 429 || message.includes("429")) {
    return new AIError("quota", "Quota de l'IA dépassé, réessayez plus tard.");
  }
  return new AIError("unavailable", "Le service d'IA est indisponible.");
}

export async function generateTasks(
  request: string,
  project: Project,
  tasks: Task[],
  current: GeneratedTask[] = [],
): Promise<GeneratedTask[]> {
  // Propriétaire + membres, sans doublon : ce sont les seules personnes assignables.
  const people = [
    ...new Map(
      [project.owner, ...project.members.map((m) => m.user)].map((u) => [
        u.id,
        u,
      ]),
    ).values(),
  ];

  let raw: string;
  try {
    const index = await buildIndex(buildProjectDocuments(project, tasks));
    const context = await retrieveContext(index, request);

    const response = await Settings.llm.chat({
      messages: [
        {
          role: "system",
          content: buildSystemPrompt(
            people,
            context.map((item) => item.texte),
            current,
          ),
        },
        { role: "user", content: request },
      ],
    });

    const content = response.message.content;
    raw = typeof content === "string" ? content : "";
  } catch (error) {
    throw toAIError(error);
  }

  // La réponse de l'IA n'est jamais utilisée telle quelle : on la valide d'abord.
  return parseGeneratedTasks(raw, people);
}
