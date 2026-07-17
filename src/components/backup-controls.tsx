"use client";

import { useRef, useState } from "react";
import { Database, Download, Upload, Check, AlertTriangle } from "lucide-react";
import { useUserState } from "@/components/state-provider";

export function BackupControls() {
  const { reload } = useUserState();
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function onImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      const res = await fetch("/api/state/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error();
      await reload();
      setMsg({ ok: true, text: "Backup restaurado!" });
    } catch {
      setMsg({ ok: false, text: "Arquivo de backup inválido." });
    }
    setTimeout(() => setMsg(null), 3500);
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        title="Backup de progresso"
        className="grid h-9 w-9 place-items-center rounded-lg border border-border bg-surface text-muted transition-colors hover:text-foreground hover:bg-surface-2"
      >
        <Database className="h-[18px] w-[18px]" />
      </button>

      {open && (
        <div className="absolute right-0 z-30 mt-2 w-56 overflow-hidden rounded-xl border border-border bg-surface shadow-xl">
          <a
            href="/api/state/export"
            className="flex items-center gap-2.5 px-3.5 py-2.5 text-sm text-foreground hover:bg-surface-2"
          >
            <Download className="h-4 w-4 text-muted" />
            Exportar progresso
          </a>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => fileRef.current?.click()}
            className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-sm text-foreground hover:bg-surface-2"
          >
            <Upload className="h-4 w-4 text-muted" />
            Importar backup
          </button>
        </div>
      )}

      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={onImport}
      />

      {msg && (
        <div
          className={`absolute right-0 top-11 z-40 flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-medium shadow-lg ${
            msg.ok
              ? "bg-success-soft text-success"
              : "bg-red-500/15 text-red-500"
          }`}
        >
          {msg.ok ? <Check className="h-3.5 w-3.5" /> : <AlertTriangle className="h-3.5 w-3.5" />}
          {msg.text}
        </div>
      )}
    </div>
  );
}
