"use client";

import { useEffect, useRef, useState } from "react";
import { NotebookPen, Check } from "lucide-react";
import { useUserState } from "@/components/state-provider";

export function NotesPanel({ lessonId }: { lessonId: string }) {
  const { ready, notes, setNote } = useUserState();
  const [val, setVal] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const hydratedFor = useRef<string | null>(null);
  const savedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // preenche a partir do estado quando a aula muda ou o estado termina de carregar
  useEffect(() => {
    if (ready && hydratedFor.current !== lessonId) {
      setVal(notes[lessonId] ?? "");
      hydratedFor.current = lessonId;
      setStatus("idle");
    }
  }, [ready, lessonId, notes]);

  function onChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    const text = e.target.value;
    setVal(text);
    setNote(lessonId, text);
    setStatus("saving");
    if (savedTimer.current) clearTimeout(savedTimer.current);
    savedTimer.current = setTimeout(() => setStatus("saved"), 700);
  }

  return (
    <div className="flex flex-col rounded-2xl border border-border bg-surface">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <h3 className="flex items-center gap-2 font-medium">
          <NotebookPen className="h-4 w-4 text-accent" /> Minhas anotações
        </h3>
        <span className="text-xs text-muted">
          {status === "saving" && "salvando…"}
          {status === "saved" && (
            <span className="flex items-center gap-1 text-success">
              <Check className="h-3.5 w-3.5" /> salvo
            </span>
          )}
        </span>
      </div>
      <textarea
        value={val}
        onChange={onChange}
        placeholder="Escreva aqui suas anotações, dúvidas e insights desta aula. Salva automaticamente."
        className="min-h-[220px] w-full resize-y rounded-b-2xl bg-transparent px-4 py-3 text-sm leading-relaxed outline-none placeholder:text-muted"
      />
    </div>
  );
}
