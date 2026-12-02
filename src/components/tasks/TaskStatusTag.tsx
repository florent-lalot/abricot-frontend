import { STATUS_LABELS, type TaskStatus } from "@/lib/tasks";

const STYLES: Record<TaskStatus, string> = {
  TODO: "bg-error-light text-red-700",
  IN_PROGRESS: "bg-warning-light text-amber-800",
  DONE: "bg-success-light text-green-800",
  CANCELLED: "bg-grey-200 text-grey-800",
};

export default function TaskStatusTag({ status }: { status: TaskStatus }) {
  return (
    <span className={`rounded-full px-3 py-1 text-xs ${STYLES[status]}`}>
      {STATUS_LABELS[status]}
    </span>
  );
}
