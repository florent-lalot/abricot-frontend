"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { apiFetch } from "@/lib/api";

export type FormState =
  | {
      error?: string;
      fieldErrors?: Record<string, string>;
      values?: Record<string, string>;
    }
  | undefined;

async function setSessionCookie(token: string) {
  const cookieStore = await cookies();
  cookieStore.set("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function login(
  prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const values = { email };

  let response: Response;
  try {
    response = await apiFetch("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  } catch {
    return { error: "Service indisponible, réessayez plus tard.", values };
  }

  if (response.status === 401) {
    return { error: "Email ou mot de passe incorrect.", values };
  }
  if (!response.ok) {
    return { error: "Une erreur est survenue, réessayez.", values };
  }

  const result = await response.json();
  await setSessionCookie(result.data.token);
  redirect("/dashboard");
}

export async function register(
  prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const name = String(formData.get("name") ?? "");
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const values = { name, email };

  let response: Response;
  try {
    response = await apiFetch("/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    });
  } catch {
    return { error: "Service indisponible, réessayez plus tard.", values };
  }

  if (response.status === 409) {
    return { fieldErrors: { email: "Cet email est déjà utilisé." }, values };
  }
  if (response.status === 400) {
    const result = await response.json();
    const fieldErrors: Record<string, string> = {};
    for (const err of result.data?.errors ?? []) {
      fieldErrors[err.field] = err.message;
    }
    return { fieldErrors, values };
  }
  if (!response.ok) {
    return { error: "Une erreur est survenue, réessayez.", values };
  }

  const result = await response.json();
  await setSessionCookie(result.data.token);
  redirect("/dashboard");
}

export async function logout() {
  const cookieStore = await cookies();
  cookieStore.delete("token");
  redirect("/login");
}
