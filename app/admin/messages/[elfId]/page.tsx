import { notFound } from "next/navigation";
import AdminThread from "@/components/AdminThread";
import { listConversations } from "@/lib/conversations";
import { listMessageable } from "@/lib/liked";
import { candidateById } from "@/lib/data";

// Who may be written as depends on who Skeeter has liked, which changes as he
// swipes — so these pages cannot be built ahead of time.
export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ elfId: string }>;
}) {
  const { elfId } = await params;
  const elf = candidateById(elfId);
  return { title: elf ? `${elf.name} — Elf Match admin` : "Elf Match admin" };
}

export default async function AdminThreadPage({
  params,
}: {
  params: Promise<{ elfId: string }>;
}) {
  const { elfId } = await params;
  const elf = candidateById(elfId);
  if (!elf) notFound();

  const [messageable, threads] = await Promise.all([
    listMessageable(),
    listConversations(),
  ]);

  // Only a match can be written as, so opening this page by hand cannot
  // conjure a thread with an elf Skeeter swiped past. An existing thread
  // stays readable even if he later unlikes her.
  const allowed =
    messageable.includes(elf.id) || threads.some((t) => t.elfId === elf.id);
  if (!allowed) notFound();

  return (
    <AdminThread
      elfId={elf.id}
      elfName={elf.name}
      elfPhoto={elf.photo}
      elfJob={elf.job}
    />
  );
}
