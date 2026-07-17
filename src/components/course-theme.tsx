import { BookOpen, type LucideIcon } from "lucide-react";

export interface CourseTheme {
  Icon: LucideIcon;
  gradient: string; // classes tailwind from-/to-
  key: string;
}

// Gradientes aplicados em round-robin por índice — funciona para qualquer nicho de curso
const FALLBACK_GRADIENTS = [
  "from-indigo-500 to-violet-600",
  "from-cyan-500 to-blue-600",
  "from-amber-500 to-orange-600",
  "from-emerald-500 to-teal-600",
  "from-rose-500 to-pink-600",
  "from-fuchsia-500 to-purple-600",
];

/** Deriva ícone + cor de um curso a partir do seu índice na lista. */
export function getCourseTheme(title: string, index: number): CourseTheme {
  return {
    Icon: BookOpen,
    gradient: FALLBACK_GRADIENTS[index % FALLBACK_GRADIENTS.length],
    key: "default",
  };
}

/** Padrão de pontos sutil para dar textura ao fundo colorido. */
export const DOT_PATTERN: React.CSSProperties = {
  backgroundImage: "radial-gradient(circle at 1px 1px, white 1.2px, transparent 0)",
  backgroundSize: "16px 16px",
};
