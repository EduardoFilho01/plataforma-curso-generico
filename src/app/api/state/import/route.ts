import { NextResponse } from "next/server";
import { backupCurrentState, stateSchema, writeState } from "@/lib/state";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = stateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "arquivo de backup inválido" }, { status: 400 });
  }
  await backupCurrentState();
  await writeState(parsed.data);
  return NextResponse.json({ ok: true });
}
