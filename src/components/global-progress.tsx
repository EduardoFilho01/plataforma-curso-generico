"use client";

import { Flame, CheckCircle2, ListChecks } from "lucide-react";
import { ProgressBar } from "@/components/ui/progress-bar";
import { useUserState } from "@/components/state-provider";

export function GlobalProgress({ allLessonIds }: { allLessonIds: string[] }) {
  const { watched, ready } = useUserState();
  const total = allLessonIds.length;
  const done = allLessonIds.reduce((n, id) => n + (watched[id] ? 1 : 0), 0);
  const percent = total ? Math.round((done / total) * 100) : 0;

  return (
    <section className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-accent/15 text-accent">
            <Flame className="h-6 w-6" />
          </span>
          <div>
            <p className="text-sm text-muted">Progresso geral</p>
            <p className="text-xl font-bold">
              {ready ? `${done} de ${total} aulas` : "carregando…"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-5 text-sm">
          <div className="flex items-center gap-2 text-muted">
            <ListChecks className="h-4 w-4" /> {total} aulas
          </div>
          <div className="flex items-center gap-2 text-success">
            <CheckCircle2 className="h-4 w-4" /> {done} concluídas
          </div>
          <span className="text-2xl font-bold text-foreground">{percent}%</span>
        </div>
      </div>
      <div className="mt-4">
        <ProgressBar percent={percent} />
      </div>
    </section>
  );
}
