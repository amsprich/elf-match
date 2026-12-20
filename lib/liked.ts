/**
 * Who Skeeter has liked, backed by MockAPI.
 *
 * The /liked resource is a flat array, one row per liked elf:
 *
 *   [
 *     { "id": "1", "elf": "sleighla" },
 *     { "id": "2", "elf": "tinselle" }
 *   ]
 *
 * `id` is assigned by MockAPI; `elf` is the candidate id from lib/data.ts.
 * Skeeter is the only user, so he is implied — there is no owner field.
 *
 * Nothing is seeded: an empty array means Skeeter has no matches yet.
 *
 * Passes are NOT stored here. They stay in this browser (see MatchStore),
 * because an elf Skeeter swiped past only needs to stay out of his deck on
 * the tablet he swiped on. Likes travel, so the matches list is the same
 * wherever he opens it.
 *
 * Server-side only — the browser talks to /api/liked instead.
 */

import { cached, invalidate } from "@/lib/cache";

export type LikedRow = {
  id: string;
  elf: string;
};

/**
 * Sleighla is special, but she is not a free match: Skeeter still has to
 * swipe right on her, same as anyone else. She is simply first in the deck,
 * and her side of the conversation is already waiting when he does.
 */
export const ALWAYS_MESSAGEABLE = "sleighla";

const BASE =
  process.env.MOCKAPI_BASE_URL ??
  "https://6b277a7015c95b15f61043cb.mockapi.io";

const ENDPOINT = `${BASE}/liked`;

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

const CACHE_KEY = "liked";

/** Who he fancies changes slowly, so this can sit longer than the threads. */
const TTL_MS = 15_000;

async function fetchRows(): Promise<LikedRow[]> {
  try {
    const all = await call<LikedRow[]>("");
    return Array.isArray(all) ? all.filter((r) => r && r.elf) : [];
  } catch {
    return [];
  }
}

/**
 * Every row, newest id last.
 *
 * `fresh` skips the cache, for the writes that check what is already there
 * before adding or deleting.
 */
export async function listRows(
  { fresh = false }: { fresh?: boolean } = {}
): Promise<LikedRow[]> {
  if (fresh) {
    invalidate(CACHE_KEY);
    return fetchRows();
  }
  return cached(CACHE_KEY, TTL_MS, fetchRows);
}

/**
 * The elf ids Skeeter has liked, most recent first.
 *
 * An empty resource means an empty list — a fresh app has no matches at all
 * and the messages screen is bare until he swipes right on someone.
 */
export async function listLiked(): Promise<string[]> {
  const rows = await listRows();
  return rows
    .slice()
    .sort((a, b) => b.id.localeCompare(a.id, undefined, { numeric: true }))
    .map((r) => r.elf);
}

/** Like an elf. Liking one twice is a no-op rather than a second row. */
export async function addLike(elfId: string): Promise<void> {
  const rows = await listRows({ fresh: true });
  if (rows.some((r) => r.elf === elfId)) return;
  await call<LikedRow>("", {
    method: "POST",
    body: JSON.stringify({ elf: elfId }),
  });
  invalidate(CACHE_KEY);
}

/** Unlike an elf, clearing any duplicate rows for her at the same time. */
export async function removeLike(elfId: string): Promise<void> {
  const rows = (await listRows({ fresh: true })).filter((r) => r.elf === elfId);
  await Promise.all(
    rows.map((r) =>
      call<unknown>(`/${r.id}`, { method: "DELETE" }).catch(() => {
        /* already gone */
      })
    )
  );
  invalidate(CACHE_KEY);
}

/** Start over: drop every row, matches and all. */
export async function resetLiked(): Promise<string[]> {
  const rows = await listRows({ fresh: true });
  await Promise.all(
    rows.map((r) =>
      call<unknown>(`/${r.id}`, { method: "DELETE" }).catch(() => {
        /* already gone */
      })
    )
  );
  invalidate(CACHE_KEY);
  return [];
}

/**
 * Who the admin screen is allowed to write as.
 *
 * That is everyone Skeeter has liked — an elf he swiped past has no reason to
 * turn up in his messages — plus Sleighla, who is always there whether he
 * liked her or not. She messaged him first, so she can always message again.
 */
export async function listMessageable(): Promise<string[]> {
  const liked = await listLiked();
  return liked.includes(ALWAYS_MESSAGEABLE)
    ? liked
    : [...liked, ALWAYS_MESSAGEABLE];
}
