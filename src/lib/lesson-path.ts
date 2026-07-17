// Server-only: resolve o caminho absoluto do arquivo de vídeo de uma aula,
// validando que o resultado permanece DENTRO de CURSO_ROOT (anti path-traversal).
import path from "node:path";
import { existsSync } from "node:fs";
import { getLessonRelPath, getCourseCoverRelPath } from "./catalog";
import { getCursoRoot as resolveCursoRoot } from "./config";

/** Caminho do arquivo de legenda (.vtt) gerado para uma aula, se existir. */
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

/** Resolve um relPath (do manifesto) para caminho absoluto validado sob CURSO_ROOT. */
function safeResolve(relPath: string | undefined): string | null {
  if (!relPath) return null;
  const root = getCursoRoot();
  // relPath vem do manifesto (POSIX). path.resolve normaliza separadores no Windows.
  const abs = path.resolve(root, relPath);
  // Garante que o caminho resolvido continua sob a raiz (anti path-traversal).
  const rel = path.relative(root, abs);
  if (rel.startsWith("..") || path.isAbsolute(rel)) return null;
  return abs;
}

/**
 * Caminho absoluto do arquivo da aula, ou null se o id for desconhecido
 * ou o caminho escapar de CURSO_ROOT.
 */
export function resolveLessonPath(lessonId: string): string | null {
  return safeResolve(getLessonRelPath(lessonId));
}

/** Caminho absoluto da capa (cover.*) do curso, ou null. */
export function resolveCoverPath(courseId: string): string | null {
  return safeResolve(getCourseCoverRelPath(courseId));
}
