# Chronicular

[Title screen](docs/landing.png) · [A round in progress](docs/game.png) · [All 16 figures](docs/figures.png)

A daily pixel art game built with Next.js, TypeScript and CSS modules. Put seven people in order of birth, from earliest to latest. The first drop starts the timeline. Each subsequent person belongs before, between or after the people already standing on it.

Use a mouse or touch to drag from the throne. Tap a plus sign to place the current figure directly, or use Tab and Enter. Press Escape or drop away from the timeline to cancel a drag.

Every round starts at 100 points. Each incorrect placement costs 5 points, down to zero. The final score appears after all seven figures are placed. A perfect game takes seven guesses. The same seven people appear in the same sequence for everyone that day. The title screen's illustration stays the same every day.

## Run locally

Use Node.js 24. With nvm installed, run the following commands in the repository.

```sh
nvm use
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). There are no environment variables, database setup or runtime image generation. A page refresh clears the round. Returning home via the hourglass keeps the current round in memory. The daily puzzle changes at midnight UTC and an active round can be finished across midnight.

## Verify

```sh
npm run lint
npm run typecheck
npm test
npx playwright install chromium webkit
npm run test:e2e
```

The browser suite builds the production app and launches it on port 3185. It uses Chromium and WebKit for full rounds and Chromium's touch input protocol for touch dragging.

## Code map

| Location | Responsibility |
| --- | --- |
| `src/game/figures.ts` | People, birth years and date formatting |
| `src/game/puzzle.ts` | Daily selection and scoring parameters |
| `src/game/state.ts` | Pure reducer, scoring and hints |
| `src/game/useGame.ts` | Round lifecycle and midnight rollover |
| `src/drag/` | Pointer capture, hit testing and frame updates |
| `src/landing/`, `src/play/` | Title screen, timeline, turns and results |
| `src/ui/`, `src/art/` | Shared controls, background and sprites |

To add a figure, add a `Person` enum member and corresponding catalogue entry. Use a negative year for BCE, set `approximate` for estimates and avoid duplicate birth years. Add `{id}-seated.png` and `{id}-standing.png` to `public/art/figures/`. Changing the roster changes the daily shuffle.

The [artwork notes](docs/artwork.md) describe the landscape layers and include the prompts for the character sheets. Historical references for approximate dates include [Cleopatra](https://www.worldhistory.org/Cleopatra_VII/), [Genghis Khan](https://artsandculture.google.com/story/mQUxDh8p8iesaw) and [Joan of Arc](https://forteressechinon.fr/en/discover-fortress/its-great-characters/joan-of-arc).
