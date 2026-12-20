"use client";

import Link from "next/link";
import { candidateById } from "@/lib/data";
import { useMatches } from "@/components/MatchStore";
import Photo from "@/components/Photo";

export default function MatchesPage() {
  const { liked, messages, ready } = useMatches();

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
          const thread = messages[id] ?? [];
          const last = thread[thread.length - 1];
          return (
            <Link href={`/chat/${id}`} key={id} className="row">
              <Photo src={c.photo} fallback={c.fallback} alt={c.name} />
              <div style={{ minWidth: 0 }}>
                <div className="who">
                  {c.name} {c.verified && <span className="verified">✓</span>}
                </div>
                <div className="last">
                  {last
                    ? `${last.from === "me" ? "You: " : ""}${last.text}`
                    : "Say something, dude."}
                </div>
              </div>
              <div className="when">{last?.at ?? ""}</div>
            </Link>
          );
        })}
      </div>
    </main>
  );
}
