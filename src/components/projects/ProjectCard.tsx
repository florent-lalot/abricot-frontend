import Image from "next/image";
import Link from "next/link";
import Avatar from "@/components/ui/Avatar";
import type { ProjectWithProgress } from "@/lib/projects";

export default function ProjectCard({
  project,
}: {
  project: ProjectWithProgress;
}) {
  const { id, name, description, owner, members, totalTasks, doneTasks } =
    project;
  const percent =
    totalTasks === 0 ? 0 : Math.round((doneTasks / totalTasks) * 100);

  return (
    <article className="border-grey-200 relative flex h-full flex-col gap-8 rounded-xl border bg-white p-6 transition-shadow focus-within:shadow-md hover:shadow-md sm:gap-14">
      <div className="flex flex-col gap-2">
        <h2 className="font-heading text-lg font-semibold">
          <Link
            href={`/projects/${id}`}
            className="after:absolute after:inset-0"
          >
            {name}
          </Link>
        </h2>
        <p className="text-grey-600 line-clamp-2 min-h-[2lh] text-sm">
          {description}
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <div className="text-grey-600 flex justify-between text-xs">
          <span>Progression</span>
          <span>{percent}%</span>
        </div>
        <div
          role="progressbar"
          aria-label="Progression du projet"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          className="bg-grey-200 h-2 rounded-full"
        >
          <div
            className="bg-brand-text h-full rounded-full"
            style={{ width: `${percent}%` }}
          />
        </div>
        <p className="text-2xs text-grey-600">
          {doneTasks}/{totalTasks} tâches terminées
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-2xs text-grey-600 flex items-center gap-2">
          <Image src="/icon-team.svg" alt="" width={14} height={14} />
          Équipe ({members.length + 1})
        </p>
        <ul className="flex items-center gap-1">
          <li className="flex items-center gap-1">
            <Avatar user={owner} tone="brand" srName />
            <span className="bg-brand-light text-brand-text rounded-full px-3 py-1 text-sm">
              Propriétaire
            </span>
          </li>
          {members.map((member, index) => (
            <li key={member.id} className={index > 0 ? "-ml-2" : ""}>
              <Avatar user={member.user} srName />
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
