// Consulta ao manifesto do catálogo (data/catalog.json).
// Só as FUNÇÕES deste módulo são server-only (leem o arquivo via fs); os
// tipos exportados podem ser importados normalmente em client components.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

export interface Lesson {
  id: string;
  title: string;
  badge: string | null;
  order: number;
  file: string;
  relPath: string;
}

export interface Module {
  id: string;
  title: string;
  badge: string | null;
  order: number;
  dir: string;
  relPath: string;
  totalLessons: number;
  lessons: Lesson[];
}

export interface Course {
  id: string;
  title: string;
  slug: string;
  dir: string;
  relPath: string;
  cover: string | null;
  totalModules: number;
  totalLessons: number;
  modules: Module[];
}

export interface Catalog {
  generatedAt: string;
  cursoRoot: string;
  totals: { courses: number; modules: number; lessons: number };
  courses: Course[];
}

function emptyCatalog(): Catalog {
  return {
    generatedAt: "",
    cursoRoot: "",
    totals: { courses: 0, modules: 0, lessons: 0 },
    courses: [],
  };
}

function loadCatalog(): Catalog {
  const catalogPath = path.join(process.cwd(), "data", "catalog.json");
  if (!existsSync(catalogPath)) return emptyCatalog();
  try {
    return JSON.parse(readFileSync(catalogPath, "utf8")) as Catalog;
  } catch {
    return emptyCatalog();
  }
}

export const catalog = loadCatalog();

export function getCourses(): Course[] {
  return catalog.courses;
}

export function getCourse(courseId: string): Course | undefined {
  return catalog.courses.find((c) => c.id === courseId);
}

// Índices para lookup O(1) por id de aula
interface LessonLocation {
  lesson: Lesson;
  module: Module;
  course: Course;
}

const lessonIndex = new Map<string, LessonLocation>();
// Lista ordenada de aulas por curso (para navegação anterior/próxima)
const courseFlatLessons = new Map<string, Lesson[]>();

for (const course of catalog.courses) {
  const flat: Lesson[] = [];
  for (const mod of course.modules) {
    for (const lesson of mod.lessons) {
      lessonIndex.set(lesson.id, { lesson, module: mod, course });
      flat.push(lesson);
    }
  }
  courseFlatLessons.set(course.id, flat);
}

export function getLessonLocation(lessonId: string): LessonLocation | undefined {
  return lessonIndex.get(lessonId);
}

export interface LessonWithNav extends LessonLocation {
  prev: Lesson | null;
  next: Lesson | null;
}

export function getLessonWithNav(lessonId: string): LessonWithNav | undefined {
  const loc = lessonIndex.get(lessonId);
  if (!loc) return undefined;
  const flat = courseFlatLessons.get(loc.course.id) ?? [];
  const i = flat.findIndex((l) => l.id === lessonId);
  return {
    ...loc,
    prev: i > 0 ? flat[i - 1] : null,
    next: i >= 0 && i < flat.length - 1 ? flat[i + 1] : null,
  };
}

/** relPath (POSIX, do manifesto) de uma aula — usado pelo servidor para achar o arquivo. */
export function getLessonRelPath(lessonId: string): string | undefined {
  return lessonIndex.get(lessonId)?.lesson.relPath;
}

/** relPath da capa (cover.*) de um curso, se existir. */
export function getCourseCoverRelPath(courseId: string): string | undefined {
  return getCourse(courseId)?.cover ?? undefined;
}
