"use client";

import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { candidateById } from "@/lib/data";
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
  const { liked, messages, send, ready } = useMatches();
  const [draft, setDraft] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  const thread = messages[id] ?? [];

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [thread.length]);

  if (!candidate) notFound();
  if (!ready) return <main className="screen" />;

  const isMatch = liked.includes(id);

  const sendNext = () => {
    const text =
      draft.trim() ||
      SKEETER_LINES[Math.min(
        thread.filter((m) => m.from === "me").length,
        SKEETER_LINES.length - 1
      )];
    send(id, text);
    setDraft("");
  };

  return (
    <>
      <header className="chat-head">
        <Link href="/matches" className="ghost-btn" style={{ padding: "6px 8px" }}>
          <BackIcon style={{ width: 16, height: 16, display: "block" }} />
        </Link>
        <Photo src={candidate.photo} fallback={candidate.fallback} alt={candidate.name} />
        <div>
          <div className="who">
            {candidate.name} {candidate.verified && <span className="verified">✓</span>}
          </div>
          <div className="sub">{candidate.job}</div>
        </div>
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
        ) : (
          <div className="bubbles">
            {thread.map((m, i) => (
              <div key={i} className={`bubble ${m.from}`}>
                {m.text}
                <div className="bubble-time">{m.at}</div>
              </div>
            ))}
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
              if (e.key === "Enter") sendNext();
            }}
            placeholder={`Message ${candidate.name}…`}
          />
          <button onClick={sendNext}>Send</button>
        </div>
      )}
    </>
  );
}
