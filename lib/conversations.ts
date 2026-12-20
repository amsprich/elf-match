/**
 * Conversation storage, backed by MockAPI.
 *
 * Shape of one record (MockAPI assigns `conversationId` itself, and its
 * resource already defines a `conversation` array, so that is what we store
 * the messages in):
 *
 *   {
 *     conversationId: "1",            // assigned by MockAPI
 *     elfId: "sleighla",              // who Skeeter is talking to
 *     conversation: Message[],        // oldest first
 *     updatedAt: "2026-12-20T05:03:00.000Z"
 *   }
 *
 * One record per elf. Skeeter is the only user, so he is implied.
 * Server-side only — the browser talks to /api/conversations instead.
 */
import { cached, invalidate } from "@/lib/cache";
import { candidateById, sleighlaOpeners } from "@/lib/data";

export type Message = {
  id: string;
  from: "them" | "me";
  text: string;
  /** ISO 8601. Formatted for display in the browser. */
  at: string;
};

export type Conversation = {
  conversationId: string;
  elfId: string;
  conversation: Message[];
  updatedAt: string;
};

const BASE =
  process.env.MOCKAPI_BASE_URL ??
  "https://6b277a7015c95b15f61043cb.mockapi.io";

const ENDPOINT = `${BASE}/conversations`;

const newId = () => Math.random().toString(36).slice(2, 10);

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${ENDPOINT}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`MockAPI ${init?.method ?? "GET"} ${path} → ${res.status}`);
  }
  return (await res.json()) as T;
}

const CACHE_KEY = "conversations";

/** Just under the admin screen's poll interval, so a poll usually costs nothing. */
const TTL_MS = 4_000;

async function fetchConversations(): Promise<Conversation[]> {
  // MockAPI returns 404, not [], for an empty collection in some modes.
  try {
    const all = await call<Conversation[]>("");
    return Array.isArray(all) ? all : [];
  } catch {
    return [];
  }
}

/**
 * Every thread.
 *
 * `fresh` skips the cache: a write has to read the current messages before
 * it appends to them, and a stale copy there would drop whatever arrived in
 * the meantime.
 */
export async function listConversations(
  { fresh = false }: { fresh?: boolean } = {}
): Promise<Conversation[]> {
  if (fresh) {
    invalidate(CACHE_KEY);
    return fetchConversations();
  }
  return cached(CACHE_KEY, TTL_MS, fetchConversations);
}

/**
 * The messages an elf has already sent when the thread is first opened.
 * Sleighla arrives mid-rant; everyone else leads with their one opener.
 */
function seedMessages(elfId: string): Message[] {
  const elf = candidateById(elfId);
  const lines = elfId === "sleighla" ? sleighlaOpeners : elf ? [elf.opener] : [];
  // Space them a couple of minutes apart, ending a little before now.
  const end = Date.now() - 60_000;
  const gap = 2 * 60_000;
  return lines.map((text, i) => ({
    id: newId(),
    from: "them" as const,
    text,
    at: new Date(end - (lines.length - 1 - i) * gap).toISOString(),
  }));
}

/** Fetch an elf's thread, creating it with their opening messages if new. */
export async function getOrCreateConversation(
  elfId: string,
  { fresh = false }: { fresh?: boolean } = {}
): Promise<Conversation> {
  const existing = (await listConversations({ fresh })).filter(
    (c) => c.elfId === elfId
  );
  if (existing.length > 0) {
    // If a double-open ever raced and made two, keep the oldest.
    return existing.sort((a, b) =>
      a.conversationId.localeCompare(b.conversationId, undefined, {
        numeric: true,
      })
    )[0];
  }

  const created = await call<Conversation>("", {
    method: "POST",
    body: JSON.stringify({
      elfId,
      conversation: seedMessages(elfId),
      updatedAt: new Date().toISOString(),
    }),
  });
  invalidate(CACHE_KEY);
  return created;
}

/**
 * Append one message and return the updated thread.
 * `from` is "me" for Skeeter and "them" for the elf — the admin screen
 * replies as the elf, which is the whole point of it.
 */
export async function appendMessage(
  elfId: string,
  text: string,
  from: Message["from"] = "me"
): Promise<Conversation> {
  // Fresh: this read becomes the new message list, so it must be current.
  const convo = await getOrCreateConversation(elfId, { fresh: true });
  const message: Message = {
    id: newId(),
    from,
    text,
    at: new Date().toISOString(),
  };
  const updatedAt = new Date().toISOString();

  const updated = await call<Conversation>(`/${convo.conversationId}`, {
    method: "PUT",
    body: JSON.stringify({
      conversation: [...(convo.conversation ?? []), message],
      updatedAt,
    }),
  });
  invalidate(CACHE_KEY);
  return updated;
}
