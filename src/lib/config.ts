// Configuração da plataforma.
// CURSO_ROOT é a pasta onde ficam os vídeos, definida no .env.local.
// Dá uma olhada no .env.example pra ver o formato.
export const DEFAULT_CURSO_ROOT = "C:\\caminho\\para\\seus\\videos";

export function getCursoRoot(): string {
  return process.env.CURSO_ROOT?.trim() || DEFAULT_CURSO_ROOT;
}

export function getAppName(): string {
  return process.env.NEXT_PUBLIC_APP_NAME?.trim() || "Plataforma de Cursos";
}
