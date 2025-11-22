import { useCallback, useMemo, useState } from "react";
import { Column } from "@/components/kanban/Column";
import { TaskCard } from "@/components/kanban/TaskCard";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { ColumnDefinition, ColumnId, Priority, Task } from "@/types/kanban";
import clsx from "clsx";
import { LayoutGrid, Search } from "lucide-react";

const columns: ColumnDefinition[] = [
  { id: "backlog", name: "Backlog", accent: "linear-gradient(135deg,#818cf8,#6366f1)" },
  { id: "todo", name: "Todo", accent: "linear-gradient(135deg,#f97316,#fb923c)" },
  { id: "inProgress", name: "In Progress", accent: "linear-gradient(135deg,#22d3ee,#06b6d4)" },
  { id: "review", name: "Review", accent: "linear-gradient(135deg,#a855f7,#d946ef)" },
  { id: "done", name: "Done", accent: "linear-gradient(135deg,#34d399,#10b981)" },
];

const templateTasks: Task[] = [
  {
    id: "seed-1",
    title: "Design onboarding flow",
    description: "Map out the onboarding journey for new teams joining the platform.",
    status: "backlog",
    priority: "medium",
    labels: ["design", "ux"],
    dueDate: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "seed-2",
    title: "Implement Kanban drag & drop",
    description: "Allow cards to be dragged between columns with momentum feedback.",
    status: "inProgress",
    priority: "high",
    labels: ["frontend"],
    dueDate: new Date(Date.now() + 86400000).toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "seed-3",
    title: "QA smoke test checklist",
    description: "Prepare repeatable QA steps for each release candidate build.",
    status: "review",
    priority: "low",
    labels: ["qa"],
    dueDate: new Date(Date.now() + 3 * 86400000).toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "seed-4",
    title: "Vercel deployment automation",
    description: "Wire up GitHub actions to trigger production deploys on main merges.",
    status: "done",
    priority: "medium",
    labels: ["devops"],
    dueDate: new Date(Date.now() - 2 * 86400000).toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

interface TaskDraft extends Omit<Task, "id" | "createdAt" | "updatedAt"> {
  id?: string;
}

const defaultDraft: TaskDraft = {
  title: "",
  description: "",
  assignee: "",
  labels: [],
  dueDate: undefined,
  priority: "medium",
  status: "todo",
};

export function KanbanBoard() {
  const [tasks, setTasks, ready] = useLocalStorage<Task[]>("kanban:tasks", templateTasks);
  const [searchTerm, setSearchTerm] = useState("");
  const [draft, setDraft] = useState<TaskDraft>(defaultDraft);
  const [isOpen, setIsOpen] = useState(false);

  const filteredTasks = useMemo(() => {
    if (!searchTerm.trim()) return tasks;
    const needle = searchTerm.toLowerCase();
    return tasks.filter(
      (task) =>
        task.title.toLowerCase().includes(needle) ||
        task.description.toLowerCase().includes(needle) ||
        task.labels.some((label) => label.toLowerCase().includes(needle)),
    );
  }, [tasks, searchTerm]);

  const groupedTasks = useMemo(() => {
    const map = new Map<ColumnId, Task[]>();
    columns.forEach((column) => map.set(column.id, []));
    filteredTasks.forEach((task) => {
      const list = map.get(task.status);
      if (!list) return;
      list.push(task);
    });
    return map;
  }, [filteredTasks]);

  const handleDrop = (columnId: ColumnId, taskId: string) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== taskId) return task;
        return {
          ...task,
          status: columnId,
          updatedAt: new Date().toISOString(),
        };
      }),
    );
  };

  const handleDragStart = (event: React.DragEvent<HTMLElement>, taskId: string) => {
    event.dataTransfer.setData("text/plain", taskId);
    event.dataTransfer.effectAllowed = "move";
  };

  const openCreateModal = (columnId?: ColumnId) => {
    setDraft({
      ...defaultDraft,
      status: columnId ?? "todo",
      labels: [],
    });
    setIsOpen(true);
  };

  const openEditModal = (task: Task) => {
    const { id, ...rest } = task;
    setDraft({
      ...rest,
      labels: [...rest.labels],
      assignee: rest.assignee ?? "",
      id,
    });
    setIsOpen(true);
  };

  const closeModal = () => {
    setIsOpen(false);
    setDraft(defaultDraft);
  };

  const saveDraft = () => {
    const trimmedTitle = draft.title.trim();
    if (!trimmedTitle) return;

    const normalizedDraft = {
      ...draft,
      title: trimmedTitle,
      description: draft.description.trim(),
      assignee: draft.assignee?.trim() || undefined,
      labels: draft.labels.filter(Boolean),
    };

    setTasks((prev) => {
      if (draft.id) {
        return prev.map((task) =>
          task.id === draft.id
            ? {
                ...task,
                ...normalizedDraft,
                updatedAt: new Date().toISOString(),
              }
            : task,
        );
      }

      const now = new Date().toISOString();
      const newTask: Task = {
        id: crypto.randomUUID(),
        title: normalizedDraft.title,
        description: normalizedDraft.description,
        status: normalizedDraft.status,
        priority: normalizedDraft.priority,
        labels: normalizedDraft.labels,
        dueDate: normalizedDraft.dueDate,
        assignee: normalizedDraft.assignee,
        createdAt: now,
        updatedAt: now,
      };
      return [newTask, ...prev];
    });

    closeModal();
  };

  const deleteTask = useCallback(
    (taskId: string) => {
      setTasks((prev) => prev.filter((task) => task.id !== taskId));
    },
    [setTasks],
  );

  if (!ready) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-white/30 border-t-sky-400" />
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-screen flex-col gap-8 pb-16">
      <header className="flex flex-col gap-6 rounded-3xl bg-white/50 p-8 shadow-sm backdrop-blur dark:bg-zinc-900/70">
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-sky-500">
              <LayoutGrid className="h-4 w-4" />
              Flowstate
            </p>
            <h1 className="text-3xl font-semibold text-slate-900 dark:text-slate-100">
              Team Kanban Workspace
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-slate-500 dark:text-slate-400">
              Organize product initiatives, balance workloads, and keep stakeholders aligned across
              the delivery lifecycle.
            </p>
          </div>
          <div className="flex gap-3">
            <button
              className="rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-700 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
              onClick={() => openCreateModal()}
            >
              New Task
            </button>
            <button
              className="rounded-full border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:text-slate-800 dark:border-zinc-700 dark:text-zinc-300 dark:hover:text-white"
              onClick={() => setTasks(templateTasks)}
            >
              Load Template Data
            </button>
          </div>
        </div>

        <div className="relative flex items-center rounded-full border border-white/20 bg-white/60 px-4 py-3 text-sm shadow-inner transition focus-within:border-sky-300 dark:bg-zinc-950/60">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search across titles, descriptions, or tags…"
            className="ml-3 flex-1 bg-transparent text-slate-600 outline-none placeholder:text-slate-400 dark:text-slate-200"
          />
        </div>
      </header>

      <div className="flex flex-1 flex-col gap-4 overflow-x-auto pb-4">
        <div className="grid min-h-[600px] min-w-max grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
          {columns.map((column) => {
            const tasksForColumn = groupedTasks.get(column.id) ?? [];
            return (
              <Column
                key={column.id}
                column={column}
                taskCount={tasksForColumn.length}
                onAddTask={openCreateModal}
                droppableProps={{
                  onDragOver: (event) => {
                    event.preventDefault();
                    event.dataTransfer.dropEffect = "move";
                  },
                  onDrop: (event) => {
                    event.preventDefault();
                    const taskId = event.dataTransfer.getData("text/plain");
                    if (!taskId) return;
                    handleDrop(column.id, taskId);
                  },
                }}
              >
                {tasksForColumn.map((task) => (
                  <div
                    key={task.id}
                    draggable
                    onDragStart={(event) => handleDragStart(event, task.id)}
                    className={clsx(
                      "cursor-grab active:cursor-grabbing",
                      "transition active:scale-[0.99]",
                    )}
                  >
                    <TaskCard task={task} onEdit={openEditModal} onDelete={deleteTask} />
                  </div>
                ))}
              </Column>
            );
          })}
        </div>
      </div>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 px-4 py-8 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl border border-white/10 bg-white p-8 shadow-2xl dark:bg-zinc-950">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
              {draft.id ? "Edit Task" : "Create Task"}
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Capture the essentials. You can always refine details later.
            </p>

            <div className="mt-6 flex flex-col gap-4">
              <label className="flex flex-col gap-2 text-sm font-medium text-slate-600 dark:text-slate-300">
                Title
                <input
                  value={draft.title}
                  onChange={(event) => setDraft((prev) => ({ ...prev, title: event.target.value }))}
                  placeholder="Define the problem or outcome"
                  className="rounded-2xl border border-slate-200 bg-transparent px-4 py-3 text-sm font-normal text-slate-700 outline-none transition focus:border-sky-300 focus:ring-2 focus:ring-sky-200 dark:border-zinc-700 dark:text-slate-200"
                />
              </label>

              <label className="flex flex-col gap-2 text-sm font-medium text-slate-600 dark:text-slate-300">
                Description
                <textarea
                  value={draft.description}
                  onChange={(event) =>
                    setDraft((prev) => ({ ...prev, description: event.target.value }))
                  }
                  rows={4}
                  placeholder="What needs to happen for this task to be considered complete?"
                  className="rounded-2xl border border-slate-200 bg-transparent px-4 py-3 text-sm font-normal text-slate-700 outline-none transition focus:border-sky-300 focus:ring-2 focus:ring-sky-200 dark:border-zinc-700 dark:text-slate-200"
                />
              </label>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <label className="flex flex-col gap-2 text-sm font-medium text-slate-600 dark:text-slate-300">
                  Status
                  <select
                    value={draft.status}
                    onChange={(event) =>
                      setDraft((prev) => ({ ...prev, status: event.target.value as ColumnId }))
                    }
                    className="rounded-2xl border border-slate-200 bg-transparent px-4 py-3 text-sm font-normal text-slate-700 outline-none transition focus:border-sky-300 focus:ring-2 focus:ring-sky-200 dark:border-zinc-700 dark:text-slate-200"
                  >
                    {columns.map((column) => (
                      <option key={column.id} value={column.id}>
                        {column.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-2 text-sm font-medium text-slate-600 dark:text-slate-300">
                  Priority
                  <select
                    value={draft.priority}
                    onChange={(event) =>
                      setDraft((prev) => ({
                        ...prev,
                        priority: event.target.value as Priority,
                      }))
                    }
                    className="rounded-2xl border border-slate-200 bg-transparent px-4 py-3 text-sm font-normal text-slate-700 outline-none transition focus:border-sky-300 focus:ring-2 focus:ring-sky-200 dark:border-zinc-700 dark:text-slate-200"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </label>

                <label className="flex flex-col gap-2 text-sm font-medium text-slate-600 dark:text-slate-300">
                  Labels (comma separated)
                  <input
                    value={draft.labels.join(", ")}
                    onChange={(event) =>
                      setDraft((prev) => ({
                        ...prev,
                        labels: event.target.value
                          .split(",")
                          .map((label) => label.trim())
                          .filter(Boolean),
                      }))
                    }
                    placeholder="frontend, research, qa"
                    className="rounded-2xl border border-slate-200 bg-transparent px-4 py-3 text-sm font-normal text-slate-700 outline-none transition focus:border-sky-300 focus:ring-2 focus:ring-sky-200 dark:border-zinc-700 dark:text-slate-200"
                  />
                </label>

                <label className="flex flex-col gap-2 text-sm font-medium text-slate-600 dark:text-slate-300">
                  Due date
                  <input
                    type="date"
                    value={draft.dueDate ? draft.dueDate.split("T")[0] : ""}
                    onChange={(event) =>
                      setDraft((prev) => ({
                        ...prev,
                        dueDate: event.target.value ? `${event.target.value}T00:00:00.000Z` : undefined,
                      }))
                    }
                    className="rounded-2xl border border-slate-200 bg-transparent px-4 py-3 text-sm font-normal text-slate-700 outline-none transition focus:border-sky-300 focus:ring-2 focus:ring-sky-200 dark:border-zinc-700 dark:text-slate-200"
                  />
                </label>

                <label className="flex flex-col gap-2 text-sm font-medium text-slate-600 dark:text-slate-300">
                  Assignee
                  <input
                    value={draft.assignee ?? ""}
                    onChange={(event) =>
                      setDraft((prev) => ({
                        ...prev,
                        assignee: event.target.value || undefined,
                      }))
                    }
                    placeholder="Who is owning this?"
                    className="rounded-2xl border border-slate-200 bg-transparent px-4 py-3 text-sm font-normal text-slate-700 outline-none transition focus:border-sky-300 focus:ring-2 focus:ring-sky-200 dark:border-zinc-700 dark:text-slate-200"
                  />
                </label>
              </div>
            </div>

            <div className="mt-8 flex items-center justify-end gap-3">
              {draft.id && (
                <button
                  onClick={() => {
                    if (draft.id) {
                      deleteTask(draft.id);
                    }
                    closeModal();
                  }}
                  className="rounded-full px-6 py-2.5 text-sm font-semibold text-rose-500 transition hover:bg-rose-50 dark:hover:bg-rose-500/10"
                >
                  Delete Task
                </button>
              )}
              <button
                onClick={closeModal}
                className="rounded-full border border-slate-200 px-6 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:text-slate-800 dark:border-zinc-700 dark:text-zinc-300 dark:hover:text-white"
              >
                Close
              </button>
              <button
                onClick={saveDraft}
                className="rounded-full bg-sky-500 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-400"
              >
                {draft.id ? "Update Task" : "Create Task"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
