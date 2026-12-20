import Link from "next/link";
import { deck, skeeter } from "@/lib/data";

export default function HomePage() {
  return (
    <main className="screen">
      <div className="screen-pad">
        <section className="hero">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={skeeter.photos[0]} alt="Skeeter" />
          <div className="hero-grad" />
          <div className="hero-text">
            <h1>
              Welcome back, {skeeter.name} <span className="verified">✓</span>
            </h1>
            <p>{skeeter.tagline}</p>
          </div>
        </section>

        <Link href="/swipe" className="cta">
          Find Matches
        </Link>
        <p className="cta-sub">
          {deck.length} female elves near {skeeter.location}
        </p>

        <div className="stat-grid">
          {skeeter.stats.map((s) => (
            <div className="stat" key={s.label}>
              <div className="label">{s.label}</div>
              <div className="value">{s.value}</div>
            </div>
          ))}
        </div>

        <div className="quote">
          &ldquo;like bro i&apos;m not tryna be weird about it, i just want a fine
          female elf who will clean my room. that&apos;s the whole thing dude.
          i&apos;ll buy her so much girl stuff.&rdquo;
        </div>

        <p className="section-title">Your interests</p>
        <div className="chips">
          {skeeter.interests.map((i) => (
            <span className="chip" key={i}>
              {i}
            </span>
          ))}
        </div>

        <div className="banner">
          <strong>Elf Gold</strong> — unlock unlimited likes, see who liked you,
          and 5 Super Likes a day. Dude you literally have millions, just buy it.
        </div>
      </div>
    </main>
  );
}
