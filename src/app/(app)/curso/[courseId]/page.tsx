import { notFound } from "next/navigation";
import { getCourse, getCourses } from "@/lib/catalog";
import { CourseProgress } from "@/components/course-progress";
import { CourseModulesPanel } from "@/components/course-modules-panel";
import { getCourseTheme, DOT_PATTERN } from "@/components/course-theme";

export default async function CoursePage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = await params;
  const course = getCourse(courseId);
  if (!course) notFound();

  const lessonIds = course.modules.flatMap((m) => m.lessons.map((l) => l.id));
  const index = Math.max(
    getCourses().findIndex((c) => c.id === course.id),
    0,
  );
  const { Icon, gradient } = getCourseTheme(course.title, index);

  return (
    <div className="space-y-6">
      <div
        className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${gradient} p-6 sm:p-8`}
      >
        {course.cover ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/api/cover/${course.id}`}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
          </>
        ) : (
          <>
            <div className="absolute inset-0 opacity-20" style={DOT_PATTERN} />
            <Icon
              className="absolute -right-4 -top-4 h-40 w-40 text-white/20"
              strokeWidth={1.5}
            />
          </>
        )}
        <h1 className="relative text-2xl font-bold text-white sm:text-3xl">
          {course.title}
        </h1>
        <p className="relative mt-1 text-sm text-white/80">
          {course.totalModules} módulos · {course.totalLessons} aulas
        </p>
      </div>

      <CourseProgress lessonIds={lessonIds} />
      <CourseModulesPanel course={course} />
    </div>
  );
}
