"use client";

import { ProgressBar } from "@/components/ui/progress-bar";
import { useUserState } from "@/components/state-provider";

export function CourseProgress({
  lessonIds,
}: {
  lessonIds: string[];
}) {
  const { watched, ready } = useUserState();
  const total = lessonIds.length;
  const done = lessonIds.reduce((n, id) => n + (watched[id] ? 1 : 0), 0);
  const percent = total ? Math.round((done / total) * 100) : 0;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted">
          {ready ? `${done} de ${total} aulas assistidas` : "carregando…"}
        </span>
        <span className="text-lg font-bold">{percent}%</span>
      </div>
      <ProgressBar percent={percent} />
    </div>
  );
}
