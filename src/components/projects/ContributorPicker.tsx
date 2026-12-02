"use client";

import { useEffect, useState } from "react";
import { searchUsers } from "@/actions/users";
import type { UserSummary } from "@/lib/projects";

function displayName(user: UserSummary) {
  return user.name ?? user.email;
}

function Chip({
  user,
  tone,
  onRemove,
  email = false,
}: {
  user: UserSummary;
  tone: "grey" | "brand";
  onRemove: () => void;
  email?: boolean;
}) {
  return (
    <li
      className={`flex items-center gap-2 rounded-full py-1 pr-1 pl-3 text-sm ${
        tone === "brand" ? "bg-brand-light" : "bg-grey-200"
      }`}
    >
      {displayName(user)}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Retirer ${displayName(user)}`}
        className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-white"
      >
        <svg
          width="10"
          height="10"
          viewBox="0 0 14 14"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M1 1l12 12M13 1L1 13" />
        </svg>
      </button>
      {email && <input type="hidden" name="contributors" value={user.email} />}
    </li>
  );
}

export default function ContributorPicker({
  members = [],
}: {
  members?: UserSummary[];
}) {
  const [kept, setKept] = useState<UserSummary[]>(members);
  const [removed, setRemoved] = useState<UserSummary[]>([]);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<UserSummary[]>([]);
  const [selected, setSelected] = useState<UserSummary[]>([]);

  const searching = query.trim().length >= 2;

  useEffect(() => {
    if (query.trim().length < 2) return;

    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const users = await searchUsers(query);
        if (!cancelled) setResults(users);
      } catch {
        if (!cancelled) setResults([]);
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  const available = searching
    ? results.filter(
        (user) =>
          !selected.some((s) => s.id === user.id) &&
          !kept.some((k) => k.id === user.id),
      )
    : [];

  function add(user: UserSummary) {
    setSelected((current) => [...current, user]);
    setQuery("");
    setResults([]);
  }

  function removeMember(user: UserSummary) {
    setKept((current) => current.filter((k) => k.id !== user.id));
    setRemoved((current) => [...current, user]);
  }

  function remove(user: UserSummary) {
    setSelected((current) => current.filter((s) => s.id !== user.id));
  }

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor="contributor-search" className="text-sm">
        Contributeurs
      </label>
      <input
        id="contributor-search"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.preventDefault();
        }}
        autoComplete="off"
        placeholder="Rechercher un collaborateur (2 lettres minimum)"
        aria-describedby="contributor-status"
        className="border-grey-200 placeholder:text-grey-600 h-[50px] rounded-lg border bg-white px-4 placeholder:text-sm"
      />
      <p id="contributor-status" role="status" className="sr-only">
        {searching ? `${available.length} résultat(s)` : ""}
      </p>

      {searching && (
        <ul className="border-grey-200 flex flex-col rounded-lg border bg-white">
          {available.length === 0 ? (
            <li className="text-grey-600 px-4 py-3 text-sm">Aucun résultat</li>
          ) : (
            available.map((user) => (
              <li key={user.id}>
                <button
                  type="button"
                  onClick={() => add(user)}
                  className="hover:bg-grey-100 w-full px-4 py-3 text-left text-sm"
                >
                  {displayName(user)}{" "}
                  <span className="text-grey-600">({user.email})</span>
                </button>
              </li>
            ))
          )}
        </ul>
      )}

      {(kept.length > 0 || selected.length > 0) && (
        <ul
          aria-label="Contributeurs du projet"
          className="flex flex-wrap gap-2"
        >
          {kept.map((user) => (
            <Chip
              key={user.id}
              user={user}
              tone="grey"
              onRemove={() => removeMember(user)}
            />
          ))}
          {selected.map((user) => (
            <Chip
              key={user.id}
              user={user}
              tone="brand"
              onRemove={() => remove(user)}
              email
            />
          ))}
        </ul>
      )}
      {removed.map((user) => (
        <input key={user.id} type="hidden" name="remove" value={user.id} />
      ))}
    </div>
  );
}
