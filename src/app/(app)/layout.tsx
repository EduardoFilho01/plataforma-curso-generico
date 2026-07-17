import { StateProvider } from "@/components/state-provider";
import { AppShell } from "@/components/app-shell";
import { getCourses } from "@/lib/catalog";
import type { SearchItem } from "@/components/search-box";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const searchItems: SearchItem[] = getCourses().flatMap((course) =>
    course.modules.flatMap((mod) =>
      mod.lessons.map((lesson) => ({
        id: lesson.id,
        title: lesson.title,
        courseTitle: course.title,
      })),
    ),
  );

  return (
    <StateProvider>
      <AppShell searchItems={searchItems}>{children}</AppShell>
    </StateProvider>
  );
}
