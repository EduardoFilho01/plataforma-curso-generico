import { notFound } from "next/navigation";
import { getLessonWithNav } from "@/lib/catalog";
import { hasSubtitle } from "@/lib/lesson-path";
import { LessonView } from "@/components/lesson-view";

export default async function LessonPage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const { lessonId } = await params;
  const loc = getLessonWithNav(lessonId);
  if (!loc) notFound();

  return (
    <LessonView
      lesson={loc.lesson}
      course={{ id: loc.course.id, title: loc.course.title }}
      moduleTitle={loc.module.title}
      prev={loc.prev}
      next={loc.next}
      hasSubtitle={hasSubtitle(lessonId)}
    />
  );
}
