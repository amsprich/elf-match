"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="err">
      <div className="code">ELF-MATCH · 500 · INTERNAL</div>
      <h1>Something went wrong.</h1>
      <p>
        We couldn&apos;t end your session. Honestly, dude, you kind of live here
        now.
      </p>
      <pre>
        {error.name}: {error.message}
        {error.digest ? `\n\ndigest: ${error.digest}` : ""}
      </pre>
      <div className="actions">
        <button className="ghost-btn" onClick={() => reset()}>
          Try again
        </button>
        <Link href="/" className="ghost-btn">
          Back to Elf Match
        </Link>
      </div>
    </div>
  );
}
