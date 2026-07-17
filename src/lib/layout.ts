// Organização manual de módulos/blocos por curso, guardada em data/layout.json.
// Fica por cima do catálogo gerado pelo `npm run scan`, sem mexer nas pastas reais.
import { existsSync, readFileSync, writeFileSync, renameSync, mkdirSync } from "node:fs";
import path from "node:path";
import { z } from "zod";

const DATA_DIR = path.join(process.cwd(), "data");
const LAYOUT_PATH = path.join(DATA_DIR, "layout.json");
const TMP_PATH = path.join(DATA_DIR, "layout.json.tmp");

export const layoutModuleSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  lessonIds: z.array(z.string()),
});

export const courseLayoutSchema = z.object({
  modules: z.array(layoutModuleSchema),
});

export const layoutSchema = z.object({
  version: z.literal(1),
  courses: z.record(z.string(), courseLayoutSchema),
});

export type CourseLayout = z.infer<typeof courseLayoutSchema>;
export type Layout = z.infer<typeof layoutSchema>;

function emptyLayout(): Layout {
  return { version: 1, courses: {} };
}

export function readLayoutSync(): Layout {
  if (!existsSync(LAYOUT_PATH)) return emptyLayout();
  try {
    const parsed = layoutSchema.safeParse(JSON.parse(readFileSync(LAYOUT_PATH, "utf8")));
    return parsed.success ? parsed.data : emptyLayout();
  } catch {
    return emptyLayout();
  }
}

/** Grava a organização de UM curso sem tocar na dos outros. Escrita atômica (não corrompe). */
export function writeCourseLayout(courseId: string, courseLayout: CourseLayout): void {
  const current = readLayoutSync();
  const next: Layout = {
    ...current,
    courses: { ...current.courses, [courseId]: courseLayout },
  };
  mkdirSync(DATA_DIR, { recursive: true });
  writeFileSync(TMP_PATH, JSON.stringify(next, null, 2), "utf8");
  renameSync(TMP_PATH, LAYOUT_PATH);
}
