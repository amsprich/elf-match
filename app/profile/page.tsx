import { skeeter } from "@/lib/data";

export const metadata = { title: "Skeeter — Elf Match" };

export default function ProfilePage() {
  return (
    <main className="screen">
      <div className="screen-pad">
        <section className="hero">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={skeeter.photos[2]} alt="Skeeter Tinseltoe" />
          <div className="hero-grad" />
          <div className="hero-text">
            <h1>
              {skeeter.name} {skeeter.lastName}, {skeeter.age}{" "}
              <span className="verified">✓</span>
            </h1>
            <p>
              {skeeter.job} · {skeeter.location}
            </p>
          </div>
        </section>

        <div className="gallery">
          {skeeter.photos.map((src) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={src} alt="Skeeter" key={src} />
          ))}
        </div>

        <p className="section-title">About me</p>
        <p className="bio-text">{skeeter.bio}</p>

        <p className="section-title">Looking for</p>
        <div className="chips">
          <span className="chip">{skeeter.lookingFor}</span>
        </div>

        <p className="section-title">What I bring to the table</p>
        <div className="chips">
          {skeeter.offers.map((o) => (
            <span className="chip" key={o}>
              {o}
            </span>
          ))}
        </div>

        <p className="section-title">Interests</p>
        <div className="chips">
          {skeeter.interests.map((i) => (
            <span className="chip" key={i}>
              {i}
            </span>
          ))}
        </div>

        <div className="stat-grid">
          {skeeter.stats.map((s) => (
            <div className="stat" key={s.label}>
              <div className="label">{s.label}</div>
              <div className="value">{s.value}</div>
            </div>
          ))}
        </div>

        <div className="banner">
          <strong>Verified elf.</strong> Income verified by Pole Trust &amp;
          Savings. Source of funds: handmade gold cat statues, sold direct (4,118 units).
        </div>
      </div>
    </main>
  );
}
