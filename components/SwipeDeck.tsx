"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { deck, skeeter, type Candidate } from "@/lib/data";
import { useMatches } from "@/components/MatchStore";
import Photo from "@/components/Photo";
import { HeartSolid, StarIcon, XIcon } from "@/components/icons";

const THRESHOLD = 110;

type Drag = { x: number; y: number; dragging: boolean };

export default function SwipeDeck() {
  const { liked, passed, ready, like, pass, newLap, reset } = useMatches();
  const [drag, setDrag] = useState<Drag>({ x: 0, y: 0, dragging: false });
  const [flyOff, setFlyOff] = useState<"left" | "right" | null>(null);
  const [matched, setMatched] = useState<Candidate | null>(null);
  const startRef = useRef<{ x: number; y: number } | null>(null);

  // Everyone still in play. A match leaves the deck for good; a pass only
  // steps her aside until the lap is up.
  const available = useMemo(
    // `deck` sets the order, with Sleighla seventh. She is a normal swipe
    // like everyone else — her messages are only waiting for him if he
    // swipes right.
    () => deck.filter((c) => !liked.includes(c.id)),
    [liked]
  );

  const queue = useMemo(
    () => available.filter((c) => !passed.includes(c.id)),
    [available, passed]
  );

  // Out of fresh elves but not out of elves: deal the passed ones again, so
  // the deck never truly empties and the kids can keep swiping.
  useEffect(() => {
    if (ready && queue.length === 0 && available.length > 0) newLap();
  }, [ready, queue.length, available.length, newLap]);

  const top = queue[0];
  const next = queue[1];

  const commit = useCallback(
    (dir: "left" | "right") => {
      if (!top) return;
      setFlyOff(dir);
      window.setTimeout(() => {
        if (dir === "right") {
          like(top.id);
          setMatched(top);
        } else {
          pass(top.id);
        }
        setFlyOff(null);
        setDrag({ x: 0, y: 0, dragging: false });
      }, 260);
    },
    [top, like, pass]
  );

  const onPointerDown = (e: React.PointerEvent) => {
    if (flyOff || matched) return;
    startRef.current = { x: e.clientX, y: e.clientY };
    (e.target as Element).setPointerCapture?.(e.pointerId);
    setDrag({ x: 0, y: 0, dragging: true });
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!startRef.current || !drag.dragging) return;
    setDrag({
      x: e.clientX - startRef.current.x,
      y: e.clientY - startRef.current.y,
      dragging: true,
    });
  };

  const onPointerUp = () => {
    if (!startRef.current) return;
    startRef.current = null;
    if (drag.x > THRESHOLD) commit("right");
    else if (drag.x < -THRESHOLD) commit("left");
    else setDrag({ x: 0, y: 0, dragging: false });
  };

  const offsetX = flyOff ? (flyOff === "right" ? 650 : -650) : drag.x;
  const offsetY = flyOff ? -60 : drag.y;
  const rotation = offsetX / 18;
  const likeOpacity = Math.min(1, Math.max(0, offsetX / THRESHOLD));
  const nopeOpacity = Math.min(1, Math.max(0, -offsetX / THRESHOLD));

  if (!ready) {
    return (
      <div className="deck-stage">
        <div className="deck" />
      </div>
    );
  }

  return (
    <div className="deck-stage">
      <div className="deck">
        {!top && (
          <div className="deck-empty">
            <strong>That&apos;s everybody, dude</strong>
            <p style={{ margin: 0, lineHeight: 1.6 }}>
              No more elves within 25 miles. Check your matches or start over.
            </p>
            <div style={{ display: "flex", gap: 10, justifyContent: "center", marginTop: 6 }}>
              <Link href="/matches" className="ghost-btn">
                See matches
              </Link>
              <button className="ghost-btn" onClick={reset}>
                Start over
              </button>
            </div>
          </div>
        )}

        {next && (
          <article
            className="card"
            style={{ transform: "scale(0.955) translateY(10px)", filter: "brightness(0.75)" }}
            aria-hidden
          >
            <Photo src={next.photo} fallback={next.fallback} alt="" />
            <div className="card-grad" />
          </article>
        )}

        {top && (
          <article
            className="card"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            style={{
              transform: `translate(${offsetX}px, ${offsetY}px) rotate(${rotation}deg)`,
              transition: drag.dragging ? "none" : "transform 260ms cubic-bezier(.2,.8,.3,1)",
              cursor: drag.dragging ? "grabbing" : "grab",
            }}
          >
            <Photo src={top.photo} fallback={top.fallback} alt={top.name} />
            <div className="card-grad" />
            <span className="stamp like" style={{ opacity: likeOpacity }}>
              LIKE
            </span>
            <span className="stamp nope" style={{ opacity: nopeOpacity }}>
              NOPE
            </span>
            <div className="card-info">
              <h2>
                {top.name} <span className="age">{top.age}</span>
                {top.verified && <span className="verified">✓</span>}
              </h2>
              <p className="meta">
                {top.job} · {top.distanceMiles} mile{top.distanceMiles === 1 ? "" : "s"} away
              </p>
              <p className="bio">{top.bio}</p>
              <div className="chips">
                {top.interests.map((i) => (
                  <span className="chip" key={i}>
                    {i}
                  </span>
                ))}
              </div>
            </div>
          </article>
        )}
      </div>

      <div className="deck-actions">
        <button
          className="round nope"
          onClick={() => commit("left")}
          disabled={!top}
          aria-label="Nope"
        >
          <XIcon />
        </button>
        <button className="round small" disabled aria-label="Super Like (Elf Gold only)" title="Elf Gold only, bro">
          <StarIcon />
        </button>
        <button
          className="round like"
          onClick={() => commit("right")}
          disabled={!top}
          aria-label="Like"
        >
          <HeartSolid />
        </button>
      </div>

      {matched && (
        <div className="overlay">
          <div className="faces">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={skeeter.photos[0]} alt="Skeeter" />
            <Photo src={matched.photo} fallback={matched.fallback} alt={matched.name} />
          </div>
          <h2>It&apos;s a Match!</h2>
          <p>
            You and {matched.name} liked each other. Big day, bro.
          </p>
          <div className="line">
            <strong>Skeeter:</strong> dude. ok so like. before we even start bro, do
            you vacuum? like at all? i&apos;ll buy you so much girl stuff dude, i have
            millions.
          </div>
          <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
            <Link href={`/chat/${matched.id}`} className="ghost-btn">
              Send a message
            </Link>
            <button className="ghost-btn" onClick={() => setMatched(null)}>
              Keep swiping
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
