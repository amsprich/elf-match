"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Conversation, Message } from "@/lib/conversations";
import { clockTime } from "@/lib/time";
import { BackIcon } from "@/components/icons";

/** How often to re-check for messages Skeeter has sent from the app. */
const POLL_MS = 5000;

type Props = {
  elfId: string;
  elfName: string;
  elfPhoto: string;
  elfJob: string;
};

export default function AdminThread({
  elfId,
  elfName,
  elfPhoto,
  elfJob,
}: Props) {
  const [messages, setMessages] = useState<Message[] | null>(null);
  const [draft, setDraft] = useState("");
  const [as, setAs] = useState<"them" | "me">("them");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [live, setLive] = useState(true);
  const endRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/conversations/${elfId}`);
      if (!res.ok) throw new Error(String(res.status));
      const convo = (await res.json()) as Conversation;
      setMessages(convo.conversation ?? []);
      setError(null);
    } catch {
      setError("Couldn't reach the message store.");
      setMessages((m) => m ?? []);
    }
  }, [elfId]);

  useEffect(() => {
    void load();
  }, [load]);

  // Keep picking up anything Skeeter sends while this page is open — but
  // only while it is actually on screen. A phone left on this tab in a
  // pocket would otherwise poll all day for nobody.
  useEffect(() => {
    if (!live) return;

    let timer = 0;

    const stop = () => {
      if (timer) window.clearInterval(timer);
      timer = 0;
    };

    const start = () => {
      if (timer) return;
      timer = window.setInterval(() => void load(), POLL_MS);
    };

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        // Catch up on whatever was missed, then resume.
        void load();
        start();
      } else {
        stop();
      }
    };

    if (document.visibilityState === "visible") start();
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [live, load]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [messages?.length]);

  const send = async () => {
    const text = draft.trim();
    if (!text || sending) return;
    setSending(true);
    setError(null);
    try {
      const res = await fetch(`/api/conversations/${elfId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, from: as }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const convo = (await res.json()) as Conversation;
      setMessages(convo.conversation ?? []);
      setDraft("");
    } catch {
      setError("That didn't send. Try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <main className="admin-main admin-thread">
      <div className="admin-thread-head">
        <Link href="/admin/messages" className="ghost-btn" aria-label="All messages">
          <BackIcon style={{ width: 16, height: 16, display: "block" }} />
        </Link>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={elfPhoto} alt="" />
        <div>
          <strong>{elfName}</strong>
          <div className="admin-meta">{elfJob}</div>
        </div>
        <label className="admin-live">
          <input
            type="checkbox"
            checked={live}
            onChange={(e) => setLive(e.target.checked)}
          />
          Auto-refresh
        </label>
      </div>

      <div className="admin-bubbles">
        {messages === null && <div className="admin-empty">Loading…</div>}
        {messages?.length === 0 && (
          <div className="admin-empty">Nothing here yet. Say something.</div>
        )}
        {messages?.map((m) => (
          <div key={m.id} className={`bubble ${m.from}`}>
            <div className="admin-who">
              {m.from === "me" ? "Skeeter" : elfName}
            </div>
            {m.text}
            <div className="bubble-time">{clockTime(m.at)}</div>
          </div>
        ))}
        <div ref={endRef} />
      </div>

      {error && (
        <div className="send-error" role="alert">
          {error} <button onClick={() => void load()}>Retry</button>
        </div>
      )}

      <div className="admin-composer">
        <div className="admin-as">
          <button
            className="seg"
            data-on={as === "them"}
            onClick={() => setAs("them")}
          >
            Reply as {elfName}
          </button>
          <button
            className="seg"
            data-on={as === "me"}
            onClick={() => setAs("me")}
          >
            as Skeeter
          </button>
        </div>
        <div className="composer">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") void send();
            }}
            placeholder={
              as === "them"
                ? `Write back as ${elfName}…`
                : "Write as Skeeter…"
            }
            disabled={sending}
          />
          <button onClick={() => void send()} disabled={sending || !draft.trim()}>
            {sending ? "…" : "Send"}
          </button>
        </div>
      </div>
    </main>
  );
}
