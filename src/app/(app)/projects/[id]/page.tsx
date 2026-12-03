import Link from "next/link";
import AiTaskButton from "@/components/ai/AiTaskButton";
import EditProjectButton from "@/components/projects/EditProjectButton";
import ProjectContributors from "@/components/projects/ProjectContributors";
import CreateTaskButton from "@/components/tasks/CreateTaskButton";
import ProjectCalendar from "@/components/tasks/ProjectCalendar";
import TaskFilters from "@/components/tasks/TaskFilters";
import TaskCard from "@/components/tasks/TaskCard";
import ViewToggle, { CalendarIcon, ListIcon } from "@/components/ui/ViewToggle";
import { getProject } from "@/lib/projects";
import { getTasks } from "@/lib/tasks";

export const metadata = { title: "Projet – Abricot" };

export default async function ProjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    status?: string;
    q?: string;
    vue?: string;
    mois?: string;
  }>;
}) {
  const { id } = await params;
  const { status, q, vue, mois } = await searchParams;
  const [project, tasks] = await Promise.all([getProject(id), getTasks(id)]);

  const search = q?.trim().toLowerCase() ?? "";
  const visibleTasks = tasks.filter(
    (task) =>
      (!status || task.status === status) &&
      (!search ||
        task.title.toLowerCase().includes(search) ||
        (task.description ?? "").toLowerCase().includes(search)),
  );
  const isFiltered = Boolean(status || search);

  const isCalendar = vue === "calendrier";
  const currentMonth = new Date().toISOString().slice(0, 7);
  const month =
    mois && /^\d{4}-(0[1-9]|1[0-2])$/.test(mois) ? mois : currentMonth;

  function hrefWith(extra: Record<string, string | undefined>) {
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (q) params.set("q", q);
    for (const [key, value] of Object.entries(extra)) {
      if (value) params.set(key, value);
    }
    const query = params.toString();
    return query ? `/projects/${id}?${query}` : `/projects/${id}`;
  }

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
        <div className="basis-full sm:min-w-0 sm:flex-1 sm:basis-0">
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
        <div className="flex flex-wrap gap-3">
          <CreateTaskButton projectId={project.id} people={people} />
          <AiTaskButton projectId={project.id} people={people} />
        </div>
      </header>

      <ProjectContributors owner={project.owner} members={project.members} />

      <section
        aria-labelledby="tasks-title"
        className="border-grey-200 rounded-xl border bg-white p-6 lg:px-11 lg:py-10"
      >
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 id="tasks-title" className="font-heading text-lg font-semibold">
              Tâches
            </h2>
            <p className="text-grey-600 text-sm">Par ordre de priorité</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <ViewToggle
              label="Affichage des tâches"
              items={[
                {
                  href: hrefWith({}),
                  label: "Liste",
                  icon: <ListIcon />,
                  active: !isCalendar,
                },
                {
                  href: hrefWith({ vue: "calendrier" }),
                  label: "Calendrier",
                  icon: <CalendarIcon />,
                  active: isCalendar,
                },
              ]}
            />
            <TaskFilters />
          </div>
        </div>

        {isCalendar ? (
          <ProjectCalendar
            tasks={visibleTasks}
            month={month}
            hrefForMonth={(target) =>
              hrefWith({ vue: "calendrier", mois: target })
            }
          />
        ) : visibleTasks.length === 0 ? (
          <p role="status">
            {isFiltered
              ? "Aucune tâche ne correspond à votre recherche."
              : "Aucune tâche pour le moment."}
          </p>
        ) : (
          <ul className="flex flex-col gap-4 lg:px-8">
            {visibleTasks.map((task) => (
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
