"use client";

import { useCallback, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronRight,
  ChevronLeft,
  Check,
  CircleDashed,
  Info,
  Captions,
} from "lucide-react";
import { VideoPlayer } from "@/components/video-player";
import { NotesPanel } from "@/components/notes-panel";
import { useUserState } from "@/components/state-provider";

interface NavLesson {
  id: string;
  title: string;
}

interface LessonViewProps {
  lesson: { id: string; title: string; badge: string | null };
  course: { id: string; title: string };
  moduleTitle: string;
  prev: NavLesson | null;
  next: NavLesson | null;
  hasSubtitle: boolean;
}

export function LessonView({
  lesson,
  course,
  moduleTitle,
  prev,
  next,
  hasSubtitle,
}: LessonViewProps) {
  const { isWatched, setWatched, toggleWatched, markLastWatched } = useUserState();
  const router = useRouter();
  const watched = isWatched(lesson.id);

  useEffect(() => {
    markLastWatched(course.id, lesson.id);
  }, [course.id, lesson.id, markLastWatched]);

  // quando o vídeo termina: marca como assistida e já pula pra próxima (autoplay)
  const handleEnded = useCallback(() => {
    setWatched(lesson.id, true, course.id);
    if (next) router.push(`/aula/${next.id}`);
  }, [setWatched, lesson.id, course.id, next, router]);

  // atalhos: ← e → trocam de aula, M marca/desmarca como assistida
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const el = e.target as HTMLElement | null;
      const tag = el?.tagName;
      if (tag === "TEXTAREA" || tag === "INPUT" || tag === "VIDEO" || el?.isContentEditable) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "ArrowRight" && next) router.push(`/aula/${next.id}`);
      else if (e.key === "ArrowLeft" && prev) router.push(`/aula/${prev.id}`);
      else if (e.key === "m" || e.key === "M") toggleWatched(lesson.id, course.id);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev, lesson.id, course.id, router, toggleWatched]);

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav className="flex flex-wrap items-center gap-1.5 text-sm text-muted">
        <Link href="/" className="hover:text-foreground">
          Início
        </Link>
        <ChevronRight className="h-4 w-4" />
        <Link href={`/curso/${course.id}`} className="truncate hover:text-foreground">
          {course.title}
        </Link>
        <ChevronRight className="h-4 w-4" />
        <span className="truncate text-foreground">{moduleTitle}</span>
      </nav>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Coluna principal */}
        <div className="space-y-5 lg:col-span-2">
          <VideoPlayer lessonId={lesson.id} onEnded={handleEnded} hasSubtitle={hasSubtitle} />

          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold sm:text-2xl">{lesson.title}</h1>
              {lesson.badge && (
                <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent">
                  {lesson.badge}
                </span>
              )}
            </div>

            {/* Ações */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => toggleWatched(lesson.id, course.id)}
                className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                  watched
                    ? "bg-success text-white hover:opacity-90"
                    : "bg-accent text-accent-fg hover:bg-accent-hover"
                }`}
              >
                {watched ? (
                  <>
                    <Check className="h-4 w-4" /> Aula assistida
                  </>
                ) : (
                  <>
                    <CircleDashed className="h-4 w-4" /> Marcar como assistida
                  </>
                )}
              </button>

              <div className="ml-auto flex items-center gap-2">
                {prev ? (
                  <Link
                    href={`/aula/${prev.id}`}
                    title={prev.title}
                    className="flex items-center gap-1 rounded-lg border border-border bg-surface px-3 py-2 text-sm text-muted transition-colors hover:text-foreground hover:bg-surface-2"
                  >
                    <ChevronLeft className="h-4 w-4" /> Anterior
                  </Link>
                ) : (
                  <span className="flex cursor-not-allowed items-center gap-1 rounded-lg border border-border px-3 py-2 text-sm text-muted/40">
                    <ChevronLeft className="h-4 w-4" /> Anterior
                  </span>
                )}
                {next ? (
                  <Link
                    href={`/aula/${next.id}`}
                    title={next.title}
                    className="flex items-center gap-1 rounded-lg border border-border bg-surface px-3 py-2 text-sm text-muted transition-colors hover:text-foreground hover:bg-surface-2"
                  >
                    Próxima <ChevronRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <span className="flex cursor-not-allowed items-center gap-1 rounded-lg border border-border px-3 py-2 text-sm text-muted/40">
                    Próxima <ChevronRight className="h-4 w-4" />
                  </span>
                )}
              </div>
            </div>
          </div>

          <NotesPanel lessonId={lesson.id} />
        </div>

        {/* Coluna lateral */}
        <aside className="space-y-4">
          <div className="rounded-2xl border border-border bg-surface p-4">
            <h3 className="flex items-center gap-2 text-sm font-medium">
              <Info className="h-4 w-4 text-accent" /> Sobre esta aula
            </h3>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Curso</dt>
                <dd className="text-right">{course.title}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Módulo</dt>
                <dd className="text-right">{moduleTitle}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Status</dt>
                <dd className={`text-right font-medium ${watched ? "text-success" : "text-muted"}`}>
                  {watched ? "Assistida" : "Não assistida"}
                </dd>
              </div>
            </dl>
            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-border pt-3 text-xs text-muted">
              <span>Atalhos:</span>
              <span className="flex items-center gap-1">
                <kbd className="rounded border border-border bg-surface-2 px-1.5 py-0.5 font-mono">←</kbd>
                <kbd className="rounded border border-border bg-surface-2 px-1.5 py-0.5 font-mono">→</kbd>
                trocar aula
              </span>
              <span className="flex items-center gap-1">
                <kbd className="rounded border border-border bg-surface-2 px-1.5 py-0.5 font-mono">M</kbd>
                marcar
              </span>
            </div>
          </div>

          {hasSubtitle && (
            <div className="flex items-center gap-2 rounded-2xl border border-border bg-surface px-4 py-3 text-sm text-success">
              <Captions className="h-4 w-4" /> Legendas disponíveis no player
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
