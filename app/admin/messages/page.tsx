import Link from "next/link";
import { listConversations } from "@/lib/conversations";
import { listMessageable } from "@/lib/liked";
import { candidateById } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata = { title: "Messages — Elf Match admin" };

const when = (iso?: string) => {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ""
    : d.toLocaleString([], {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      });
};

export default async function AdminMessagesPage() {
  const [threads, messageable] = await Promise.all([
    listConversations(),
    listMessageable(),
  ]);

  const withThreads = threads
    .filter((t) => candidateById(t.elfId))
    .sort((a, b) => (b.updatedAt ?? "").localeCompare(a.updatedAt ?? ""));

  // Only his matches show up here. Swiping right is what puts an elf on this
  // screen; Sleighla is on it either way. A thread that already exists stays
  // readable even if he later unlikes her.
  const started = new Set(withThreads.map((t) => t.elfId));
  const notStarted = messageable
    .filter((id) => !started.has(id))
    .map((id) => candidateById(id))
    .filter((e): e is NonNullable<typeof e> => Boolean(e));

  return (
    <main className="admin-main">
      <h1 className="admin-h1">Messages</h1>
      <p className="admin-sub">
        Everyone Skeeter has matched with. Open one to read the conversation
        and write as that elf.
      </p>

      {withThreads.length === 0 && (
        <div className="admin-empty">
          No conversations yet. Swipe right on someone in the app, or start
          one below.
        </div>
      )}

      <div className="admin-list">
        {withThreads.map((t) => {
          const elf = candidateById(t.elfId)!;
          const msgs = t.conversation ?? [];
          const last = msgs[msgs.length - 1];
          const waiting = last?.from === "me";
          return (
            <Link
              href={`/admin/messages/${t.elfId}`}
              key={t.conversationId}
              className="admin-row"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={elf.photo} alt="" />
              <div className="admin-row-body">
                <div className="admin-row-top">
                  <strong>{elf.name}</strong>
                  <span className="admin-meta">
                    {msgs.length} message{msgs.length === 1 ? "" : "s"}
                  </span>
                  {waiting && <span className="admin-flag">needs a reply</span>}
                </div>
                <div className="admin-row-last">
                  {last
                    ? `${last.from === "me" ? "Skeeter: " : `${elf.name}: `}${last.text}`
                    : "Nothing said yet."}
                </div>
              </div>
              <div className="admin-when">{when(t.updatedAt)}</div>
            </Link>
          );
        })}
      </div>

      {notStarted.length > 0 && (
        <>
          <h2 className="admin-h2">Nothing said yet</h2>
          <div className="admin-chips">
            {notStarted.map((e) => (
              <Link
                href={`/admin/messages/${e.id}`}
                key={e.id}
                className="chip"
              >
                {e.name}
              </Link>
            ))}
          </div>
          <p className="admin-note">
            Opening one starts the thread with that elf&apos;s opening line.
            Only elves Skeeter has matched with appear here — plus Sleighla,
            who is always available whether he has swiped her or not.
          </p>
        </>
      )}
    </main>
  );
}
