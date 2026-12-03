import type { UserSummary } from "@/lib/projects";
import { getInitials } from "@/lib/initials";

type AvatarProps = {
  user: UserSummary;
  tone?: "brand" | "grey";
  srName?: boolean;
};

export default function Avatar({
  user,
  tone = "grey",
  srName = false,
}: AvatarProps) {
  return (
    <span
      className={`text-2xs text-grey-950 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
        tone === "brand" ? "bg-brand-light" : "bg-grey-200"
      }`}
    >
      <span aria-hidden="true">{getInitials(user)}</span>
      {srName && <span className="sr-only">{user.name ?? user.email}</span>}
    </span>
  );
}
