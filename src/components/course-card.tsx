"use client";

import Link from "next/link";
import { Layers, PlayCircle, CheckCircle2 } from "lucide-react";
import { ProgressBar } from "@/components/ui/progress-bar";
import { useUserState } from "@/components/state-provider";
import { getCourseTheme, DOT_PATTERN } from "@/components/course-theme";

interface CourseCardProps {
  id: string;
  title: string;
  totalModules: number;
  totalLessons: number;
  lessonIds: string[];
  index: number;
  hasCover?: boolean;
}

export function CourseCard({
  id,
  title,
  totalModules,
  totalLessons,
  lessonIds,
  index,
  hasCover,
}: CourseCardProps) {
  const { watched, lastWatched, ready } = useUserState();
  const continueLessonId = lastWatched[id];
  const done = lessonIds.reduce((n, lid) => n + (watched[lid] ? 1 : 0), 0);
  const percent = totalLessons ? Math.round((done / totalLessons) * 100) : 0;
  const { Icon, gradient } = getCourseTheme(title, index);
  const completed = done === totalLessons && totalLessons > 0;

  return (
    <Link
      href={`/curso/${id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-all hover:-translate-y-0.5 hover:border-accent/60 hover:shadow-xl"
    >
      <div className={`relative h-28 overflow-hidden bg-gradient-to-br ${gradient}`}>
        {hasCover ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/api/cover/${id}`}
              alt=""
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
          </>
        ) : (
          <>
            <div className="absolute inset-0 opacity-20" style={DOT_PATTERN} />
            <Icon
              className="absolute -right-3 top-2 h-24 w-24 text-white/20 transition-transform duration-300 group-hover:scale-110"
              strokeWidth={1.5}
            />
          </>
        )}
        {completed && (
          <span className="absolute left-4 top-4 flex items-center gap-1 rounded-full bg-black/25 px-2.5 py-1 text-xs font-medium text-white backdrop-blur">
            <CheckCircle2 className="h-3.5 w-3.5" /> Concluído
          </span>
        )}
        <div className="absolute bottom-3 left-4 right-4 flex items-center gap-3 text-xs font-medium text-white/90">
          <span className="flex items-center gap-1">
            <Layers className="h-3.5 w-3.5" /> {totalModules} módulos
          </span>
          <span className="flex items-center gap-1">
            <PlayCircle className="h-3.5 w-3.5" /> {totalLessons} aulas
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <h3 className="line-clamp-2 min-h-[2.75rem] font-semibold leading-snug">{title}</h3>

        <div className="mt-auto space-y-1.5">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>{ready ? `${done}/${totalLessons} assistidas` : "carregando…"}</span>
            <span className="font-semibold text-foreground">{percent}%</span>
          </div>
          <ProgressBar percent={percent} size="sm" />
        </div>

        <span className="mt-1 text-sm font-medium text-accent">
          {continueLessonId ? "Continuar de onde parou →" : "Começar curso →"}
        </span>
      </div>
    </Link>
  );
}
