"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";

export interface SearchItem {
  id: string;
  title: string;
  courseTitle: string;
}

function normalize(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

export function SearchBox({ items }: { items: SearchItem[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  const results = useMemo(() => {
    const q = normalize(query.trim());
    if (q.length < 2) return [];
    return items
      .filter((it) => normalize(it.title).includes(q))
      .slice(0, 8);
  }, [query, items]);

  function go(id: string) {
    setQuery("");
    setOpen(false);
    router.push(`/aula/${id}`);
  }

  return (
    <div className="relative w-full">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
      <input
        type="text"
        value={query}
        placeholder="Buscar aula…"
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            setQuery("");
            setOpen(false);
          } else if (e.key === "Enter" && results[0]) {
            go(results[0].id);
          }
        }}
        className="h-9 w-full rounded-lg border border-border bg-surface pl-9 pr-8 text-sm outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/30"
      />
      {query && (
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            setQuery("");
            setOpen(false);
          }}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-muted hover:text-foreground"
          aria-label="Limpar busca"
        >
          <X className="h-4 w-4" />
        </button>
      )}

      {open && query.trim().length >= 2 && (
        <div className="absolute left-0 right-0 z-30 mt-2 max-h-80 overflow-auto rounded-xl border border-border bg-surface shadow-xl">
          {results.length === 0 ? (
            <p className="px-3.5 py-3 text-sm text-muted">Nenhuma aula encontrada.</p>
          ) : (
            results.map((it) => (
              <button
                key={it.id}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => go(it.id)}
                className="block w-full px-3.5 py-2.5 text-left hover:bg-surface-2"
              >
                <p className="truncate text-sm font-medium">{it.title}</p>
                <p className="truncate text-xs text-muted">{it.courseTitle}</p>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
