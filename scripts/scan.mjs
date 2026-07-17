// Varre a pasta CURSO_ROOT e gera data/catalog.json.
// Uso: npm run scan — roda na primeira vez e de novo sempre que mudar algo na pasta.
import { readdirSync, statSync, writeFileSync, mkdirSync, readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const envPath = path.join(root, ".env.local");
const outPath = path.join(root, "data", "catalog.json");

// caminho padrão da pasta de cursos (o mesmo de src/lib/config.ts)
const DEFAULT_CURSO_ROOT = "C:\\caminho\\para\\seus\\videos";

// --- descobre o CURSO_ROOT (env > .env.local > padrão) ---
function readCursoRoot() {
  if (process.env.CURSO_ROOT) return process.env.CURSO_ROOT.trim();
  if (existsSync(envPath)) {
    for (const line of readFileSync(envPath, "utf8").split(/\r?\n/)) {
      const m = line.match(/^CURSO_ROOT=(.*)$/);
      if (m) return m[1].replace(/^['"]|['"]$/g, "").trim();
    }
  }
  return DEFAULT_CURSO_ROOT;
}

const CURSO_ROOT = readCursoRoot();
if (!existsSync(CURSO_ROOT)) {
  console.error(`A pasta CURSO_ROOT não existe: ${CURSO_ROOT}`);
  process.exit(1);
}

// --- funções auxiliares ---
const VIDEO_EXT = new Set([".mp4", ".mkv", ".webm", ".mov", ".m4v"]);

const dirsIn = (p) =>
  readdirSync(p, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name);

const filesIn = (p) =>
  readdirSync(p, { withFileTypes: true })
    .filter((d) => d.isFile())
    .map((d) => d.name);

const id = (relPath) => createHash("sha1").update(relPath).digest("hex").slice(0, 10);

// ordena pelo prefixo numérico "NN." e, se não tiver, cai pra comparação natural
function orderOf(name) {
  const m = name.match(/^(\d+)/);
  return m ? parseInt(m[1], 10) : Number.MAX_SAFE_INTEGER;
}
const byOrder = (a, b) =>
  orderOf(a) - orderOf(b) || a.localeCompare(b, "pt-BR", { numeric: true });

function extractBadge(name) {
  const m = name.match(/\[([^\]]+)\]/);
  return m ? m[1].trim() : null;
}

function cleanTitle(name, { stripExt = false } = {}) {
  let t = name;
  if (stripExt) t = t.replace(/\.[^.]+$/, "");
  t = t.replace(/^\s*\d+[.\-)\s]+/, ""); // tira "01. ", "02 - ", etc.
  t = t.replace(/\s*\[[^\]]+\]\s*/g, " "); // tira tags tipo [MÓDULO NOVO]
  return t.trim();
}

function slugify(s) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

// --- varredura ---
const courseNames = dirsIn(CURSO_ROOT).sort((a, b) =>
  a.localeCompare(b, "pt-BR", { numeric: true }),
);

const courses = [];
let totalModules = 0;
let totalLessons = 0;

for (const courseName of courseNames) {
  const courseRel = courseName; // caminho relativo à raiz CURSO_ROOT (formato POSIX)
  const courseAbs = path.join(CURSO_ROOT, courseName);

  // capa é opcional: um arquivo chamado "cover" (jpg/png/webp) na raiz do curso
  const coverFile = filesIn(courseAbs).find((f) =>
    /^cover\.(jpe?g|png|webp)$/i.test(f),
  );
  const cover = coverFile ? `${courseRel}/${coverFile}` : null;

  const modules = [];
  let courseLessonCount = 0;

  const moduleNames = dirsIn(courseAbs).sort(byOrder);
  for (const moduleName of moduleNames) {
    const moduleRel = `${courseRel}/${moduleName}`;
    const moduleAbs = path.join(courseAbs, moduleName);

    const lessonFiles = filesIn(moduleAbs)
      .filter((f) => VIDEO_EXT.has(path.extname(f).toLowerCase()))
      .sort(byOrder);

    const lessons = lessonFiles.map((file, i) => {
      const relPath = `${moduleRel}/${file}`;
      return {
        id: id(relPath),
        title: cleanTitle(file, { stripExt: true }),
        badge: extractBadge(file),
        order: orderOf(file) === Number.MAX_SAFE_INTEGER ? i + 1 : orderOf(file),
        file,
        relPath,
      };
    });

    courseLessonCount += lessons.length;
    modules.push({
      id: id(moduleRel),
      title: cleanTitle(moduleName),
      badge: extractBadge(moduleName),
      order: orderOf(moduleName),
      dir: moduleName,
      relPath: moduleRel,
      totalLessons: lessons.length,
      lessons,
    });
  }

  totalModules += modules.length;
  totalLessons += courseLessonCount;

  const title = cleanTitle(courseName);
  courses.push({
    id: id(courseRel),
    title,
    slug: slugify(title),
    dir: courseName,
    relPath: courseRel,
    cover,
    totalModules: modules.length,
    totalLessons: courseLessonCount,
    modules,
  });
}

const catalog = {
  generatedAt: new Date().toISOString(),
  cursoRoot: CURSO_ROOT,
  totals: { courses: courses.length, modules: totalModules, lessons: totalLessons },
  courses,
};

mkdirSync(path.dirname(outPath), { recursive: true });
writeFileSync(outPath, JSON.stringify(catalog, null, 2), "utf8");

console.log("Catálogo gerado em data/catalog.json");
console.log(
  `   ${catalog.totals.courses} cursos · ${catalog.totals.modules} módulos · ${catalog.totals.lessons} aulas`,
);
for (const c of courses) {
  console.log(`   - ${c.title}: ${c.totalModules} módulos, ${c.totalLessons} aulas`);
}
