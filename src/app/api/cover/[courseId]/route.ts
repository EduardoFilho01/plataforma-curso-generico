// Serve a imagem de capa (cover.*) de um curso, se tiver uma.
import { readFile } from "node:fs/promises";
import { resolveCoverPath } from "@/lib/lesson-path";

function contentType(filePath: string): string {
  const ext = filePath.split(".").pop()?.toLowerCase();
  switch (ext) {
    case "png":
      return "image/png";
    case "webp":
      return "image/webp";
    default:
      return "image/jpeg";
  }
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ courseId: string }> },
) {
  const { courseId } = await params;
  const filePath = resolveCoverPath(courseId);
  if (!filePath) return new Response("Não encontrado", { status: 404 });

  try {
    const data = await readFile(filePath);
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": contentType(filePath),
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch {
    return new Response("Não encontrado", { status: 404 });
  }
}
