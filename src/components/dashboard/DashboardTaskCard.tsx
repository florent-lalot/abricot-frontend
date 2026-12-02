import Link from "next/link";
import { CalendarIcon, CommentIcon, FolderIcon } from "@/components/ui/icons";
import TaskStatusTag from "@/components/tasks/TaskStatusTag";
import { formatDate } from "@/lib/format";
import type { AssignedTask } from "@/lib/dashboard";

function Meta({ task }: { task: AssignedTask }) {
  return (
    <ul className="text-grey-600 text-2xs flex flex-wrap items-center gap-x-3 gap-y-1">
      <li className="flex items-center gap-1.5">
        <span className="text-grey-400">
          <FolderIcon size={15} />
        </span>
        <span className="sr-only">Projet : </span>
        {task.project.name}
      </li>
      {task.dueDate && (
        <li className="border-grey-200 flex items-center gap-1.5 border-l pl-3">
          <CalendarIcon size={13} />
          <span className="sr-only">Échéance : </span>
          <time dateTime={task.dueDate}>{formatDate(task.dueDate)}</time>
        </li>
      )}
      <li className="border-grey-200 flex items-center gap-1.5 border-l pl-3">
        <CommentIcon size={13} />
        <span className="sr-only">Commentaires : </span>
        {task.comments.length}
      </li>
    </ul>
  );
}

function SeeLink({ task }: { task: AssignedTask }) {
  return (
    <Link
      href={`/projects/${task.project.id}`}
      className="bg-grey-800 hover:bg-grey-950 flex h-[46px] w-[110px] items-center justify-center rounded-[10px] text-base text-white transition-colors"
    >
      Voir<span className="sr-only"> la tâche {task.title}</span>
    </Link>
  );
}

export default function DashboardTaskCard({
  task,
  variant,
}: {
  task: AssignedTask;
  variant: "list" | "kanban";
}) {
  if (variant === "kanban") {
    return (
      <article className="border-grey-200 flex flex-col gap-6 rounded-xl border bg-white px-6 py-7">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-heading font-semibold">{task.title}</h3>
            <TaskStatusTag status={task.status} />
          </div>
          {task.description && (
            <p className="text-grey-600 line-clamp-2 text-xs">
              {task.description}
            </p>
          )}
        </div>
        <Meta task={task} />
        <div>
          <SeeLink task={task} />
        </div>
      </article>
    );
  }

  return (
    <article className="border-grey-200 flex flex-col gap-6 rounded-xl border bg-white px-6 py-7 sm:flex-row sm:justify-between sm:gap-4 lg:px-7">
      <div className="flex min-w-0 flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h3 className="font-heading font-semibold">{task.title}</h3>
          {task.description && (
            <p className="text-grey-600 line-clamp-2 text-xs">
              {task.description}
            </p>
          )}
        </div>
        <Meta task={task} />
      </div>
      <div className="flex shrink-0 items-center justify-between gap-4 sm:flex-col sm:items-end sm:gap-8">
        <TaskStatusTag status={task.status} />
        <SeeLink task={task} />
      </div>
    </article>
  );
}
