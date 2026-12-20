# Elf Match

The North Pole's #1 dating app. Skeeter is already logged in.

```bash
pnpm install
pnpm dev
```

Then open http://localhost:4729

> **Do not run `pnpm build` while `pnpm dev` is running.** They share
> `.next/`, and the build pulls it out from under the dev server — every page
> then 500s with `ENOENT: ... routes-manifest.json`. Stop dev first, and if it
> has already happened, `rm -rf .next` and start dev again.

## Screens

| Route | What it is |
| --- | --- |
| `/` | Home — Skeeter's card and the big **Find Matches** button |
| `/swipe` | The deck. Drag the card, or use the ✕ / ♥ buttons. |
| `/matches` | Everyone who matched, with the last message |
| `/chat/[id]` | Conversation. Hit Send with an empty box and Skeeter talks for himself. |
| `/profile` | Skeeter's full profile |
| `/elf/[id]` | Any elf's profile. `/elf/sleighla` is the filled-in one. |

## Where things are stored

Three different places, on purpose:

- **Likes** are stored remotely through MockAPI, so Skeeter's matches follow
  him from the tablet to a laptop and back.
- **Conversations** are stored remotely too, for the same reason.
- **Passes** are per-device, in `localStorage` under `elfmatch.passed.v1`.
  They only keep an elf out of the way for the rest of the lap; nothing else
  reads them.

"Start over" clears both. Nothing is seeded — a fresh app has no matches at
all, and the messages screen is bare until Skeeter swipes right on someone.

### The deck never runs out

Swipe past everyone and the passes are forgotten and the deck deals again
from the top, so there is always another elf. A **match** leaves the deck for
good; only passes come round. If Skeeter ever matched with all 76 he would
finally see the empty screen, which is the one way to reach it.

### Caching

The admin thread polls, and MockAPI is somebody else's free service, so the
server keeps a small cache in front of it — see [`lib/cache.ts`](lib/cache.ts).
Reads inside the window are free, and simultaneous reads of the same thing
share one request upstream: eight at once go out as one. Writes drop the
cached copy, so a sent message appears immediately rather than at the end of
the window.

| What | Window |
| --- | --- |
| Conversations | 4s — just under the admin poll, so most polls cost nothing |
| Likes | 15s — who he fancies changes slowly |

The admin thread also stops polling when its tab is hidden and catches up
when you come back, so a phone left on that screen is not quietly working
through the day.

The browser never calls MockAPI directly. It goes through this app's own
routes, so the upstream URL stays on the server and lives in one place:

| Route | What it does |
| --- | --- |
| `GET /api/conversations` | Every thread, for the matches list |
| `GET /api/conversations/[elfId]` | Open a thread, creating it with her opening messages if it is new |
| `POST /api/conversations/[elfId]` | Send one message — `{ "text": "dude", "from": "me" }`. `from` is `"me"` (Skeeter) or `"them"` (the elf); it defaults to `"me"`. |
| `GET /api/liked` | Who Skeeter has liked, most recent first — `{ "liked": ["sleighla"] }` |
| `POST /api/liked` | Like an elf — `{ "elf": "tinselle" }` |
| `DELETE /api/liked?elf=tinselle` | Unlike her |
| `DELETE /api/liked` | Start over — every match gone |

One MockAPI record per elf. MockAPI names the id field `conversationId`, and
its resource already had a `conversation` array, so that is where the messages
go:

```json
{
  "conversationId": "1",
  "elfId": "sleighla",
  "conversation": [
    { "id": "k3f9x2qp", "from": "them", "text": "yooo 👑", "at": "2026-12-20T05:02:00.000Z" },
    { "id": "b7m1z4ld", "from": "me",   "text": "dude",    "at": "2026-12-20T05:11:00.000Z" }
  ],
  "updatedAt": "2026-12-20T05:11:00.000Z"
}
```

The likes resource is a flat array, one row per liked elf. `id` is MockAPI's;
`elf` is the candidate id from [`lib/data.ts`](lib/data.ts). Skeeter is the
only user, so there is no owner field:

```json
[
  { "id": "1", "elf": "sleighla" },
  { "id": "2", "elf": "tinselle" }
]
```

An empty array means he has no matches yet.

Times are stored as ISO 8601 and formatted in the browser, so they read in
whatever timezone you are in. Set `MOCKAPI_BASE_URL` to point somewhere else;
see [`.env.example`](.env.example).

## Admin

