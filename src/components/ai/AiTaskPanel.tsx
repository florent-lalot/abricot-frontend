"use client";

import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type FormEvent,
} from "react";
import { createGeneratedTasks, generateTasksAction } from "@/actions/ai";
import AiTaskEditForm from "@/components/ai/AiTaskEditForm";
import Avatar from "@/components/ui/Avatar";
import { PencilIcon, SparkleIcon, TrashIcon } from "@/components/ui/icons";
import type { GeneratedTask } from "@/lib/ai/schema";
import { formatDate } from "@/lib/format";
import type { UserSummary } from "@/lib/projects";

const PRIORITY_LABELS: Record<GeneratedTask["priority"], string> = {
  LOW: "Basse",
  MEDIUM: "Moyenne",
  HIGH: "Haute",
  URGENT: "Urgente",
};

type DraftTask = GeneratedTask & { key: number };

type AiTaskPanelProps = {
  projectId: string;
  people: UserSummary[];
  onClose: () => void;
  onTasksChange: (hasTasks: boolean) => void;
};

export default function AiTaskPanel({
  projectId,
  people,
  onClose,
  onTasksChange,
}: AiTaskPanelProps) {
  const [tasks, setTasks] = useState<DraftTask[]>([]);
  const [hasResult, setHasResult] = useState(false);
  const [error, setError] = useState<string>();
  const [editingKey, setEditingKey] = useState<number | null>(null);
  const [generating, startGenerate] = useTransition();
  const [saving, startSave] = useTransition();
  // Clé stable par tâche : l'index changerait à chaque suppression et mélangerait modification et suppression.
  const keyCounter = useRef(0);

  const busy = generating || saving;
  const hasTasks = tasks.length > 0;

  // Le titre de la fenêtre (« Vos tâches… ») dépend de la présence d'une liste.
  useEffect(() => {
    onTasksChange(hasTasks);
  }, [hasTasks, onTasksChange]);

  function plainTasks(): GeneratedTask[] {
    return tasks.map(
      ({ title, description, priority, dueDate, assigneeIds }) => ({
        title,
        description,
        priority,
        dueDate,
        assigneeIds,
      }),
    );
  }

  function handleGenerate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const request = String(new FormData(form).get("request") ?? "");

    startGenerate(async () => {
      const result = await generateTasksAction(
        projectId,
        request,
        plainTasks(),
      );
      if (result.tasks) {
        setTasks(
          result.tasks.map((task) => ({ ...task, key: ++keyCounter.current })),
        );
        setHasResult(true);
        setEditingKey(null);
        setError(undefined);
        form.reset();
      } else {
        setError(result.error);
      }
    });
  }

  function handleSave() {
    startSave(async () => {
      const result = await createGeneratedTasks(projectId, plainTasks());

      if (result.failed.length === 0) {
        onClose();
        return;
      }

      setTasks((current) =>
        current.filter((_, index) => result.failed.includes(index)),
      );
      setError(
        result.created === 0
          ? "Impossible d'enregistrer les tâches, réessayez."
          : `${result.failed.length} tâche(s) n'ont pas pu être enregistrées, vous pouvez réessayer.`,
      );
    });
  }

  const actionClass =
    "text-grey-600 hover:text-grey-950 flex items-center gap-1.5 py-1 text-xs disabled:opacity-60";

  return (
    <div className="flex min-h-[460px] flex-col">
      <div aria-live="polite" className="flex flex-1 flex-col gap-5">
        {busy && (
          <p role="status" className="text-grey-600 flex items-center gap-3">
            <span
              aria-hidden="true"
              className="border-grey-200 border-t-brand-main h-5 w-5 animate-spin rounded-full border-2 motion-reduce:animate-none"
            />
            {saving ? "Ajout des tâches…" : "L'IA prépare vos tâches…"}
          </p>
        )}

        {!busy && error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}

        {!busy && hasResult && !hasTasks && (
          <p className="text-grey-600 text-sm">
            Il ne reste aucune tâche proposée. Décrivez une nouvelle demande
            pour en obtenir d&apos;autres.
          </p>
        )}

        {!generating && hasTasks && (
          <ul aria-label="Tâches proposées" className="flex flex-col gap-5">
            {tasks.map((task) => (
              <li
                key={task.key}
                className="border-grey-200 rounded-[10px] border px-6 py-6 sm:px-8"
              >
                {editingKey === task.key ? (
                  <AiTaskEditForm
                    task={task}
                    people={people}
                    onCancel={() => setEditingKey(null)}
                    onSave={(updated) => {
                      setTasks((current) =>
                        current.map((item) =>
                          item.key === task.key
                            ? { ...updated, key: task.key }
                            : item,
                        ),
                      );
                      setEditingKey(null);
                    }}
                  />
                ) : (
                  <div className="flex flex-col gap-1.5">
                    <h3 className="text-sm font-medium">{task.title}</h3>
                    {task.description && (
                      <p className="text-grey-600 text-xs">
                        {task.description}
                      </p>
                    )}
                    <div className="text-grey-600 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                      <span>Priorité : {PRIORITY_LABELS[task.priority]}</span>
                      {task.dueDate && (
                        <span>Échéance : {formatDate(task.dueDate)}</span>
                      )}
                      {task.assigneeIds.length > 0 && (
                        <span className="flex items-center gap-1">
                          {task.assigneeIds.map((id) => {
                            const user = people.find(
                              (person) => person.id === id,
                            );
                            return user ? (
                              <Avatar key={id} user={user} srName />
                            ) : null;
                          })}
                        </span>
                      )}
                    </div>
                    <div className="mt-3 flex items-center gap-3">
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() =>
                          setTasks((current) =>
                            current.filter((item) => item.key !== task.key),
                          )
                        }
                        aria-label={`Supprimer la tâche ${task.title}`}
                        className={actionClass}
                      >
                        <TrashIcon />
                        Supprimer
                      </button>
                      <span
                        aria-hidden="true"
                        className="text-grey-400 text-xs"
                      >
                        |
                      </span>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => setEditingKey(task.key)}
                        aria-label={`Modifier la tâche ${task.title}`}
                        className={actionClass}
                      >
                        <PencilIcon />
                        Modifier
                      </button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}

        {!generating && hasTasks && (
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || editingKey !== null}
            className="bg-grey-800 hover:bg-grey-950 mx-auto mb-6 h-[41px] rounded-[10px] px-6 text-sm text-white transition-colors disabled:opacity-60"
          >
            {saving ? "Ajout…" : "+ Ajouter les tâches"}
          </button>
        )}
      </div>

      <div
        className={
          hasTasks
            ? "border-grey-200 -mx-6 border-t px-6 pt-5 sm:-mx-[45px] sm:px-[45px]"
            : "pt-6"
        }
      >
        <form
          onSubmit={handleGenerate}
          className="bg-grey-50 focus-within:ring-grey-800 flex h-[49px] items-center gap-3 rounded-full pr-3 pl-6 focus-within:ring-2"
        >
          <label htmlFor="ai-request" className="sr-only">
            Décrivez les tâches que vous souhaitez ajouter
          </label>
          <input
            id="ai-request"
            name="request"
            type="text"
            maxLength={1000}
            required
            disabled={busy}
            placeholder={
              hasTasks
                ? "Précisez ou modifiez la liste de tâches…"
                : "Décrivez les tâches que vous souhaitez ajouter…"
            }
            className="placeholder:text-grey-800 min-w-0 flex-1 bg-transparent text-xs outline-none"
          />
          <button
            type="submit"
            disabled={busy}
            aria-label="Générer les tâches"
            className="bg-brand-dark hover:bg-brand-text flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-white transition-colors disabled:opacity-50"
          >
            <SparkleIcon size={11} />
          </button>
        </form>
      </div>
    </div>
  );
}
