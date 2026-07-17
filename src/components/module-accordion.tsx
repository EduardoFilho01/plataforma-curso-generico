"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, Check, Play, Inbox, CheckCheck, X } from "lucide-react";
import type { Course } from "@/lib/catalog";
import { ProgressBar } from "@/components/ui/progress-bar";
import { useUserState } from "@/components/state-provider";

export function ModuleAccordion({ course }: { course: Course }) {
  const { watched, toggleWatched, setManyWatched, lastWatched } = useUserState();
  const firstNonEmpty = course.modules.find((m) => m.lessons.length > 0)?.id;
  const [open, setOpen] = useState<Set<string>>(
    () => new Set(firstNonEmpty ? [firstNonEmpty] : []),
  );

  function toggleOpen(id: string) {
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const continueId = lastWatched[course.id];

  return (
    <div className="space-y-3">
      {course.modules.map((mod) => {
        const done = mod.lessons.reduce((n, l) => n + (watched[l.id] ? 1 : 0), 0);
        const total = mod.lessons.length;
        const percent = total ? Math.round((done / total) * 100) : 0;
        const isOpen = open.has(mod.id);
        const allDone = total > 0 && done === total;

        return (
          <div
            key={mod.id}
            className="overflow-hidden rounded-xl border border-border bg-surface"
          >
            <button
              type="button"
              onClick={() => toggleOpen(mod.id)}
              className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-surface-2"
            >
              <span
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg text-sm font-semibold ${
                  allDone
                    ? "bg-success text-white"
                    : "bg-surface-2 text-muted"
                }`}
              >
                {allDone ? <Check className="h-4 w-4" /> : mod.order}
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="truncate font-medium">{mod.title}</h3>
                  {mod.badge && (
                    <span className="shrink-0 rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent">
                      {mod.badge}
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted">
                  {total === 0 ? "sem aulas" : `${done}/${total} aulas · ${percent}%`}
                </p>
              </div>

              {total > 0 && (
                <div className="hidden w-28 shrink-0 sm:block">
                  <ProgressBar percent={percent} size="sm" />
                </div>
              )}
              <ChevronDown
                className={`h-5 w-5 shrink-0 text-muted transition-transform ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {isOpen && (
              <div className="border-t border-border">
                {total === 0 ? (
                  <div className="flex items-center gap-2 px-4 py-4 text-sm text-muted">
                    <Inbox className="h-4 w-4" /> Este módulo ainda não tem aulas.
                  </div>
                ) : (
                  <>
                    <div className="flex justify-end border-b border-border/60 px-4 py-2">
                      <button
                        type="button"
                        onClick={() =>
                          setManyWatched(
                            mod.lessons.map((l) => l.id),
                            !allDone,
                          )
                        }
                        className="flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-muted transition-colors hover:bg-surface-2 hover:text-foreground"
                      >
                        {allDone ? (
                          <>
                            <X className="h-3.5 w-3.5" /> Desmarcar todas
                          </>
                        ) : (
                          <>
                            <CheckCheck className="h-3.5 w-3.5" /> Marcar todas como assistidas
                          </>
                        )}
                      </button>
                    </div>
                  <ul>
                    {mod.lessons.map((lesson) => {
                      const isWatched = Boolean(watched[lesson.id]);
                      const isContinue = lesson.id === continueId;
                      return (
                        <li
                          key={lesson.id}
                          className="flex items-center gap-3 border-b border-border/60 px-4 py-2.5 last:border-0 hover:bg-surface-2"
                        >
                          <button
                            type="button"
                            aria-label={isWatched ? "Marcar como não assistida" : "Marcar como assistida"}
                            onClick={() => toggleWatched(lesson.id, course.id)}
                            className={`grid h-6 w-6 shrink-0 place-items-center rounded-md border transition-colors ${
                              isWatched
                                ? "border-success bg-success text-white"
                                : "border-border bg-surface text-transparent hover:border-success"
                            }`}
                          >
                            <Check className="h-4 w-4" />
                          </button>

                          <Link
                            href={`/aula/${lesson.id}`}
                            className="flex min-w-0 flex-1 items-center gap-2 py-1"
                          >
                            <span className="w-6 shrink-0 text-right text-xs tabular-nums text-muted">
                              {lesson.order}
                            </span>
                            <span
                              className={`truncate text-sm ${
                                isWatched ? "text-muted line-through decoration-1" : ""
                              }`}
                            >
                              {lesson.title}
                            </span>
                            {lesson.badge && (
                              <span className="shrink-0 rounded-full bg-accent/15 px-1.5 py-0.5 text-[9px] font-semibold uppercase text-accent">
                                {lesson.badge}
                              </span>
                            )}
                            {isContinue && (
                              <span className="ml-auto flex shrink-0 items-center gap-1 text-[11px] font-medium text-accent">
                                <Play className="h-3 w-3" /> continuar
                              </span>
                            )}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                  </>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
