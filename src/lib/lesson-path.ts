// Server-only: acha o caminho absoluto do arquivo de vídeo de uma aula,
// garantindo que o resultado fica dentro de CURSO_ROOT (sem escapar da pasta).
import path from "node:path";
import { existsSync } from "node:fs";
import { getLessonRelPath, getCourseCoverRelPath } from "./catalog";
import { getCursoRoot as resolveCursoRoot } from "./config";

/** Caminho do arquivo de legenda (.vtt) de uma aula, se tiver um. */
export function subtitlePath(lessonId: string): string | null {
  const p = path.join(process.cwd(), "data", "transcripts", `${lessonId}.vtt`);
  return existsSync(p) ? p : null;
}

export function hasSubtitle(lessonId: string): boolean {
  return subtitlePath(lessonId) !== null;
}

export function getCursoRoot(): string {
  return path.resolve(resolveCursoRoot());
}

/** Transforma um relPath (do catálogo) em caminho absoluto, já validado dentro de CURSO_ROOT. */
function safeResolve(relPath: string | undefined): string | null {
  if (!relPath) return null;
  const root = getCursoRoot();
  // relPath vem em formato POSIX; path.resolve já normaliza as barras no Windows.
  const abs = path.resolve(root, relPath);
  // Confere que o resultado não escapou da pasta raiz.
  const rel = path.relative(root, abs);
  if (rel.startsWith("..") || path.isAbsolute(rel)) return null;
  return abs;
}

/**
 * Caminho absoluto do arquivo da aula, ou null se o id não existir
 * ou o caminho escapar de CURSO_ROOT.
 */
export function resolveLessonPath(lessonId: string): string | null {
  return safeResolve(getLessonRelPath(lessonId));
}

/** Caminho absoluto da capa (cover.*) do curso, ou null se não tiver. */
export function resolveCoverPath(courseId: string): string | null {
  return safeResolve(getCourseCoverRelPath(courseId));
}
