// Serve o arquivo .vtt de legenda de uma aula, se tiver uma.
import { readFile } from "node:fs/promises";
import { subtitlePath } from "@/lib/lesson-path";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ lessonId: string }> },
) {
  const { lessonId } = await params;
  const filePath = subtitlePath(lessonId);
  if (!filePath) return new Response("Não encontrado", { status: 404 });

  const content = await readFile(filePath, "utf8");
  return new Response(content, {
    headers: { "Content-Type": "text/vtt; charset=utf-8" },
  });
}
