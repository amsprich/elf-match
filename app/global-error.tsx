"use client";

import "./globals.css";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body>
        <div className="err">
          <div className="code">ELF-MATCH · 500 · INTERNAL</div>
          <h1>Something went wrong.</h1>
          <p>
            We couldn&apos;t end your session. Honestly, dude, you kind of live
            here now.
          </p>
          <pre>
            {error.name}: {error.message}
            {error.digest ? `\n\ndigest: ${error.digest}` : ""}
          </pre>
          <div className="actions">
            <button className="ghost-btn" onClick={() => reset()}>
              Try again
            </button>
            <a className="ghost-btn" href="/">
              Back to Elf Match
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
