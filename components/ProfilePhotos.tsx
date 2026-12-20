"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BackIcon, XIcon } from "@/components/icons";

type Props = {
  photos: string[];
  heroIndex: number;
  name: string;
  age: number;
  /** The line under the name, e.g. "Full-Time Queen · 1 mile away". */
  meta: string;
};

export default function ProfilePhotos({
  photos,
  heroIndex,
  name,
  age,
  meta,
}: Props) {
  const [open, setOpen] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dragStart = useRef<number | null>(null);

  const close = useCallback(() => setOpen(null), []);

  const step = useCallback(
    (delta: number) =>
      setOpen((i) =>
        i === null ? i : (i + delta + photos.length) % photos.length
      ),
    [photos.length]
  );

  // Keyboard: Escape closes, arrows page through.
  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close, step]);

  // Don't let the page behind the viewer scroll.
  useEffect(() => {
    if (open === null) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  return (
    <>
      <section className="hero">
        <button
          className="hero-tap"
          onClick={() => setOpen(heroIndex)}
          aria-label={`View photo ${heroIndex + 1} of ${photos.length} full screen`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photos[heroIndex]} alt={name} />
        </button>
        <div className="hero-grad" />
        <div className="hero-text">
          <h1>
            {name}, {age} <span className="verified">✓</span>
          </h1>
          <p>{meta}</p>
        </div>
      </section>

      <div className="gallery">
        {photos.map((src, i) => (
          <button
            key={src}
            className="gallery-tap"
            onClick={() => setOpen(i)}
            aria-label={`View photo ${i + 1} of ${photos.length} full screen`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={`${name}, photo ${i + 1}`} />
          </button>
        ))}
      </div>

      {open !== null && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`Photo ${open + 1} of ${photos.length}`}
          onClick={close}
        >
          <div className="lightbox-bar">
            <span className="lightbox-count">
              {open + 1} / {photos.length}
            </span>
            <button
              ref={closeRef}
              className="lightbox-close"
              onClick={close}
              aria-label="Close photo"
            >
              <XIcon />
            </button>
          </div>

          <div
            className="lightbox-stage"
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => {
              dragStart.current = e.clientX;
            }}
            onPointerUp={(e) => {
              if (dragStart.current === null) return;
              const dx = e.clientX - dragStart.current;
              dragStart.current = null;
              if (Math.abs(dx) > 60) step(dx < 0 ? 1 : -1);
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photos[open]} alt={`${name}, photo ${open + 1}`} />
          </div>

          {photos.length > 1 && (
            <>
              <button
                className="lightbox-nav prev"
                onClick={(e) => {
                  e.stopPropagation();
                  step(-1);
                }}
                aria-label="Previous photo"
              >
                <BackIcon />
              </button>
              <button
                className="lightbox-nav next"
                onClick={(e) => {
                  e.stopPropagation();
                  step(1);
                }}
                aria-label="Next photo"
              >
                <BackIcon />
              </button>
            </>
          )}
        </div>
      )}
    </>
  );
}
