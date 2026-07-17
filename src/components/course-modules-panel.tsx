"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";
import type { Course } from "@/lib/catalog";
import { ModuleAccordion } from "@/components/module-accordion";
import { CourseOrganizer } from "@/components/course-organizer";

export function CourseModulesPanel({ course }: { course: Course }) {
  const [editing, setEditing] = useState(false);

  if (editing) {
    return <CourseOrganizer course={course} onClose={() => setEditing(false)} />;
  }

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-sm text-muted transition-colors hover:text-foreground hover:bg-surface-2"
        >
          <Pencil className="h-3.5 w-3.5" /> Organizar módulos
        </button>
      </div>
      <ModuleAccordion course={course} />
    </div>
  );
}
