import DashboardTaskCard from "@/components/dashboard/DashboardTaskCard";
import type { AssignedTask } from "@/lib/dashboard";
import type { TaskStatus } from "@/lib/tasks";

const COLUMNS: { status: TaskStatus; title: string }[] = [
  { status: "TODO", title: "À faire" },
  { status: "IN_PROGRESS", title: "En cours" },
  { status: "DONE", title: "Terminées" },
];

export default function KanbanBoard({ tasks }: { tasks: AssignedTask[] }) {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {COLUMNS.map((column) => {
        const columnTasks = tasks.filter((t) => t.status === column.status);
        const titleId = `kanban-${column.status}`;
        return (
          <section
            key={column.status}
            aria-labelledby={titleId}
            className="border-brand-main/30 flex flex-col gap-6 rounded-xl border bg-white p-4"
          >
            <h2
              id={titleId}
              className="font-heading flex items-center gap-3 text-sm font-bold"
            >
              {column.title}
              <span className="bg-grey-200 rounded-full px-2.5 py-0.5 text-xs">
                <span className="sr-only">Nombre de tâches : </span>
                {columnTasks.length}
              </span>
            </h2>
            {columnTasks.length === 0 ? (
              <p className="text-grey-600 text-sm">Aucune tâche.</p>
            ) : (
              <ul className="flex flex-col gap-4">
                {columnTasks.map((task) => (
                  <li key={task.id}>
                    <DashboardTaskCard task={task} variant="kanban" />
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
