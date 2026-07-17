import { NextResponse } from "next/server";
import { readState, writeState, stateSchema } from "@/lib/state";

export async function GET() {
  const state = await readState();
  return NextResponse.json(state);
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = stateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "estado inválido" }, { status: 400 });
  }
  await writeState(parsed.data);
  return NextResponse.json({ ok: true });
}
