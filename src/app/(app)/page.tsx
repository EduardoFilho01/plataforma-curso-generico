import { getCourses } from "@/lib/catalog";
import { CourseCard } from "@/components/course-card";
import { GlobalProgress } from "@/components/global-progress";
import { ContinueWatching, type LessonInfo } from "@/components/continue-watching";
import { OnboardingGuide } from "@/components/onboarding-guide";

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

  if (courses.length === 0) {
    return (
      <div className="space-y-8">
        <OnboardingGuide />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <GlobalProgress allLessonIds={allLessonIds} />
      <ContinueWatching lookup={lessonLookup} />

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
    </div>
  );
}
