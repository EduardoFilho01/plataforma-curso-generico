import { BookOpen, type LucideIcon } from "lucide-react";

export interface CourseTheme {
  Icon: LucideIcon;
  gradient: string; // classes tailwind from-/to-
  key: string;
}

// Cores em round-robin por índice — funciona pra qualquer tipo de curso
const FALLBACK_GRADIENTS = [
  "from-indigo-500 to-violet-600",
  "from-cyan-500 to-blue-600",
  "from-amber-500 to-orange-600",
  "from-emerald-500 to-teal-600",
  "from-rose-500 to-pink-600",
  "from-fuchsia-500 to-purple-600",
];

/** Escolhe ícone + cor de um curso com base na posição dele na lista. */
export function getCourseTheme(title: string, index: number): CourseTheme {
  return {
    Icon: BookOpen,
    gradient: FALLBACK_GRADIENTS[index % FALLBACK_GRADIENTS.length],
    key: "default",
  };
}

/** Pontinhos sutis pra dar uma textura no fundo colorido. */
export const DOT_PATTERN: React.CSSProperties = {
  backgroundImage: "radial-gradient(circle at 1px 1px, white 1.2px, transparent 0)",
  backgroundSize: "16px 16px",
};
