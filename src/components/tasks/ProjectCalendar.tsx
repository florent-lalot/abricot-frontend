import Link from "next/link";
import type { Task, TaskStatus } from "@/lib/tasks";

const DAYS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

const STATUS_STYLES: Record<TaskStatus, string> = {
  TODO: "bg-error-light text-red-700",
  IN_PROGRESS: "bg-warning-light text-amber-800",
  DONE: "bg-success-light text-green-800",
  CANCELLED: "bg-grey-200 text-grey-800",
};

const monthFormat = new Intl.DateTimeFormat("fr-FR", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const dayFormat = new Intl.DateTimeFormat("fr-FR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

function shiftMonth(year: number, month: number, delta: number) {
  const date = new Date(Date.UTC(year, month - 1 + delta, 1));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

type ProjectCalendarProps = {
  tasks: Task[];
  month: string;
  hrefForMonth: (month: string) => string;
};

export default function ProjectCalendar({
  tasks,
  month,
  hrefForMonth,
}: ProjectCalendarProps) {
  const [year, monthNumber] = month.split("-").map(Number);
  const firstDay = new Date(Date.UTC(year, monthNumber - 1, 1));
  const daysInMonth = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  const offset = (firstDay.getUTCDay() + 6) % 7;

  const byDay = new Map<string, Task[]>();
  const withoutDate: Task[] = [];
  for (const task of tasks) {
    if (!task.dueDate) {
      withoutDate.push(task);
      continue;
    }
    const key = task.dueDate.slice(0, 10);
    byDay.set(key, [...(byDay.get(key) ?? []), task]);
  }

  const cells: (number | null)[] = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, index) =>
    cells.slice(index * 7, index * 7 + 7),
  );

  const linkClass =
    "border-grey-200 hover:bg-grey-100 flex h-10 items-center rounded-lg border bg-white px-4 text-sm transition-colors";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <h3 className="font-heading text-lg font-semibold capitalize">
          {monthFormat.format(firstDay)}
        </h3>
        <div className="flex gap-2">
          <Link
            href={hrefForMonth(shiftMonth(year, monthNumber, -1))}
            className={linkClass}
          >
            <span aria-hidden="true">←</span>
            <span className="sr-only">Mois précédent</span>
          </Link>
          <Link
            href={hrefForMonth(shiftMonth(year, monthNumber, 1))}
            className={linkClass}
          >
            <span aria-hidden="true">→</span>
            <span className="sr-only">Mois suivant</span>
          </Link>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] table-fixed border-collapse">
          <caption className="sr-only">
            Tâches de {monthFormat.format(firstDay)} par date d&apos;échéance
          </caption>
          <thead>
            <tr>
              {DAYS.map((day) => (
                <th
                  key={day}
                  scope="col"
                  className="border-grey-200 text-grey-600 border p-2 text-left text-xs font-normal"
                >
                  {day}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeks.map((week, weekIndex) => (
              <tr key={weekIndex}>
                {week.map((day, dayIndex) => {
                  if (day === null) {
                    return (
                      <td
                        key={dayIndex}
                        className="border-grey-200 bg-grey-50 border"
                      />
                    );
                  }
                  const key = `${month}-${String(day).padStart(2, "0")}`;
                  const dayTasks = byDay.get(key) ?? [];
                  const date = new Date(`${key}T00:00:00Z`);
                  return (
                    <td
                      key={dayIndex}
                      className="border-grey-200 h-28 border p-2 align-top"
                    >
                      <p
                        className="text-grey-600 mb-1 text-xs"
                        aria-hidden="true"
                      >
                        {day}
                      </p>
                      {dayTasks.length > 0 && (
                        <>
                          <p className="sr-only">{dayFormat.format(date)}</p>
                          <ul className="flex flex-col gap-1">
                            {dayTasks.map((task) => (
                              <li
                                key={task.id}
                                title={task.title}
                                className={`truncate rounded px-2 py-0.5 text-xs ${STATUS_STYLES[task.status]}`}
                              >
                                {task.title}
                              </li>
                            ))}
                          </ul>
                        </>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {withoutDate.length > 0 && (
        <section aria-labelledby="no-date-title">
          <h4 id="no-date-title" className="mb-2 text-sm font-semibold">
            Sans échéance
          </h4>
          <ul className="flex flex-wrap gap-2">
            {withoutDate.map((task) => (
              <li
                key={task.id}
                className={`rounded px-2 py-0.5 text-xs ${STATUS_STYLES[task.status]}`}
              >
                {task.title}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