`/admin/messages` is the grown-up side. It lists every conversation, newest
first, flags any whose last message came from Skeeter as **needs a reply**,
and lets you open one and write back **as that elf** — which is the point of
it. There is a toggle to send as Skeeter instead.

The thread view polls every 5 seconds, so a message sent from the tablet turns
up while you are looking at it. Untick **Auto-refresh** to stop that.

Who you can write as comes from the likes: an elf Skeeter has matched with is
listed at the bottom if nothing has been said yet, and opening her starts the
conversation with her opening line. Anyone he swiped past is not there, and
typing her URL in by hand gives a 404 rather than conjuring a thread.

Sleighla is the exception — you can always write as her, matched or not, so
she can nudge him before he has swiped. A thread that already exists stays
readable even if he later unlikes someone.

The admin screens skip the app's phone chrome — see the `/admin` branch in
[`components/Shell.tsx`](components/Shell.tsx).

> **No password.** Anyone who knows the URL can read and write these messages.
> Fine on localhost; think about it before sharing a deployed link.

To answer the chats on a schedule instead of by hand, see
[`REPLYING.md`](REPLYING.md) — a runbook for an unattended job that finds the
elves waiting on a reply and writes back as them. It leaves Sleighla alone.

## Sleighla

She is the seventh card in the swipe deck — far enough in to feel like a find,
close enough that nobody gives up before reaching her. She is a normal swipe,
not a free match. Swipe right and her nine messages are
already waiting, as though she had been typing for a while; swipe left and she
is gone like anyone else.

Her thread is created on that first open by `seedMessages` in
[`lib/conversations.ts`](lib/conversations.ts) from `sleighlaOpeners` in
[`lib/data.ts`](lib/data.ts). Her place in the deck is `SLEIGHLA_PLACE` in the
same file; the deck order itself is the `deck` export. She is also the one elf
you can always write as from the admin screen, matched or not.

Her photos are real and live in `public/sleighla/`; she is the one candidate
with a `gallery`, which is what `/elf/sleighla` shows.

Tap the header in her chat to open her profile.

## The candidate photos

The 75 female elves live in [`lib/data.ts`](lib/data.ts) as `candidates`, each
pointing at `/candidates/<id>.webp`, where `<id>` is her name in lowercase
(`tinselle.webp`, `jinglene.webp`, ...).

The sources were 1122x1402 PNGs totalling 191 MB, which is far too much to
commit or deploy. They were converted with:

```bash
cwebp -q 78 "<source>.png" -o public/candidates/<id>.webp
```

That lands around 160 KB each, roughly 13 MB for all 75, at full resolution so
the tap-to-enlarge lightbox still looks sharp. To add another elf, convert her
the same way and add an entry to `candidates`.

Portrait, roughly 4:5 or taller, is what the card is built for.

## Installing it on a device

Elf Match is installable, so it goes on the home screen and opens full screen
with no address bar and no tabs — a browser, but it does not look like one.

**On Android:** open it in Chrome and take **Install app** from the ⋮ menu.

**On iPad or iPhone:** open it in Safari, tap Share, then **Add to Home
Screen**. It has to be Safari; Chrome on iOS cannot install it.

That needs two things, both already here:

- [`app/manifest.ts`](app/manifest.ts) — name, icons, and `display:
  "standalone"`, which is the field that drops the browser chrome. Next serves
  it at `/manifest.webmanifest`, and gives the icon a long-press menu for Swipe
  and Matches. It sets no `orientation`, so the app rotates with the device.
- [`app/layout.tsx`](app/layout.tsx) — the manifest link and the apple tags.
  iOS ignores the manifest, so `apple-mobile-web-app-capable` is what makes it
  open full screen there; Next only emits the standardised name, so that one is
  set by hand.

There is deliberately no service worker. Chrome stopped requiring one to
install, and the app talks to MockAPI for every like and message, so it needs
the network anyway — a cache would only risk showing a stale thread.

### The icon

[`public/icons/icon.svg`](public/icons/icon.svg) is the source: a heart in an
elf hat, in the app's own red, green and gold. The PNGs beside it came from it
with `qlmanage -t -s 1024 -o . icon.svg` and `sips -z <size> <size>`. The
`-maskable` pair is the same drawing shrunk into the middle 80%, because
Android crops the icon to the launcher's shape and would otherwise trim the
bell off the hat.

## Log out

The log out button throws on purpose — it renders the 500 screen in
[`app/error.tsx`](app/error.tsx). Skeeter cannot leave.
