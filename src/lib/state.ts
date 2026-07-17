// Server-only: lê e grava o estado do usuário em data/state.json.
// A escrita é atômica (grava num .tmp e depois renomeia) pra não corromper o arquivo.
import { readFile, writeFile, rename, mkdir, copyFile } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";

const DATA_DIR = path.join(process.cwd(), "data");
const STATE_PATH = path.join(DATA_DIR, "state.json");
const TMP_PATH = path.join(DATA_DIR, "state.json.tmp");
const BACKUP_PATH = path.join(DATA_DIR, "state.backup.json");

export const stateSchema = z.object({
  version: z.literal(1),
  watched: z.record(z.string(), z.boolean()),
  notes: z.record(z.string(), z.string()),
  lastWatched: z.record(z.string(), z.string()),
  // posição em segundos, pra retomar cada vídeo de onde parou
  positions: z.record(z.string(), z.number()).default({}),
  updatedAt: z.string(),
});

export type UserState = z.infer<typeof stateSchema>;

export function emptyState(): UserState {
  return {
    version: 1,
    watched: {},
    notes: {},
    lastWatched: {},
    positions: {},
    updatedAt: new Date().toISOString(),
  };
}

export async function readState(): Promise<UserState> {
  try {
    const raw = await readFile(STATE_PATH, "utf8");
    const parsed = stateSchema.safeParse(JSON.parse(raw));
    if (parsed.success) return parsed.data;
    // arquivo corrompido ou de outro formato: guarda ele de lado e começa do zero
    await copyFile(STATE_PATH, BACKUP_PATH).catch(() => {});
    return emptyState();
  } catch {
    return emptyState();
  }
}

export async function writeState(
  state: Omit<UserState, "updatedAt"> & { updatedAt?: string },
): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  const payload = JSON.stringify({ ...state, updatedAt: new Date().toISOString() }, null, 2);
  await writeFile(TMP_PATH, payload, "utf8");
  await rename(TMP_PATH, STATE_PATH); // rename no mesmo volume é atômico
}

export async function backupCurrentState(): Promise<void> {
  await copyFile(STATE_PATH, BACKUP_PATH).catch(() => {});
}
