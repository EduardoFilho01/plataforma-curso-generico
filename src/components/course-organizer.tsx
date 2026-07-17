"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { GripVertical, Plus, Trash2, Save, X, ArrowUp, ArrowDown } from "lucide-react";
import type { Course, Lesson } from "@/lib/catalog";

interface EditableModule {
  id: string;
  title: string;
  lessons: Lesson[];
}

function newModuleId(): string {
  return `bloco-${Math.random().toString(36).slice(2, 9)}`;
}

export function CourseOrganizer({
  course,
  onClose,
}: {
  course: Course;
  onClose: () => void;
}) {
  const router = useRouter();
  const [modules, setModules] = useState<EditableModule[]>(() =>
    course.modules.map((m) => ({ id: m.id, title: m.title, lessons: m.lessons })),
  );
  const [dragLesson, setDragLesson] = useState<{
    lessonId: string;
    fromModuleId: string;
  } | null>(null);
  const [saving, setSaving] = useState(false);

  function addModule() {
    setModules((prev) => [...prev, { id: newModuleId(), title: "Novo bloco", lessons: [] }]);
  }

  function removeModule(moduleId: string) {
    setModules((prev) => {
      const target = prev.find((m) => m.id === moduleId);
      if (!target || target.lessons.length > 0) return prev;
      return prev.filter((m) => m.id !== moduleId);
    });
  }

  function renameModule(moduleId: string, title: string) {
    setModules((prev) => prev.map((m) => (m.id === moduleId ? { ...m, title } : m)));
  }

  function moveModule(moduleId: string, dir: -1 | 1) {
    setModules((prev) => {
      const i = prev.findIndex((m) => m.id === moduleId);
      const j = i + dir;
      if (i === -1 || j < 0 || j >= prev.length) return prev;
      const next = [...prev];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  }

  function dropLessonOn(targetModuleId: string, targetIndex: number) {
    if (!dragLesson) return;
    setModules((prev) => {
      const next = prev.map((m) => ({ ...m, lessons: [...m.lessons] }));
      const fromMod = next.find((m) => m.id === dragLesson.fromModuleId);
      const lessonIdx = fromMod?.lessons.findIndex((l) => l.id === dragLesson.lessonId) ?? -1;
      if (!fromMod || lessonIdx === -1) return prev;
      const [lesson] = fromMod.lessons.splice(lessonIdx, 1);
      const toMod = next.find((m) => m.id === targetModuleId);
      if (!toMod) return prev;
      const insertAt = fromMod === toMod && lessonIdx < targetIndex ? targetIndex - 1 : targetIndex;
      toMod.lessons.splice(Math.max(0, insertAt), 0, lesson);
      return next;
    });
    setDragLesson(null);
  }

  async function save() {
    setSaving(true);
    try {
      const layout = {
        modules: modules
          .filter((m) => m.lessons.length > 0)
          .map((m) => ({ id: m.id, title: m.title, lessonIds: m.lessons.map((l) => l.id) })),
      };
      const res = await fetch("/api/layout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId: course.id, layout }),
      });
      if (!res.ok) throw new Error("falha ao salvar");
      router.refresh();
      onClose();
    } catch {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4 rounded-2xl border border-dashed border-accent/50 bg-surface/50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">Organizar módulos</h3>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={addModule}
            className="flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-sm transition-colors hover:bg-surface-2"
          >
            <Plus className="h-4 w-4" /> Novo bloco
          </button>
          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="flex items-center gap-1 rounded-lg bg-accent px-3 py-1.5 text-sm font-medium text-accent-fg transition-colors hover:bg-accent-hover disabled:opacity-60"
          >
            <Save className="h-4 w-4" /> {saving ? "Salvando…" : "Salvar"}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-lg text-muted transition-colors hover:bg-surface-2"
            aria-label="Cancelar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <p className="text-xs text-muted">
        Arraste uma aula para outro bloco para reorganizar. Vídeos novos (de um
        próximo <code className="font-mono">npm run scan</code>) aparecem em
        &quot;Não organizados&quot; até você posicioná-los.
      </p>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {modules.map((mod, mi) => (
          <div
            key={mod.id}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              dropLessonOn(mod.id, mod.lessons.length);
            }}
            className="rounded-xl border border-border bg-surface p-3"
          >
            <div className="mb-2 flex items-center gap-1.5">
              <input
                value={mod.title}
                onChange={(e) => renameModule(mod.id, e.target.value)}
                className="min-w-0 flex-1 rounded-md border border-border bg-transparent px-2 py-1 text-sm font-medium outline-none focus:border-accent"
              />
              <button
                type="button"
                onClick={() => moveModule(mod.id, -1)}
                disabled={mi === 0}
                aria-label="Mover bloco para cima"
                className="grid h-7 w-7 shrink-0 place-items-center rounded-md text-muted transition-colors hover:bg-surface-2 disabled:opacity-30"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => moveModule(mod.id, 1)}
                disabled={mi === modules.length - 1}
                aria-label="Mover bloco para baixo"
                className="grid h-7 w-7 shrink-0 place-items-center rounded-md text-muted transition-colors hover:bg-surface-2 disabled:opacity-30"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => removeModule(mod.id)}
                disabled={mod.lessons.length > 0}
                title={mod.lessons.length > 0 ? "Mova as aulas para fora antes de remover" : "Remover bloco"}
                aria-label="Remover bloco"
                className="grid h-7 w-7 shrink-0 place-items-center rounded-md text-muted transition-colors hover:bg-surface-2 disabled:opacity-30"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>

            <ul className="min-h-[2.5rem] space-y-1">
              {mod.lessons.map((lesson, li) => (
                <li
                  key={lesson.id}
                  draggable
                  onDragStart={() => setDragLesson({ lessonId: lesson.id, fromModuleId: mod.id })}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    dropLessonOn(mod.id, li);
                  }}
                  className="flex cursor-grab items-center gap-2 rounded-lg border border-border bg-surface-2 px-2.5 py-1.5 text-sm active:cursor-grabbing"
                >
                  <GripVertical className="h-3.5 w-3.5 shrink-0 text-muted" />
                  <span className="truncate">{lesson.title}</span>
                </li>
              ))}
              {mod.lessons.length === 0 && (
                <li className="rounded-lg border border-dashed border-border px-2.5 py-2 text-center text-xs text-muted">
                  Arraste aulas aqui
                </li>
              )}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
