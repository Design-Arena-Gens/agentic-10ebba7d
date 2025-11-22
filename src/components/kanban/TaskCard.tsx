import { Task } from "@/types/kanban";
import clsx from "clsx";
import { format } from "date-fns";
import { GripVertical, Pencil, Trash2 } from "lucide-react";

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  draggable?: boolean;
}

const priorityColors: Record<Task["priority"], string> = {
  low: "from-emerald-500/10 to-emerald-500/5 text-emerald-600 border-emerald-500/30",
  medium: "from-amber-500/10 to-amber-500/5 text-amber-600 border-amber-500/30",
  high: "from-rose-500/10 to-rose-500/5 text-rose-600 border-rose-500/30",
};

export function TaskCard({ task, onEdit, onDelete, draggable = true }: TaskCardProps) {
  const dueDate = task.dueDate ? new Date(task.dueDate) : null;
  const dueDateLabel = dueDate && !Number.isNaN(dueDate.valueOf()) ? format(dueDate, "MMM d") : null;

  return (
    <article
      className="group relative rounded-xl border border-white/10 bg-white/70 p-4 shadow-sm backdrop-blur transition hover:-translate-y-0.5 hover:shadow-md dark:bg-zinc-900/60"
      draggable={draggable}
      data-task-id={task.id}
    >
      <header className="mb-2 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-sm font-semibold text-slate-600 dark:bg-zinc-800 dark:text-zinc-300">
            {(task.title || "?")
              .split(" ")
              .map((word) => word[0])
              .join("")
              .slice(0, 2)
              .toUpperCase() || "?"}
          </span>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{task.title}</h3>
        </div>
        <div className="flex items-center gap-2 opacity-0 transition group-hover:opacity-100">
          <button
            className="rounded-full border border-slate-200 p-1 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:border-zinc-700 dark:hover:bg-zinc-800"
            onClick={() => onEdit(task)}
            aria-label="Edit task"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            className="rounded-full border border-slate-200 p-1 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:border-zinc-700 dark:hover:bg-zinc-800"
            onClick={() => onDelete(task.id)}
            aria-label="Delete task"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </header>

      <p className="mb-4 text-sm text-slate-600 dark:text-slate-300 line-clamp-3">{task.description}</p>

      <footer className="flex flex-wrap items-center gap-2 text-xs">
        <span
          className={clsx(
            "flex items-center gap-1 rounded-full border bg-gradient-to-br px-3 py-1 font-medium capitalize",
            priorityColors[task.priority],
          )}
        >
          <GripVertical className="h-3 w-3 opacity-70" />
          {task.priority} priority
        </span>

        {dueDateLabel && (
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600 dark:bg-zinc-800 dark:text-zinc-300">
            Due {dueDateLabel}
          </span>
        )}

        {task.assignee && (
          <span className="rounded-full border border-slate-200 px-2.5 py-1 text-slate-500 dark:border-zinc-700 dark:text-zinc-300">
            {task.assignee}
          </span>
        )}

        {task.labels.map((label) => (
          <span
            key={label}
            className="rounded-full bg-sky-100 px-2.5 py-1 font-medium text-sky-600 dark:bg-sky-900/50 dark:text-sky-200"
          >
            {label}
          </span>
        ))}
      </footer>
    </article>
  );
}
