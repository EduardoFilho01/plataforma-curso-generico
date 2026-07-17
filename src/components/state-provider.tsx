"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

export interface UserState {
  version: 1;
  watched: Record<string, boolean>;
  notes: Record<string, string>;
  lastWatched: Record<string, string>;
  positions: Record<string, number>;
  updatedAt: string;
}

interface StateContextValue {
  ready: boolean;
  watched: Record<string, boolean>;
  notes: Record<string, string>;
  lastWatched: Record<string, string>;
  isWatched: (lessonId: string) => boolean;
  toggleWatched: (lessonId: string, courseId?: string) => void;
  setWatched: (lessonId: string, value: boolean, courseId?: string) => void;
  setManyWatched: (lessonIds: string[], value: boolean) => void;
  getNote: (lessonId: string) => string;
  setNote: (lessonId: string, text: string) => void;
  markLastWatched: (courseId: string, lessonId: string) => void;
  getPosition: (lessonId: string) => number;
  setPosition: (lessonId: string, seconds: number) => void;
  reload: () => Promise<void>;
}

const StateContext = createContext<StateContextValue | null>(null);

const SAVE_DEBOUNCE = 400;

export function StateProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<UserState | null>(null);
  const latest = useRef<UserState | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/state", { cache: "no-store" });
    if (res.ok) {
      const s = (await res.json()) as UserState;
      latest.current = s;
      setState(s);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const save = useCallback((next: UserState) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      fetch("/api/state", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
        keepalive: true,
      }).catch(() => {});
    }, SAVE_DEBOUNCE);
  }, []);

  // se fechar ou minimizar a aba, garante que o que tava pendente é salvo
  useEffect(() => {
    const flush = () => {
      if (!timer.current || !latest.current) return;
      clearTimeout(timer.current);
      timer.current = null;
      const blob = new Blob([JSON.stringify(latest.current)], {
        type: "application/json",
      });
      navigator.sendBeacon("/api/state", blob);
    };
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") flush();
    });
    return () => window.removeEventListener("pagehide", flush);
  }, []);

  // toda mutação parte de latest.current (é a fonte da verdade), pra não
  // divergir de atualizações que não passam pelo setState (tipo as posições).
  const apply = useCallback(
    (mutator: (prev: UserState) => UserState) => {
      if (!latest.current) return;
      const next = mutator(latest.current);
      latest.current = next;
      save(next);
      setState(next);
    },
    [save],
  );

  const setWatched = useCallback(
    (lessonId: string, value: boolean, courseId?: string) => {
      apply((prev) => {
        const watched = { ...prev.watched };
        if (value) watched[lessonId] = true;
        else delete watched[lessonId];
        const lastWatched = courseId
          ? { ...prev.lastWatched, [courseId]: lessonId }
          : prev.lastWatched;
        return { ...prev, watched, lastWatched };
      });
    },
    [apply],
  );

  const toggleWatched = useCallback(
    (lessonId: string, courseId?: string) => {
      const current = latest.current?.watched[lessonId] ?? false;
      setWatched(lessonId, !current, courseId);
    },
    [setWatched],
  );

  const setManyWatched = useCallback(
    (lessonIds: string[], value: boolean) => {
      apply((prev) => {
        const watched = { ...prev.watched };
        for (const id of lessonIds) {
          if (value) watched[id] = true;
          else delete watched[id];
        }
        return { ...prev, watched };
      });
    },
    [apply],
  );

  const setNote = useCallback(
    (lessonId: string, text: string) => {
      apply((prev) => {
        const notes = { ...prev.notes };
        if (text.trim() === "") delete notes[lessonId];
        else notes[lessonId] = text;
        return { ...prev, notes };
      });
    },
    [apply],
  );

  const markLastWatched = useCallback(
    (courseId: string, lessonId: string) => {
      apply((prev) => ({
        ...prev,
        lastWatched: { ...prev.lastWatched, [courseId]: lessonId },
      }));
    },
    [apply],
  );

  // posição não precisa ser reativa na UI (só é lida quando o player monta),
  // então só atualiza o ref e salva, sem forçar re-render de nada.
  const getPosition = useCallback((lessonId: string) => {
    return latest.current?.positions?.[lessonId] ?? 0;
  }, []);

  const setPosition = useCallback(
    (lessonId: string, seconds: number) => {
      if (!latest.current) return;
      const next: UserState = {
        ...latest.current,
        positions: { ...latest.current.positions, [lessonId]: seconds },
      };
      latest.current = next;
      save(next);
    },
    [save],
  );

  const value: StateContextValue = {
    ready: state !== null,
    watched: state?.watched ?? {},
    notes: state?.notes ?? {},
    lastWatched: state?.lastWatched ?? {},
    isWatched: (id) => Boolean(state?.watched[id]),
    toggleWatched,
    setWatched,
    setManyWatched,
    getNote: (id) => state?.notes[id] ?? "",
    setNote,
    markLastWatched,
    getPosition,
    setPosition,
    reload: load,
  };

  return <StateContext.Provider value={value}>{children}</StateContext.Provider>;
}

export function useUserState(): StateContextValue {
  const ctx = useContext(StateContext);
  if (!ctx) throw new Error("useUserState deve ser usado dentro de <StateProvider>");
  return ctx;
}
