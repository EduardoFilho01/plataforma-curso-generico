import { readState } from "@/lib/state";

export async function GET() {
  const state = await readState();
  return new Response(JSON.stringify(state, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": 'attachment; filename="progresso-backup.json"',
    },
  });
}
