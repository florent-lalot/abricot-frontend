import Link from "next/link";
import EditProjectButton from "@/components/projects/EditProjectButton";
import ProjectContributors from "@/components/projects/ProjectContributors";
import CreateTaskButton from "@/components/tasks/CreateTaskButton";
import TaskCard from "@/components/tasks/TaskCard";
import { getProject } from "@/lib/projects";
import { getTasks } from "@/lib/tasks";

export const metadata = { title: "Projet – Abricot" };

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [project, tasks] = await Promise.all([getProject(id), getTasks(id)]);

  const people = [project.owner, ...project.members.map((m) => m.user)];

  return (
    <div className="mx-auto flex max-w-[1440px] flex-col gap-8 px-6 py-12 lg:px-[100px]">
      <header className="relative flex flex-wrap items-start gap-4">
        <Link
          href="/projects"
          aria-label="Retour aux projets"
          className="border-grey-200 hover:bg-grey-100 flex h-[57px] w-[57px] shrink-0 items-center justify-center rounded-[10px] border bg-white transition-colors lg:absolute lg:right-full lg:mr-6"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M14 8H2M7 3L2 8l5 5" />
          </svg>
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-4">
            <h1 className="font-heading text-2xl font-semibold">
              {project.name}
            </h1>
            {project.userRole === "ADMIN" && (
              <EditProjectButton
                projectId={project.id}
                name={project.name}
                description={project.description ?? ""}
                members={project.members.map((m) => m.user)}
              />
            )}
          </div>
          <p className="text-grey-600 mt-1">{project.description}</p>
        </div>
        <CreateTaskButton projectId={project.id} people={people} />
      </header>

      <ProjectContributors owner={project.owner} members={project.members} />

      <section
        aria-labelledby="tasks-title"
        className="border-grey-200 rounded-xl border bg-white p-6 lg:px-[59px] lg:py-10"
      >
        <div className="mb-8">
          <h2 id="tasks-title" className="font-heading text-lg font-semibold">
            Tâches
          </h2>
          <p className="text-grey-600 text-sm">Par ordre de priorité</p>
        </div>

        {tasks.length === 0 ? (
          <p>Aucune tâche pour le moment.</p>
        ) : (
          <ul className="flex flex-col gap-4 lg:px-10">
            {tasks.map((task) => (
              <li key={task.id}>
                <TaskCard task={task} projectId={project.id} people={people} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
