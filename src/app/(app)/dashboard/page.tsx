import CreateProjectButton from "@/components/projects/CreateProjectButton";
import DashboardTaskCard from "@/components/dashboard/DashboardTaskCard";
import KanbanBoard from "@/components/dashboard/KanbanBoard";
import TaskSearch from "@/components/dashboard/TaskSearch";
import ViewToggle, { CalendarIcon, ListIcon } from "@/components/ui/ViewToggle";
import { getAssignedTasks } from "@/lib/dashboard";
import { getCurrentUser } from "@/lib/user";

export const metadata = { title: "Tableau de bord – Abricot" };

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ vue?: string; q?: string }>;
}) {
  const { vue, q } = await searchParams;
  const [user, tasks] = await Promise.all([
    getCurrentUser(),
    getAssignedTasks(),
  ]);

  const isKanban = vue === "kanban";
  const search = q?.trim().toLowerCase() ?? "";
  const visibleTasks = tasks.filter(
    (task) =>
      !search ||
      task.title.toLowerCase().includes(search) ||
      (task.description ?? "").toLowerCase().includes(search),
  );

  return (
    <div className="mx-auto flex max-w-[1440px] flex-col gap-8 px-6 py-12 lg:px-[100px]">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-semibold">
            Tableau de bord
          </h1>
          <p className="mt-2">
            Bonjour {user.name ?? user.email}, voici un aperçu de vos projets et
            tâches
          </p>
        </div>
        <CreateProjectButton />
      </header>

      <div className="mt-6">
        <ViewToggle
          label="Affichage des tâches"
          items={[
            {
              href: "/dashboard",
              label: "Liste",
              icon: <ListIcon />,
              active: !isKanban,
            },
            {
              href: "/dashboard?vue=kanban",
              label: "Kanban",
              icon: <CalendarIcon />,
              active: isKanban,
            },
          ]}
        />
      </div>

      {isKanban ? (
        <KanbanBoard tasks={tasks} />
      ) : (
        <section
          aria-labelledby="assigned-title"
          className="border-grey-200 rounded-xl border bg-white p-6 lg:px-10 lg:py-8"
        >
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2
                id="assigned-title"
                className="font-heading text-lg font-semibold"
              >
                Mes tâches assignées
              </h2>
              <p className="text-grey-600 text-sm">Par ordre de priorité</p>
            </div>
            <TaskSearch />
          </div>

          {visibleTasks.length === 0 ? (
            <p role="status">
              {search
                ? "Aucune tâche ne correspond à votre recherche."
                : "Aucune tâche ne vous est assignée pour le moment."}
            </p>
          ) : (
            <ul className="flex flex-col gap-4">
              {visibleTasks.map((task) => (
                <li key={task.id}>
                  <DashboardTaskCard task={task} variant="list" />
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
