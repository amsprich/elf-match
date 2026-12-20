"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { candidateById } from "@/lib/data";
import type { Conversation } from "@/lib/conversations";
import { clockTime } from "@/lib/time";
import { useMatches } from "@/components/MatchStore";
import Photo from "@/components/Photo";

export default function MatchesPage() {
  const { liked, ready } = useMatches();
  const [threads, setThreads] = useState<Record<string, Conversation>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let live = true;
    fetch("/api/conversations")
      .then((r) => (r.ok ? r.json() : []))
      .then((all: Conversation[]) => {
        if (!live) return;
        const byElf: Record<string, Conversation> = {};
        for (const c of all) if (c.elfId) byElf[c.elfId] = c;
        setThreads(byElf);
      })
      .catch(() => {
        /* the rows still render, just without a preview */
      })
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
  }, []);

  if (!ready) return <main className="screen" />;

  return (
    <main className="screen">
      <div className="screen-pad">
        <p className="section-title">Messages</p>

        {liked.length === 0 && (
          <div className="empty">
            No matches yet, bro.
            <br />
            Go swipe on some elves.
            <div style={{ marginTop: 16 }}>
              <Link href="/swipe" className="ghost-btn">
                Find matches
              </Link>
            </div>
          </div>
        )}

        {liked.map((id) => {
          const c = candidateById(id);
          if (!c) return null;
          const thread = threads[id]?.conversation ?? [];
          const last = thread[thread.length - 1];
          return (
            <Link href={`/chat/${id}`} key={id} className="row">
              <Photo src={c.photo} fallback={c.fallback} alt={c.name} />
              <div style={{ minWidth: 0 }}>
                <div className="who">
                  {c.name} {c.verified && <span className="verified">✓</span>}
                  {c.id === "sleighla" && (
                    <span className="crown-tag">👑 messaged you</span>
                  )}
                </div>
                <div className="last">
                  {last
                    ? `${last.from === "me" ? "You: " : ""}${last.text}`
                    : loading
                      ? "Loading…"
                      : "Say something, dude."}
                </div>
              </div>
              <div className="when">{last ? clockTime(last.at) : ""}</div>
            </Link>
          );
        })}
      </div>
    </main>
  );
}
