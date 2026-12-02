import CommentForm from "@/components/tasks/CommentForm";
import TaskMenu from "@/components/tasks/TaskMenu";
import Avatar from "@/components/ui/Avatar";
import TaskStatusTag from "@/components/tasks/TaskStatusTag";
import { formatDate } from "@/lib/format";
import type { UserSummary } from "@/lib/projects";
import type { Task } from "@/lib/tasks";

export default function TaskCard({
  task,
  projectId,
  people,
}: {
  task: Task;
  projectId: string;
  people: UserSummary[];
}) {
  return (
    <article className="border-grey-200 rounded-xl border bg-white">
      <div className="flex flex-col gap-4 p-6">
        <div className="flex flex-col gap-2">
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <h3 className="font-heading font-semibold">{task.title}</h3>
              <TaskStatusTag status={task.status} />
            </div>
            <TaskMenu
              projectId={projectId}
              people={people}
              task={{
                id: task.id,
                title: task.title,
                description: task.description ?? "",
                dueDate: task.dueDate?.slice(0, 10) ?? "",
                status: task.status,
                assigneeIds: task.assignees.map((a) => a.user.id),
              }}
            />
          </div>
          {task.description && (
            <p className="text-grey-600 text-sm">{task.description}</p>
          )}
        </div>

        {task.dueDate && (
          <p className="text-grey-600 flex items-center gap-2 text-xs">
            Échéance :
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
              aria-hidden="true"
            >
              <rect x="1.5" y="2.5" width="11" height="10" rx="1.5" />
              <path d="M1.5 5.5h11M4.5 1v3M9.5 1v3" strokeLinecap="round" />
            </svg>
            <time dateTime={task.dueDate} className="text-grey-950">
              {formatDate(task.dueDate)}
            </time>
          </p>
        )}

        {task.assignees.length > 0 && (
          <div className="text-grey-600 flex flex-wrap items-center gap-2 text-xs">
            <span>Assigné à :</span>
            <ul className="flex flex-wrap gap-2">
              {task.assignees.map((assignee) => (
                <li key={assignee.id} className="flex items-center gap-1">
                  <Avatar user={assignee.user} />
                  <span className="bg-grey-200 text-grey-800 rounded-full px-3 py-1 text-sm">
                    {assignee.user.name ?? assignee.user.email}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <details className="group border-grey-200 mx-6 border-t">
        <summary className="flex cursor-pointer list-none items-center justify-between py-4 text-sm [&::-webkit-details-marker]:hidden">
          Commentaires ({task.comments.length})
          <svg
            width="14"
            height="14"
            viewBox="0 0 14 14"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="transition-transform group-open:rotate-180"
            aria-hidden="true"
          >
            <path d="M2 5l5 5 5-5" />
          </svg>
        </summary>
        {task.comments.length === 0 ? (
          <p className="text-grey-600 pb-4 text-sm">Aucun commentaire.</p>
        ) : (
          <ul className="flex flex-col gap-4 pb-6">
            {task.comments.map((comment) => (
              <li key={comment.id} className="flex gap-3">
                <Avatar user={comment.author} />
                <div className="flex flex-col gap-1">
                  <p className="text-sm">
                    <span className="font-semibold">
                      {comment.author.name ?? comment.author.email}
                    </span>{" "}
                    <time
                      dateTime={comment.createdAt}
                      className="text-grey-600 text-xs"
                    >
                      {formatDate(comment.createdAt)}
                    </time>
                  </p>
                  <p className="text-grey-800 text-sm">{comment.content}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
        <CommentForm projectId={projectId} taskId={task.id} />
      </details>
    </article>
  );
}
