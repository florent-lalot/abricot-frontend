export function getInitials(user: {
  name: string | null;
  email: string;
}): string {
  const words = (user.name ?? "").trim().split(/\s+/).filter(Boolean);

  if (words.length === 0) {
    return user.email.charAt(0).toUpperCase();
  }

  return words
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
}
