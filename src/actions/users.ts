"use server";

import { authFetch } from "@/lib/api";
import type { UserSummary } from "@/lib/projects";
import { getCurrentUser } from "@/lib/user";

export async function searchUsers(query: string): Promise<UserSummary[]> {
  const search = query.trim();
  if (search.length < 2) return [];

  const me = await getCurrentUser();

  try {
    const response = await authFetch(
      `/users/search?query=${encodeURIComponent(search)}`,
    );
    if (!response.ok) return [];

    const result = await response.json();
    return (result.data.users as UserSummary[]).filter(
      (user) => user.email !== me.email,
    );
  } catch {
    return [];
  }
}
