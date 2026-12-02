"use client";

import { useState } from "react";
import type { UserSummary } from "@/lib/projects";

export default function AssigneePicker({
  people,
  initial = [],
}: {
  people: UserSummary[];
  initial?: string[];
}) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<string[]>(initial);

  const label =
    selected.length === 0
      ? "Choisir un ou plusieurs collaborateurs"
      : `${selected.length} collaborateur${selected.length > 1 ? "s" : ""} sélectionné${selected.length > 1 ? "s" : ""}`;

  function toggle(id: string) {
    setSelected((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <span id="assignees-label" className="text-sm">
        Assigné à :
      </span>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="assignees-list"
        aria-labelledby="assignees-label assignees-button"
        id="assignees-button"
        onClick={() => setOpen((value) => !value)}
        className="border-grey-200 flex h-[50px] items-center justify-between rounded-lg border bg-white px-4 text-left text-sm"
      >
        <span className={selected.length === 0 ? "text-grey-600" : undefined}>
          {label}
        </span>
        <svg
          width="16"
          height="16"
          viewBox="0 0 14 14"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        >
          <path d="M2 5l5 5 5-5" />
        </svg>
      </button>
      <ul
        id="assignees-list"
        hidden={!open}
        className="border-grey-200 flex flex-col rounded-lg border bg-white"
      >
        {people.map((person) => (
          <li key={person.id}>
            <label className="hover:bg-grey-100 flex cursor-pointer items-center gap-3 px-4 py-3 text-sm">
              <input
                type="checkbox"
                name="assigneeIds"
                value={person.id}
                checked={selected.includes(person.id)}
                onChange={() => toggle(person.id)}
                className="h-4 w-4"
              />
              {person.name ?? person.email}
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}
