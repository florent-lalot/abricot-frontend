"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import AssigneePicker from "@/components/tasks/AssigneePicker";
import Field from "@/components/ui/Field";
import type { GeneratedTask } from "@/lib/ai/schema";
import type { UserSummary } from "@/lib/projects";

const PRIORITIES: { value: GeneratedTask["priority"]; label: string }[] = [
  { value: "LOW", label: "Basse" },
  { value: "MEDIUM", label: "Moyenne" },
  { value: "HIGH", label: "Haute" },
  { value: "URGENT", label: "Urgente" },
];

type AiTaskEditFormProps = {
  task: GeneratedTask;
  people: UserSummary[];
  onSave: (task: GeneratedTask) => void;
  onCancel: () => void;
};

export default function AiTaskEditForm({
  task,
  people,
  onSave,
  onCancel,
}: AiTaskEditFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [titleError, setTitleError] = useState<string>();

  useEffect(() => {
    formRef.current?.querySelector("input")?.focus();
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);

    const title = String(data.get("title") ?? "").trim();
    if (title.length < 2) {
      setTitleError("Le titre doit contenir au moins 2 caractères.");
      return;
    }

    const priority = String(data.get("priority")) as GeneratedTask["priority"];
    onSave({
      title: title.slice(0, 200),
      description: String(data.get("description") ?? "")
        .trim()
        .slice(0, 1000),
      priority: PRIORITIES.some((item) => item.value === priority)
        ? priority
        : "MEDIUM",
      dueDate: String(data.get("dueDate") ?? "") || null,
      assigneeIds: data.getAll("assigneeIds").map(String),
    });
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-5"
    >
      <Field
        id="title"
        label="Titre"
        required
        requiredMark
        defaultValue={task.title}
        error={titleError}
      />
      <Field
        id="description"
        label="Description"
        defaultValue={task.description}
      />
      <Field
        id="dueDate"
        label="Échéance"
        type="date"
        defaultValue={task.dueDate ?? ""}
      />

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm">Priorité :</legend>
        <div className="flex flex-wrap gap-2">
          {PRIORITIES.map((item) => (
            <label key={item.value}>
              <input
                type="radio"
                name="priority"
                value={item.value}
                defaultChecked={task.priority === item.value}
                className="peer sr-only"
              />
              <span className="bg-grey-100 peer-checked:ring-grey-800 peer-focus-visible:ring-grey-800 block cursor-pointer rounded-full px-3 py-1 text-sm peer-checked:ring-2 peer-focus-visible:ring-2">
                {item.label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <AssigneePicker people={people} initial={task.assigneeIds} />

      <div className="flex items-center gap-4">
        <button
          type="submit"
          className="bg-grey-800 hover:bg-grey-950 h-[50px] rounded-[10px] px-6 text-white transition-colors"
        >
          Valider
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="text-grey-600 hover:text-grey-950 underline"
        >
          Annuler
        </button>
      </div>
    </form>
  );
}
