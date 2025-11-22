'use client';

import { KanbanBoard } from "@/components/kanban/KanbanBoard";

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-100 via-sky-50 to-violet-100 px-4 py-12 font-sans text-slate-900 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900">
      <div className="mx-auto flex max-w-7xl flex-col gap-8">
        <KanbanBoard />
      </div>
    </main>
  );
}
