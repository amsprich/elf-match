import Link from "next/link";
import { notFound } from "next/navigation";
import ProfilePhotos from "@/components/ProfilePhotos";
import { allElves, candidateById, photosFor } from "@/lib/data";

export function generateStaticParams() {
  return allElves.map((c) => ({ id: c.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const elf = candidateById(id);
  return { title: elf ? `${elf.name} — Elf Match` : "Elf Match" };
}

export default async function ElfProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const elf = candidateById(id);
  if (!elf) notFound();

  const photos = photosFor(elf);
  const miles = `${elf.distanceMiles} mile${elf.distanceMiles === 1 ? "" : "s"} away`;

  return (
    <main className="screen">
      <div className="screen-pad">
        <ProfilePhotos
          photos={photos}
          heroIndex={0}
          name={elf.name}
          age={elf.age}
          meta={`${elf.job} · ${miles}`}
        />

        {elf.tagline && <div className="quote">{elf.tagline}</div>}

        <p className="section-title">About me</p>
        <p className="bio-text">{elf.bio}</p>

        {elf.wants && (
          <>
            <p className="section-title">Looking for</p>
            <div className="chips">
              {elf.wants.map((w) => (
                <span className="chip" key={w}>
                  {w}
                </span>
              ))}
            </div>
          </>
        )}

        <p className="section-title">Interests</p>
        <div className="chips">
          {elf.interests.map((i) => (
            <span className="chip" key={i}>
              {i}
            </span>
          ))}
        </div>

        {elf.id === "sleighla" && (
          <div className="banner" style={{ marginBottom: 8 }}>
            <strong>She messaged you first.</strong> Nine times, actually. Go
            say something back, dude.
          </div>
        )}

        <Link href={`/chat/${elf.id}`} className="cta">
          Message {elf.name}
        </Link>
      </div>
    </main>
  );
}
