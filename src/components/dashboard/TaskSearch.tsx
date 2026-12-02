"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";

export default function TaskSearch() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  function update(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set("q", value);
    else params.delete("q");
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  }

  return (
    <div className="relative w-full sm:w-auto">
      <label htmlFor="task-search" className="sr-only">
        Rechercher une tâche
      </label>
      <input
        id="task-search"
        type="search"
        defaultValue={searchParams.get("q") ?? ""}
        placeholder="Rechercher une tâche"
        autoComplete="off"
        onChange={(event) => {
          const value = event.target.value.trim();
          clearTimeout(timer.current);
          timer.current = setTimeout(() => update(value), 300);
        }}
        className="border-grey-200 placeholder:text-grey-600 h-[60px] w-full rounded-[10px] border bg-white pr-10 pl-6 text-sm placeholder:text-sm sm:w-[324px]"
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
  );
}
