"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

/**
 * Skeeter's swipes.
 *
 * Likes are stored through /api/liked, so his matches follow him from the
 * tablet to anything else he opens the app on. See lib/liked.ts.
 *
 * Passes stay in this browser. They only keep an elf he has already waved off
 * out of the way for the rest of the lap — once the deck runs dry they are
 * cleared and everyone he has not matched with comes round again. Nothing
 * else reads them.
 *
 * The conversations are stored separately again, through /api/conversations.
 */
type State = {
  liked: string[];
  passed: string[];
};

const EMPTY: State = { liked: [], passed: [] };

/** Passes only — likes are not kept here any more. */
const KEY = "elfmatch.passed.v1";

type Ctx = State & {
  ready: boolean;
  like: (id: string) => void;
  pass: (id: string) => void;
  /** Forget the passes so the deck can come round again. */
  newLap: () => void;
  reset: () => void;
};

const MatchContext = createContext<Ctx | null>(null);

function readPassed(): string[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function MatchProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>(EMPTY);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let live = true;
    const passed = readPassed();
    // Show his passes straight away; the likes land a moment later.
    setState({ liked: [], passed });

    fetch("/api/liked")
      .then((r) => r.json())
      .then((data: { liked?: string[] }) => {
        if (!live) return;
        setState({ liked: data.liked ?? [], passed });
      })
      .catch(() => {
        /* offline: the deck still works, it just forgets */
      })
      .finally(() => {
        if (live) setReady(true);
      });

    return () => {
      live = false;
    };
  }, []);

  // Only the passes are written here. Likes go to the API as they happen.
  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state.passed));
    } catch {
      /* storage disabled */
    }
  }, [state.passed, ready]);

  const like = useCallback((id: string) => {
    // Optimistic: the card is already flying off screen.
    setState((s) => (s.liked.includes(id) ? s : { ...s, liked: [id, ...s.liked] }));

    fetch("/api/liked", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ elf: id }),
    }).catch(() => {
      /* the next load will show what actually stuck */
    });

    // Opening the thread is what creates it, with her opener already in it.
    fetch(`/api/conversations/${id}`).catch(() => {
      /* the chat screen will retry */
    });
  }, []);

  const pass = useCallback((id: string) => {
    setState((s) =>
      s.passed.includes(id) ? s : { ...s, passed: [id, ...s.passed] }
    );
  }, []);

  /**
   * The deck has run out of elves he has not already waved off, so the ones
   * he passed come back round. Only the passes are cleared — an elf he liked
   * is a match and never returns to the deck.
   */
  const newLap = useCallback(() => {
    setState((s) => (s.passed.length === 0 ? s : { ...s, passed: [] }));
  }, []);

  /** Start over: back to no matches at all. */
  const reset = useCallback(() => {
    setState(EMPTY);
    fetch("/api/liked", { method: "DELETE" })
      .then((r) => r.json())
      .then((data: { liked?: string[] }) =>
        setState({ liked: data.liked ?? [], passed: [] })
      )
      .catch(() => {
        /* offline */
      });
  }, []);

  const value = useMemo<Ctx>(
    () => ({ ...state, ready, like, pass, newLap, reset }),
    [state, ready, like, pass, newLap, reset]
  );

  return <MatchContext.Provider value={value}>{children}</MatchContext.Provider>;
}

export function useMatches() {
  const ctx = useContext(MatchContext);
  if (!ctx) throw new Error("useMatches must be used inside <MatchProvider>");
  return ctx;
}
