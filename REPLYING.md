# Answering Skeeter's chats

A runbook for an unattended job that finds elves waiting on a reply and
writes back as them, in character.

**Sleighla is not yours.** Skip her thread entirely — she is the scripted
one, written by hand. Everything here applies to the other 75.

---

## The short version

1. `GET /api/conversations` — every thread.
2. Keep the ones where `elfId` is **not** `sleighla` **and** the last message
   has `"from": "me"` (that is Skeeter; he is waiting).
3. For each, write one reply in that elf's voice.
4. `POST /api/conversations/<elfId>` with `{"from": "them", "text": "..."}`.

If nothing matches in step 2, the job has no work. That is the normal case —
exit quietly rather than inventing something to say.

---

## Where to point it

Use the deployed app, not MockAPI directly:

```
https://<your-vercel-app>.vercel.app
```

The app's routes are the supported surface. They keep the upstream URL on the
server, validate what you send, and clear the server's cache on write so the
tablet sees the reply immediately. Writing to MockAPI behind the app's back
works, but you then own the record shape by hand and the cache will serve the
old thread for up to 4 seconds.

Set the base URL once:

```bash
APP=https://<your-vercel-app>.vercel.app
```

---

## Step 1 — find who is waiting

```bash
curl -s "$APP/api/conversations"
```

Returns an array of threads:

```json
[
  {
    "conversationId": "1",
    "elfId": "figgy",
    "conversation": [
      { "id": "k3f9x2qp", "from": "them", "text": "pick a number between 1 and 20", "at": "2026-12-20T07:14:00.000Z" },
      { "id": "b7m1z4ld", "from": "me",   "text": "dude like, 17 bro",             "at": "2026-12-20T07:31:00.000Z" }
    ],
    "updatedAt": "2026-12-20T07:31:00.000Z"
  }
]
```

- `from: "me"` is **Skeeter**.
- `from: "them"` is **the elf** — that is what the job writes.
- Messages are oldest first, so the last element is the newest.

A thread needs a reply when:

```
elfId !== "sleighla"  &&  conversation.at(-1)?.from === "me"
```

```bash
curl -s "$APP/api/conversations" | python3 -c '
import sys, json
for c in json.load(sys.stdin):
    msgs = c.get("conversation") or []
    if not msgs or c["elfId"] == "sleighla":
        continue
    if msgs[-1]["from"] == "me":
        print(c["elfId"])'
```

Anything whose last message is already `"them"` has been answered. Leave it:
a second unprompted message is how this starts to feel like a bot.

---

## Step 2 — work out who she is

Every elf is defined in [`lib/data.ts`](lib/data.ts) under `candidates`. Look
her up by `id` and read:

| Field | Use it for |
| --- | --- |
| `name` | who she is |
| `age`, `job` | what her days look like |
| `bio` | her voice — this is the strongest signal |
| `interests` | what she will happily bang on about |
| `opener` | the line she led with, and the register to match |

Her bio is written in her own voice, so copy its rhythm. Figgy owns more dice
than socks and will teach you a game with a ninety-page rulebook; Molassia
smells of reindeer and has made her peace with it; Mittens builds rockets that
go sideways into trees. Reply as that person, not as a generic elf.

---

## Step 3 — write the reply

Hard rules:

- **One message.** Not a burst.
- **Under 500 characters.** The route silently truncates past that, which
  will cut you off mid-word.
- **In her voice**, per her bio. Lowercase and loose is usually right; she is
  texting, not writing.
- **Kid-appropriate.** Children read this app. No romance beyond a crush, no
  innuendo, nothing about money changing hands, nothing frightening. If a
  line would need explaining to a nine-year-old, cut it.
- **React to what Skeeter actually said.** He talks like a lazy teenager —
  "dude", "like", "bro", video games, his nasty room, his millions. Answer
  the message in front of you.
- **Never reply as Skeeter.** `"from": "me"` is his and his alone. A job that
  writes as him is putting words in the kid's mouth.
- **Never touch Sleighla.**

She can tease him. He is nineteen, rich, and wants someone to tidy his room —
that is the joke, and the elves are allowed to be in on it.

---

## Step 4 — send it

```bash
curl -s -X POST "$APP/api/conversations/figgy" \
  -H 'Content-Type: application/json' \
  --data-binary @- <<'JSON'
{"from": "them", "text": "17!! ok that is a respectable number. most people say 7. you are already better than most people"}
JSON
```

Returns the whole updated thread. Message `id` and `at` are generated server
side — do not send them.

Responses:

| Code | Meaning |
| --- | --- |
| 200 | Sent. Body is the updated thread. |
| 400 | `text` was missing or blank. |
| 404 | No elf with that id. Check it against `lib/data.ts`. |
| 502 | MockAPI is unreachable. Leave it; try again next run. |

On 502, **stop and retry on the next run** rather than looping. The upstream
is a free service and the thread is still intact.

Pass the body with `--data-binary @-` and a heredoc as above, not `-F`, so
apostrophes and emoji survive intact.

---

## Scheduling

Every 15–30 minutes is plenty. A kid sends a message and an elf answers a
little later — which reads more like a real person than an instant reply
would.

The job is safe to run when there is nothing to do: it reads one endpoint,
finds no thread whose last message is Skeeter's, and exits.

One run should write **at most one message per elf**. If the same elf is
still showing as waiting on the next run, something failed — look at it
rather than sending twice.

---

## Checking it by hand

[`/admin/messages`](README.md#admin) lists every thread and flags the ones
with **needs a reply**, which is the same condition the job uses. Open one to
read it and write back yourself. Anything the job sends shows up there, and
anything you send by hand takes that elf out of the job's queue.
