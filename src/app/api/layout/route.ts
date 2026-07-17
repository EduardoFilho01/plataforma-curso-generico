import { NextResponse } from "next/server";
import { z } from "zod";
import { courseLayoutSchema, writeCourseLayout } from "@/lib/layout";

const bodySchema = z.object({
  courseId: z.string().min(1),
  layout: courseLayoutSchema,
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "layout inválido" }, { status: 400 });
  }
  writeCourseLayout(parsed.data.courseId, parsed.data.layout);
  return NextResponse.json({ ok: true });
}
