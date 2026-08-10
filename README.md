# PUSSLE

A picture slide puzzle. Upload any image, slice it into a slide puzzle, and reconstruct it one move at a time. Classic 15-puzzle mechanics with a deadpan, spec-sheet interface.

Built with React, TypeScript, Vite, Tailwind CSS, Zustand, and Zod. All image processing happens on-device — nothing is uploaded anywhere.

## Pages

| Route      | Purpose                                                   |
| ---------- | --------------------------------------------------------- |
| `/`        | The puzzle — pick a source image, pick grid density, solve |
| `/scores`  | High scores — best solves recorded on this device         |
| `*`        | 404 — invalid routes land here                            |

## Puzzle mechanics

- Pieces slide only into the single empty gap (bottom-right by default).
- Shuffles are guaranteed solvable: `createSolvableShuffle` respects inversion parity — `isSolvable` uses `inversions % 2 === 0` for odd grids and `(inversions + blankRowFromBottom) % 2 === 1` for even grids.
- Images are cover-cropped to a square, then sliced into `gridSize² − 1` pieces (no piece for the gap).
- Difficulty: easy 3×3 (8 pieces), medium 4×4 (15 pieces), hard 5×5 (24 pieces).
- Arrow keys are supported; the source image stays visible in the reference panel below the board.
- Solves are recorded to `localStorage` (`pussle:scores:v1`) and ranked by moves, with elapsed time as the tiebreaker.

## OG images

Each page has its own share image, served from `public/og/`:

- `public/og/game.webp` — the puzzle
- `public/og/scores.webp` — high scores
- `public/og/404.webp` — not found

The meta tags point at absolute URLs under `https://pussle.vercel.app/og/`, and `src/lib/pageMeta.ts` swaps `og:image` / `og:title` / `og:description` per route. Update `SITE_URL` there if the domain changes.

## Development

```bash
pnpm install
pnpm dev        # local dev server
pnpm typecheck  # tsc --noEmit
pnpm lint       # eslint
pnpm build      # typecheck + production build to dist/
pnpm preview    # serve the production build locally
```

Requires Node 18+.

## Deployment

The app is a static SPA, built for Vercel:

```bash
vercel --prod
```

`vercel.json` configures the SPA fallback rewrite (`/(.*)` → `/index.html`), long-lived cache headers for hashed assets, daily caching for the OG images, and basic security headers.

## Project structure

```
public/            static assets — favicon, robots.txt, og images
src/
  components/
    game/          board, cells, uploader, difficulty, stats, win modal
    layout/        site header + footer
    ui/            button, badge
  hooks/           useTimer
  lib/             puzzle math, image slicing, validation, scores, page meta
  pages/           Game, HighScores, NotFound
  stores/          zustand puzzle store
  types/           shared types
index.html         meta tags, fonts, entry point
vercel.json        rewrite + headers
```
