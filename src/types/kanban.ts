export type ColumnId = "backlog" | "todo" | "inProgress" | "review" | "done";

export type Priority = "low" | "medium" | "high";

export interface Task {
  id: string;
  title: string;
  description: string;
  status: ColumnId;
  priority: Priority;
  labels: string[];
  dueDate?: string;
  assignee?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ColumnDefinition {
  id: ColumnId;
  name: string;
  accent: string;
  description?: string;
}

