"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type Message = { from: "them" | "me"; text: string; at: string };

type State = {
  liked: string[];
  passed: string[];
  messages: Record<string, Message[]>;
};

const EMPTY: State = { liked: [], passed: [], messages: {} };
const KEY = "elfmatch.state.v1";

type Ctx = State & {
  ready: boolean;
  like: (id: string, opener: string) => void;
  pass: (id: string) => void;
  send: (id: string, text: string) => void;
  reset: () => void;
};

const MatchContext = createContext<Ctx | null>(null);

const stamp = () =>
  new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

export function MatchProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>(EMPTY);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) setState({ ...EMPTY, ...(JSON.parse(raw) as State) });
    } catch {
      /* first run, or storage disabled */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage disabled */
    }
  }, [state, ready]);

  const like = useCallback((id: string, opener: string) => {
    setState((s) =>
      s.liked.includes(id)
        ? s
        : {
            ...s,
            liked: [id, ...s.liked],
            messages: {
              ...s.messages,
              [id]: [{ from: "them", text: opener, at: stamp() }],
            },
          }
    );
  }, []);

  const pass = useCallback((id: string) => {
    setState((s) =>
      s.passed.includes(id) ? s : { ...s, passed: [id, ...s.passed] }
    );
  }, []);

  const send = useCallback((id: string, text: string) => {
    setState((s) => ({
      ...s,
      messages: {
        ...s.messages,
        [id]: [...(s.messages[id] ?? []), { from: "me", text, at: stamp() }],
      },
    }));
  }, []);

  const reset = useCallback(() => setState(EMPTY), []);

  const value = useMemo<Ctx>(
    () => ({ ...state, ready, like, pass, send, reset }),
    [state, ready, like, pass, send, reset]
  );

  return <MatchContext.Provider value={value}>{children}</MatchContext.Provider>;
}

export function useMatches() {
  const ctx = useContext(MatchContext);
  if (!ctx) throw new Error("useMatches must be used inside <MatchProvider>");
  return ctx;
}
