"use client";

import Link from "next/link";
import { Play, History } from "lucide-react";
import { useUserState } from "@/components/state-provider";
import { getCourseTheme } from "@/components/course-theme";

export interface LessonInfo {
  title: string;
  courseId: string;
  courseTitle: string;
}

function fmt(seconds: number): string {
  const s = Math.floor(seconds % 60);
  const m = Math.floor(seconds / 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function ContinueWatching({ lookup }: { lookup: Record<string, LessonInfo> }) {
  const { lastWatched, getPosition, ready } = useUserState();

  if (!ready) return null;

  const items = Object.values(lastWatched)
    .map((lessonId) => ({ lessonId, info: lookup[lessonId] }))
    .filter((x): x is { lessonId: string; info: LessonInfo } => Boolean(x.info))
    .slice(0, 4);

  if (items.length === 0) return null;

  return (
    <section className="space-y-3">
      <h2 className="flex items-center gap-2 text-lg font-semibold">
        <History className="h-5 w-5 text-accent" /> Continuar assistindo
      </h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {items.map(({ lessonId, info }, i) => {
          const { Icon, gradient } = getCourseTheme(info.courseTitle, i);
          const pos = getPosition(lessonId);
          return (
            <Link
              key={lessonId}
              href={`/aula/${lessonId}`}
              className="group flex items-center gap-3 overflow-hidden rounded-xl border border-border bg-surface p-3 transition-all hover:-translate-y-0.5 hover:border-accent/60 hover:shadow-lg"
            >
              <span
                className={`grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-gradient-to-br ${gradient} text-white`}
              >
                <Icon className="h-6 w-6" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs text-muted">{info.courseTitle}</p>
                <p className="truncate text-sm font-medium">{info.title}</p>
                {pos > 5 && (
                  <p className="mt-0.5 text-xs text-accent">retomar em {fmt(pos)}</p>
                )}
              </div>
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent/15 text-accent transition-colors group-hover:bg-accent group-hover:text-accent-fg">
                <Play className="h-4 w-4" />
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
