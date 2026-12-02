import Avatar from "@/components/ui/Avatar";
import type { Project } from "@/lib/projects";

export default function ProjectContributors({
  owner,
  members,
}: Pick<Project, "owner" | "members">) {
  const count = members.length + 1;

  return (
    <section
      aria-labelledby="contributors-title"
      className="bg-grey-100 flex flex-wrap items-center justify-between gap-4 rounded-xl px-6 py-5 lg:px-10"
    >
      <h2 id="contributors-title" className="font-heading font-semibold">
        Contributeurs{" "}
        <span className="text-grey-600 ml-3 text-sm font-normal">
          {count} {count > 1 ? "personnes" : "personne"}
        </span>
      </h2>
      <ul className="flex flex-wrap items-center gap-3">
        <li className="flex items-center gap-1">
          <Avatar user={owner} tone="brand" />
          <span className="bg-brand-light text-brand-text rounded-full px-3 py-1 text-sm">
            Propriétaire
            <span className="sr-only"> : {owner.name ?? owner.email}</span>
          </span>
        </li>
        {members.map((member) => (
          <li key={member.id} className="flex items-center gap-1">
            <Avatar user={member.user} />
            <span className="bg-grey-200 text-grey-800 rounded-full px-3 py-1 text-sm">
              {member.user.name ?? member.user.email}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
