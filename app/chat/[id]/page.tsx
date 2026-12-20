"use client";

import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { candidateById } from "@/lib/data";
import type { Conversation, Message } from "@/lib/conversations";
import { clockTime } from "@/lib/time";
import { useMatches } from "@/components/MatchStore";
import Photo from "@/components/Photo";
import { BackIcon } from "@/components/icons";

const SKEETER_LINES = [
  "dude",
  "bro so like, real quick, how are you with a vacuum",
  "i have millions of dollars btw dude. gold cats. long story bro",
  "like i'm not sayin you HAVE to clean it, but my room is nasty bro",
  "i'll buy you like, all the girl stuff. candles and the purses and stuff dude",
  "bro are you still there, i gotta get back on Warzone",
];

export default function ChatPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const candidate = candidateById(id);
  const { liked, ready } = useMatches();

  const [messages, setMessages] = useState<Message[] | null>(null);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const res = await fetch(`/api/conversations/${id}`);
      if (!res.ok) throw new Error(String(res.status));
      const convo = (await res.json()) as Conversation;
      setMessages(convo.conversation ?? []);
    } catch {
      setError("Couldn't load the messages. Check your connection, dude.");
      setMessages([]);
    }
  }, [id]);

  useEffect(() => {
    if (!candidate) return;
    void load();
  }, [candidate, load]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages?.length]);

  if (!candidate) notFound();
  if (!ready) return <main className="screen" />;

  const isMatch = liked.includes(id);

  const send = async () => {
    if (sending) return;
    const mine = messages?.filter((m) => m.from === "me").length ?? 0;
    const text =
      draft.trim() ||
      SKEETER_LINES[Math.min(mine, SKEETER_LINES.length - 1)];

    // Show it straight away, then reconcile with what the server stored.
    const optimistic: Message = {
      id: `pending-${Date.now()}`,
      from: "me",
      text,
      at: new Date().toISOString(),
    };
    setMessages((m) => [...(m ?? []), optimistic]);
    setDraft("");
    setSending(true);
    setError(null);

    try {
      const res = await fetch(`/api/conversations/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const convo = (await res.json()) as Conversation;
      setMessages(convo.conversation ?? []);
    } catch {
      setMessages((m) => (m ?? []).filter((x) => x.id !== optimistic.id));
      setDraft(text);
      setError("That didn't send. Try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <header className="chat-head">
        <Link href="/matches" className="ghost-btn" style={{ padding: "6px 8px" }}>
          <BackIcon style={{ width: 16, height: 16, display: "block" }} />
        </Link>
        <Link href={`/elf/${candidate.id}`} className="chat-who">
          <Photo
            src={candidate.photo}
            fallback={candidate.fallback}
            alt={candidate.name}
          />
          <div>
            <div className="who">
              {candidate.name}{" "}
              {candidate.verified && <span className="verified">✓</span>}
            </div>
            <div className="sub">{candidate.job} · view profile</div>
          </div>
        </Link>
      </header>

      <main className="screen">
        {!isMatch ? (
          <div className="empty">
            You and {candidate.name} aren&apos;t matched, dude.
            <div style={{ marginTop: 16 }}>
              <Link href="/swipe" className="ghost-btn">
                Back to swiping
              </Link>
            </div>
          </div>
        ) : messages === null ? (
          <div className="empty">Loading messages…</div>
        ) : (
          <div className="bubbles">
            {messages.map((m) => (
              <div key={m.id} className={`bubble ${m.from}`}>
                {m.text}
                <div className="bubble-time">{clockTime(m.at)}</div>
              </div>
            ))}
            {error && (
              <div className="send-error" role="alert">
                {error}{" "}
                <button onClick={() => void load()}>Reload</button>
              </div>
            )}
            <div ref={endRef} />
          </div>
        )}
      </main>

      {isMatch && (
        <div className="composer">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") void send();
            }}
            placeholder={`Message ${candidate.name}…`}
            disabled={sending}
          />
          <button onClick={() => void send()} disabled={sending}>
            {sending ? "…" : "Send"}
          </button>
        </div>
      )}
    </>
  );
}
