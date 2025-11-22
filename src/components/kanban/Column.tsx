import { ReactNode } from "react";
import { ColumnDefinition } from "@/types/kanban";
import { Plus } from "lucide-react";

interface ColumnProps {
  column: ColumnDefinition;
  children: ReactNode;
  onAddTask: (columnId: ColumnDefinition["id"]) => void;
  droppableProps: {
    onDragOver: (event: React.DragEvent<HTMLDivElement>) => void;
    onDrop: (event: React.DragEvent<HTMLDivElement>) => void;
  };
  taskCount: number;
}

export function Column({ column, children, onAddTask, droppableProps, taskCount }: ColumnProps) {
  return (
    <section
      className="flex h-full min-h-[540px] w-full flex-col rounded-3xl border border-white/10 bg-white/40 p-4 shadow-sm backdrop-blur md:w-80 dark:bg-zinc-900/60"
      {...droppableProps}
    >
      <header className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            <span
              className="inline-block h-2.5 w-2.5 rounded-full"
              style={{ background: column.accent }}
            />
            {column.name}
          </h2>
          {column.description && (
            <p className="text-xs text-slate-400 dark:text-slate-500">{column.description}</p>
          )}
        </div>
        <span className="rounded-full border border-slate-200 px-2 py-0.5 text-xs font-semibold text-slate-500 dark:border-zinc-700 dark:text-zinc-400">
          {taskCount}
        </span>
      </header>

      <div className="flex flex-1 flex-col gap-3 overflow-y-auto pb-4 pr-1">{children}</div>

      <button
        onClick={() => onAddTask(column.id)}
        className="mt-4 flex items-center justify-center gap-2 rounded-full border border-dashed border-slate-300 py-2 text-sm font-medium text-slate-500 transition hover:border-slate-400 hover:text-slate-700 dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-zinc-500 dark:hover:text-zinc-200"
      >
        <Plus className="h-4 w-4" />
        Add Task
      </button>
    </section>
  );
}

