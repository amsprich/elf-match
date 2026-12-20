import Link from "next/link";

export default function NotFound() {
  return (
    <div className="err">
      <div className="code">ELF-MATCH · 404</div>
      <h1>Nothing here, bro.</h1>
      <p>That elf doesn&apos;t exist, or she unmatched you. Probably the second one.</p>
      <div className="actions">
        <Link href="/swipe" className="ghost-btn">
          Find matches
        </Link>
      </div>
    </div>
  );
}
