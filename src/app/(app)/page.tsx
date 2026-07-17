import { getCourses } from "@/lib/catalog";
import { CourseCard } from "@/components/course-card";
import { GlobalProgress } from "@/components/global-progress";
import { ContinueWatching, type LessonInfo } from "@/components/continue-watching";

export default function DashboardPage() {
  const courses = getCourses();
  const allLessonIds = courses.flatMap((c) =>
    c.modules.flatMap((m) => m.lessons.map((l) => l.id)),
  );

  const lessonLookup: Record<string, LessonInfo> = {};
  for (const course of courses) {
    for (const mod of course.modules) {
      for (const lesson of mod.lessons) {
        lessonLookup[lesson.id] = {
          title: lesson.title,
          courseId: course.id,
          courseTitle: course.title,
        };
      }
    }
  }

  return (
    <div className="space-y-8">
      <GlobalProgress allLessonIds={allLessonIds} />
      <ContinueWatching lookup={lessonLookup} />

      {courses.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface/50 p-6 text-sm text-muted">
          Nenhum curso encontrado. Configure <code>CURSO_ROOT</code> em{" "}
          <code>.env.local</code> e rode <code>npm run scan</code>.
        </div>
      ) : (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Seus cursos</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course, i) => {
              const lessonIds = course.modules.flatMap((m) => m.lessons.map((l) => l.id));
              return (
                <CourseCard
                  key={course.id}
                  id={course.id}
                  title={course.title}
                  totalModules={course.totalModules}
                  totalLessons={course.totalLessons}
                  lessonIds={lessonIds}
                  index={i}
                  hasCover={Boolean(course.cover)}
                />
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
