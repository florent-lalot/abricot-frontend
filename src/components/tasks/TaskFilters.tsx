"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const STATUS_OPTIONS = [
  { value: "", label: "Statut" },
  { value: "TODO", label: "À faire" },
  { value: "IN_PROGRESS", label: "En cours" },
  { value: "DONE", label: "Terminée" },
];

export default function TaskFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState(searchParams.get("status") ?? "");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const selectedLabel =
    STATUS_OPTIONS.find((option) => option.value === status)?.label ?? "Statut";

  function update(key: "status" | "q", value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  }

  return (
    <div className="flex flex-wrap gap-3">
      <div
        className="relative w-full sm:w-[148px]"
        onKeyDown={(event) => {
          if (event.key === "Escape") setOpen(false);
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setOpen(false);
          }
        }}
      >
        <button
          type="button"
          aria-expanded={open}
          aria-controls="filter-status-list"
          aria-label={`Filtrer par statut : ${selectedLabel}`}
          onClick={() => setOpen((value) => !value)}
          className={`border-grey-200 flex h-[60px] w-full items-center justify-between rounded-[10px] border bg-white pr-4 pl-6 text-sm ${
            status ? "text-grey-950" : "text-grey-600"
          }`}
        >
          {selectedLabel}
          <svg
            width="16"
            height="16"
            viewBox="0 0 14 14"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`transition-transform ${open ? "rotate-180" : ""}`}
            aria-hidden="true"
          >
            <path d="M2 5l5 5 5-5" />
          </svg>
        </button>
        {open && (
          <ul
            id="filter-status-list"
            className="border-grey-200 absolute top-full left-0 z-20 mt-1 flex w-full min-w-[170px] flex-col gap-1 rounded-[10px] border bg-white p-2 shadow-md"
          >
            {STATUS_OPTIONS.map((option) => (
              <li key={option.value}>
                <button
                  type="button"
                  aria-pressed={status === option.value}
                  onClick={() => {
                    setStatus(option.value);
                    update("status", option.value);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-4 py-2 text-left text-xs transition-colors ${
                    status === option.value
                      ? "bg-brand-light text-brand-text"
                      : "hover:bg-grey-100"
                  }`}
                >
                  {option.label}
                  {status === option.value && (
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 12 12"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M2 6.5l2.5 2.5L10 3.5" />
                    </svg>
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="relative w-full sm:w-auto">
        <label htmlFor="filter-search" className="sr-only">
          Rechercher une tâche
        </label>
        <input
          id="filter-search"
          type="search"
          defaultValue={searchParams.get("q") ?? ""}
          placeholder="Rechercher une tâche"
          autoComplete="off"
          onChange={(event) => {
            const value = event.target.value.trim();
            clearTimeout(timer.current);
            timer.current = setTimeout(() => update("q", value), 300);
          }}
          className="border-grey-200 placeholder:text-grey-600 h-[60px] w-full rounded-[10px] border bg-white pr-10 pl-6 text-sm placeholder:text-sm sm:w-[276px]"
        />
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          className="text-grey-600 pointer-events-none absolute top-1/2 right-4 -translate-y-1/2"
          aria-hidden="true"
        >
          <circle cx="7" cy="7" r="5" />
          <path d="M11 11l3.5 3.5" />
        </svg>
      </div>
    </div>
  );
}
