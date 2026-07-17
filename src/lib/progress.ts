// Calcula progresso a partir das aulas assistidas + catálogo. Sem efeitos colaterais.
import type { Course, Module } from "./catalog";

export interface Progress {
  done: number;
  total: number;
  percent: number; // de 0 a 100, já arredondado
}

function pct(done: number, total: number): number {
  return total === 0 ? 0 : Math.round((done / total) * 100);
}

type WatchedSet = Record<string, boolean> | Set<string>;

function isWatched(watched: WatchedSet, id: string): boolean {
  return watched instanceof Set ? watched.has(id) : Boolean(watched[id]);
}

export function moduleProgress(mod: Module, watched: WatchedSet): Progress {
  const done = mod.lessons.reduce((n, l) => n + (isWatched(watched, l.id) ? 1 : 0), 0);
  return { done, total: mod.lessons.length, percent: pct(done, mod.lessons.length) };
}

export function courseProgress(course: Course, watched: WatchedSet): Progress {
  let done = 0;
  let total = 0;
  for (const mod of course.modules) {
    for (const l of mod.lessons) {
      total += 1;
      if (isWatched(watched, l.id)) done += 1;
    }
  }
  return { done, total, percent: pct(done, total) };
}
