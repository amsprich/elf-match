"use client";

import { useState } from "react";

export default function Photo({
  src,
  fallback,
  alt,
  className,
}: {
  src: string;
  fallback?: string;
  alt: string;
  className?: string;
}) {
  // Track WHICH src failed rather than holding the current one in state.
  // The deck reuses one <Photo> instance as the top card changes, so state
  // seeded from `src` would stick on the first elf and every card after her
  // would show the same photo.
  const [failed, setFailed] = useState<string | null>(null);
  const current = failed === src && fallback ? fallback : src;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={current}
      alt={alt}
      className={className}
      draggable={false}
      onError={() => {
        if (fallback && current !== fallback) setFailed(src);
      }}
    />
  );
}
