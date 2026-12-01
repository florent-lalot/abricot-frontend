import { cache } from "react";
import { redirect } from "next/navigation";
import { authFetch } from "@/lib/api";

export type User = {
  email: string;
  name: string | null;
};

export const getCurrentUser = cache(async (): Promise<User> => {
  let response: Response;
  try {
    response = await authFetch("/auth/profile");
  } catch {
    throw new Error("Service indisponible, réessayez plus tard.");
  }

  if (response.status === 401) {
    redirect("/logout");
  }
  if (!response.ok) {
    throw new Error("Impossible de charger le profil.");
  }

  const result = await response.json();
  return result.data.user;
});

export function getInitials(user: User): string {
  const words = (user.name ?? "").trim().split(/\s+/).filter(Boolean);

  if (words.length === 0) {
    return user.email.charAt(0).toUpperCase();
  }

  return words
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
}
