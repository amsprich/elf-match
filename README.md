# Elf Match

The North Pole's #1 dating app. Skeeter Tinseltoe is already logged in.

```bash
pnpm install
pnpm dev
```

Then open http://localhost:4729

## Screens

| Route | What it is |
| --- | --- |
| `/` | Home — Skeeter's card and the big **Find Matches** button |
| `/swipe` | The deck. Drag the card, or use the ✕ / ♥ buttons. |
| `/matches` | Everyone who matched, with the last message |
| `/chat/[id]` | Conversation. Hit Send with an empty box and Skeeter talks for himself. |
| `/profile` | Skeeter's full profile |

Likes, passes and messages live in `localStorage` under `elfmatch.state.v1`.
"Start over" on the empty deck clears them.

## Dropping in the female elf photos

Each candidate in [`lib/data.ts`](lib/data.ts) points at `/candidates/<id>.png`
with an SVG placeholder as the fallback. As soon as a real PNG exists at that
path it is used — no code change needed.

Drop files into `public/candidates/` named:

```
tinsel.png  noelle.png  pepper.png  holly.png     garland.png
clementine.png  winnie.png  bells.png  juniper.png  marzi.png
```

Portrait, roughly 4:5 or taller, is what the card is built for.

## Log out

The log out button throws on purpose — it renders the 500 screen in
[`app/error.tsx`](app/error.tsx). Skeeter cannot leave.

Regenerate the placeholders after editing the roster:

```bash
node scripts/generate-placeholders.mjs
```
