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

// Acha os vídeos de um módulo em qualquer profundidade — alguns cursos baixados
// embrulham cada aula numa pasta própria (às vezes até duas pastas: um "grupo"
// contendo várias pastas de 1 vídeo cada). Quando uma pasta tem exatamente 1
// vídeo e nenhuma subpasta, o nome dela normalmente é o título real da aula (o
// arquivo de vídeo em si costuma ter um nome genérico tipo "1.Aula.mp4").
function collectLessons(dirAbs, dirRel) {
  const files = filesIn(dirAbs)
    .filter((f) => VIDEO_EXT.has(path.extname(f).toLowerCase()))
    .sort(byOrder);
  const subdirs = dirsIn(dirAbs).sort(byOrder);
  const out = [];

  for (const file of files) {
    out.push({
      title: cleanTitle(file, { stripExt: true }),
      badge: extractBadge(file),
      file,
      relPath: `${dirRel}/${file}`,
    });
  }

  for (const sub of subdirs) {
    const subAbs = path.join(dirAbs, sub);
    const subRel = `${dirRel}/${sub}`;
    const subFiles = filesIn(subAbs).filter((f) => VIDEO_EXT.has(path.extname(f).toLowerCase()));
    const subDirs = dirsIn(subAbs);

    if (subFiles.length === 1 && subDirs.length === 0) {
      out.push({
        title: cleanTitle(sub),
        badge: extractBadge(sub),
        file: subFiles[0],
        relPath: `${subRel}/${subFiles[0]}`,
      });
    } else {
      out.push(...collectLessons(subAbs, subRel));
    }
  }

  return out;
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

    const rawLessons = collectLessons(moduleAbs, moduleRel);
    const lessons = rawLessons.map((l, i) => ({
      id: id(l.relPath),
      title: l.title,
      badge: l.badge,
      order: i + 1, // índice sequencial achatado — evita colidir números entre subpastas
      file: l.file,
      relPath: l.relPath,
    }));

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
