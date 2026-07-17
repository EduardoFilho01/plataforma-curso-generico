// Configuração da plataforma.
// CURSO_ROOT: pasta onde ficam os vídeos dos cursos, definida em .env.local.
// Veja .env.example para o formato esperado.
export const DEFAULT_CURSO_ROOT = "C:\\caminho\\para\\seus\\videos";

export function getCursoRoot(): string {
  return process.env.CURSO_ROOT?.trim() || DEFAULT_CURSO_ROOT;
}

export function getAppName(): string {
  return process.env.NEXT_PUBLIC_APP_NAME?.trim() || "Plataforma de Cursos";
}
