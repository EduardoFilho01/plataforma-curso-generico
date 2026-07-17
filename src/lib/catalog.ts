// Consulta ao manifesto do catálogo (data/catalog.json), com a organização
// manual (data/layout.json, ver ./layout) aplicada por cima.
// Só as FUNÇÕES deste módulo são server-only (leem arquivos via fs); os tipos
// exportados podem ser importados normalmente em client components.
// Nada aqui é cacheado a nível de módulo: cada chamada relê os arquivos do
// disco, para que uma reorganização feita pela UI apareça sem reiniciar o servidor.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { readLayoutSync } from "./layout";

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

function readCatalog(): Catalog {
  const catalogPath = path.join(process.cwd(), "data", "catalog.json");
  if (!existsSync(catalogPath)) return emptyCatalog();
  try {
    return JSON.parse(readFileSync(catalogPath, "utf8")) as Catalog;
  } catch {
    return emptyCatalog();
  }
}

/**
 * Aplica a organização manual (blocos/ordem) de data/layout.json sobre um
 * curso lido do catálogo. Aulas ainda não organizadas manualmente (ex.:
 * vídeos novos depois de um novo `npm run scan`) caem num bloco
 * "Não organizados" ao final, para não sumirem da navegação.
 */
function applyLayout(course: Course): Course {
  const layout = readLayoutSync();
  const courseLayout = layout.courses[course.id];
  if (!courseLayout || courseLayout.modules.length === 0) return course;

  const lessonById = new Map<string, Lesson>();
  for (const mod of course.modules) {
    for (const lesson of mod.lessons) lessonById.set(lesson.id, lesson);
  }

  const usedIds = new Set<string>();
  const modules: Module[] = courseLayout.modules.map((blockDef, i) => {
    const lessons = blockDef.lessonIds
      .map((id) => lessonById.get(id))
      .filter((l): l is Lesson => Boolean(l));
    lessons.forEach((l) => usedIds.add(l.id));
    return {
      id: blockDef.id,
      title: blockDef.title,
      badge: null,
      order: i + 1,
      dir: "",
      relPath: "",
      totalLessons: lessons.length,
      lessons: lessons.map((l, idx) => ({ ...l, order: idx + 1 })),
    };
  });

  const leftovers: Lesson[] = [];
  for (const mod of course.modules) {
    for (const lesson of mod.lessons) {
      if (!usedIds.has(lesson.id)) leftovers.push(lesson);
    }
  }
  if (leftovers.length > 0) {
    modules.push({
      id: `${course.id}__unsorted`,
      title: "Não organizados",
      badge: null,
      order: modules.length + 1,
      dir: "",
      relPath: "",
      totalLessons: leftovers.length,
      lessons: leftovers,
    });
  }

  return { ...course, modules, totalModules: modules.length };
}

export function getCourses(): Course[] {
  return readCatalog().courses.map(applyLayout);
}

export function getCourse(courseId: string): Course | undefined {
  const course = readCatalog().courses.find((c) => c.id === courseId);
  return course ? applyLayout(course) : undefined;
}

interface LessonLocation {
  lesson: Lesson;
  module: Module;
  course: Course;
}

export interface LessonWithNav extends LessonLocation {
  prev: Lesson | null;
  next: Lesson | null;
}

export function getLessonWithNav(lessonId: string): LessonWithNav | undefined {
  for (const course of getCourses()) {
    const flat = course.modules.flatMap((m) => m.lessons);
    const i = flat.findIndex((l) => l.id === lessonId);
    if (i === -1) continue;
    const mod = course.modules.find((m) => m.lessons.some((l) => l.id === lessonId));
    if (!mod) continue;
    return {
      lesson: flat[i],
      module: mod,
      course,
      prev: i > 0 ? flat[i - 1] : null,
      next: i < flat.length - 1 ? flat[i + 1] : null,
    };
  }
  return undefined;
}

export function getLessonLocation(lessonId: string): LessonLocation | undefined {
  const withNav = getLessonWithNav(lessonId);
  if (!withNav) return undefined;
  const { lesson, module, course } = withNav;
  return { lesson, module, course };
}

/** relPath (POSIX, do manifesto) de uma aula — usado pelo servidor para achar o arquivo. */
export function getLessonRelPath(lessonId: string): string | undefined {
  return getLessonLocation(lessonId)?.lesson.relPath;
}

/** relPath da capa (cover.*) de um curso, se existir. */
export function getCourseCoverRelPath(courseId: string): string | undefined {
  return getCourse(courseId)?.cover ?? undefined;
}
