# Chronicular

[Light mode](docs/landing.png) · [Dark mode](docs/night.png) · [A round in progress](docs/game.png) · [Desktop result](docs/result.png) · [Phone result](docs/result-mobile.png) · [Regular figures](docs/figures.png) · [Holiday figures](docs/holiday-figures.png)

A daily pixel art game built with Next.js, TypeScript and CSS modules. Put seven people in order of birth, from earliest to latest. The first drop starts the timeline. Each subsequent person belongs before, between or after the people already standing on it.

Use a mouse or touch to drag from the throne. Tap a plus sign to place the current figure directly, or use Tab and Enter. Press Escape or drop away from the timeline to cancel a drag.

Take as long as you like to place the first person. Each subsequent turn starts with 30 seconds. Every wrong guess costs 5 points and turns that spot into a grey × until you place the person. A perfect game takes seven guesses and scores 100 points.

Starting with the 28 December 2026 puzzle, reaching zero costs 5 points once and starts overtime. Keep trying without a timer. Misses still cost 5 points each. Only a correct placement advances the round. Earlier puzzles automatically placed a figure at zero.

The first visit opens an [illustrated guide](docs/how-to-play.png). Players with a saved result skip it. The browser records the first visit in `chronicular:instructions:v1`.

Use the question mark at the top right to reopen the guide and the button beside it to switch between daylight and night. The timer pauses while you read the rules or return to the title screen. The same seven people appear in the same sequence for everyone that day.

Open **Menu** on the title or results screen for your collection, statistics and sound effects. During play, the speaker replaces the menu so you can mute or unmute with one tap. Sound starts off. The browser remembers your theme and sound choices between visits.

A correct placement sends a ripple across the water and the castle flag celebrates a finished timeline. Both effects respect reduced motion. Score 100 to turn all seven progress diamonds gold.

When you place a figure correctly, their gesture plays once and holds its [final pose](docs/placement-poses.png). Select the figure on the results screen to replay the gesture in their profile. Reduced motion keeps the standing sprite in both views.

## One game a day

Seven new people arrive at midnight in London. The game uses the `Europe/London` calendar, so the two clock-change days last 23 and 25 hours. Open tabs close the old puzzle at midnight, even during a turn. If the next draw cannot load, the game retries on reconnection and every minute.

Going home keeps an unfinished round in memory. Refreshing clears it. Finishing saves the London date, the totals and per-turn details for guesses, overtime and legacy timeouts, and a random daily ID in one local storage entry called `chronicular:completion:v1`. Other tabs on the same origin pick up the result too.

On reload, a check before the first paint skips the title and starts loading the seven standing figures. The score, timeline and countdown appear together once the images and fonts are ready, with a timeout for stalled downloads. The chart can follow if the score service is slow.

This limit applies to one browser profile. Clearing site data or using another browser allows another play. When storage is blocked, the lock lasts until the tab reloads.

## Collection

Choose **Menu → Collection** to browse your portraits. Finish a puzzle to unlock all seven people. The collection lists portraits alphabetically by display name, followed by silhouettes. Tap a portrait to replay its gesture and revisit its lifespan and three facts. A green square in the results earns a gold star. Once earned, a star survives later appearances.

Use A–Z to filter by the first letter of a display name, or search any part of a name with or without accents. **All** clears the filter. Use the arrow keys to move between portraits and Home or End to jump to the first or last match.

Opening the collection fetches a small name index for each year with missing labels from `GET /api/collection/index?year=YYYY`. The dialog measures its grid and decodes the visible portraits before opening. Once open, the grid renders only the visible rows and a 64-pixel buffer. Only tapping a portrait loads its full profile and gesture. Today's puzzle already holds its seven profiles.

The browser saves just the seven IDs and first-try stars for each completed date in `chronicular:collection:v1`. Older saves shrink automatically, preserving unlocks and stars. When only scores remain, the collection requests `GET /api/collection?date=YYYY-MM-DD` for up to four missing London days at a time. Add `&id=...` to request one profile. Both endpoints limit scheduled line-ups to past London dates. Scores and stars stay on the device. Old results without turn details can confirm stars only for perfect games. With storage blocked, new portraits last until the tab reloads.

The collection total includes the reusable draw and every scheduled puzzle. Run `npm run sprites` after changing the roster to refresh both the gallery and the collection name index. Retired artwork stays in the gallery.

## Daily scores

Choose **Menu → Statistics** to see your average score, current streak, best streak and past scores out of 100, newest first. Every completed puzzle counts, including zero scores and timeouts. The average rounds to the nearest point. Your streak continues until you miss a full London day.

The browser keeps one date and score per completed day in `chronicular:history:v1`, starting with the last result it already has. With storage blocked, new scores last until you close or refresh the tab.

The results screen shows first tries, misses and overtime turns alongside your daily rank. When two people were born within three years of each other, the game highlights the closest pair. Select a person on the completed timeline to see their clues and lifespan. The dialog shows just the birth year when no death year is recorded. The timeline always shows birth years only.

**First guesses** shows how many players guessed, the percentage who chose correctly and the most popular incorrect spot on that turn. Each percentage uses only recorded guesses for that person. The opening figure has no choice. A turn with no guess contributes nothing. The first position selected in overtime counts as a guess if the player hadn't picked one yet. A star still requires a correct first try before overtime.

**Toughest today** identifies the lowest success rate among people with at least two recorded guesses and at least one miss. Tied profiles share the label. The result card links to one of them, favouring a person you placed on your first try. Profiles also highlight the toughest person you got right on your first try.

Each bar covers one possible score from 0 to 100 in steps of five. Gold marks your score. Hover, tap or use the arrow keys to see how many results landed on a score. Tied scores share the same rank. See the [desktop](docs/result.png) and [phone](docs/result-mobile.png) previews.

**Share Results** copies the puzzle date, seven squares in play order, your score and a link to [Chronicular](https://chronicular.com). Green means one guess, yellow two, orange three, red four or more and white a turn that reached zero. Older saves share a short summary in place of the squares. If clipboard access is blocked, the game selects the text for manual copying.

The game contacts the score service only when you open a completed puzzle. It sends the date, scored attempts, automatic placements, daily ID and, when recorded, the first gap selected on each of the six turns with a choice. Each overtime counts as one extra attempt for the score service. The browser keeps the full turn history local. The Worker calculates the score using the same rules as the game. D1 counts a given ID once per day, even across retries and reloads. Reopening the results refreshes the graph and first guesses. If the request fails, the timeline, score, collection and countdown remain available and you can retry.

The Worker uses the London date to select today's counts. GET returns the 21 score counts. POST also returns 27 first-guess counts grouped by turn and gap. D1 keeps only aggregate gap counts. Individual choices are never stored in D1. D1 records the UTC insertion time in `created_at` on both submissions and daily score totals. Further results in a score bucket leave its original timestamp intact. A scheduled job at 00:05 UTC removes previous days’ submission IDs and individual scores. IP addresses are used for request limits and are never written to D1. As with the one-game rule, someone who clears their browser storage can submit again.

## Daily puzzle JSON

`GET /api/puzzle` returns the same JSON object that starts the game. Its `date` is the London calendar date. Its `lineup` contains seven people in play order. See [the complete 24 December puzzle](src/data/puzzles/2026-12-24.json).

| Field on each person | Meaning |
| --- | --- |
| `id` | Permanent [catalogue ID](#growing-the-catalogue), such as `joan-of-arc` |
| `name` | Display name shown to players |
| `yearOfBirth` | Integer birth year, negative for BCE. Add `"approximate": true` for an estimate |
| `yearOfDeath` | Optional integer year of death, negative for BCE. Omit for living people or unknown dates |
| `deathQualifier` | Use `"approximate"` for an estimated date or `"presumed"` for a presumed death. Omit for confirmed dates |
| `facts` | Three date-free clues in order of work, impact and a surprising detail related to their work |
| `sprites.seated` | Path from the site root to the figure on the throne |
| `sprites.standing` | Path for dragging and the timeline |
| `sprites.placement` | Optional path to the [16-frame WebP strip](docs/artwork.md#placement-animations) for a correct placement and the facts dialog |

The [Christmas Day puzzle](src/data/puzzles/2026-12-25.json) opens with Jesus. [Boxing Day](src/data/puzzles/2026-12-26.json) starts with Winston Churchill, [27 December](src/data/puzzles/2026-12-27.json) with Joan of Arc and [28 December](src/data/puzzles/2026-12-28.json) with Muhammad Ali. [29 December](src/data/puzzles/2026-12-29.json) opens with Freddie Mercury and Elizabeth II. [30 December](src/data/puzzles/2026-12-30.json) opens with Bob Marley and Empress Joséphine. The seven Caribbean figures span about 190 birth years. Their [sources](docs/clues.md) cover birth dates and clues.

[New Year’s Eve](src/data/puzzles/2026-12-31.json) opens with Elvis Presley. All seven [American figures](docs/clues.md#31-december) were born between 1875 and 1990.

[1 January](src/data/puzzles/2027-01-01.json) opens with Ronaldo Nazário and ends with Eva Perón. The [seven South American figures](docs/clues.md#1-january) were born between 1915 and 1976.

The [2 January Renaissance round](src/data/puzzles/2027-01-02.json) opens with Michelangelo. [Catherine of Aragon](docs/clues.md#2-january) closes the round between Martin Luther and Nostradamus, just two years after Luther.

The [3 January Asian history round](src/data/puzzles/2027-01-03.json) opens with Mao Zedong. The [seven figures](docs/clues.md#3-january) were born between 1890 and 1997. The final turn puts Ho Chi Minh just three years before Mao.

The [4 January round](src/data/puzzles/2027-01-04.json) features [seven women](docs/clues.md#4-january) born between 1954 and 2003. Princess Diana opens the round. On the final turn, Michelle Obama fits between Whitney Houston and J.K. Rowling, a year apart on either side.

To prepare a particular day, run `npm run puzzle:new -- 2027-01-05`. This saves the automatic draw to `src/data/puzzles/2027-01-05.json` and refuses to overwrite an existing file. Edit the records or reorder the array, run `npm run sprites` to refresh the indexes, then run `npm test` to check the data and sprite files. Keep birth years distinct and avoid repeating people on adjacent days.

The server imports dated files in play order so they travel with the Cloudflare deployment. Other dates get an automatic draw in the same format. You can add a one-off person directly in a daily file with both PNGs in `public/art/figures/`. To include that person in future automatic draws too, add them to [the reusable catalogue](src/data/figures.json).

## Run locally

Use Node.js 24. With nvm installed, run the following commands in the repository.

```sh
nvm use
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). The development command starts Next.js and a local copy of the scores Worker on port 8787. It automatically applies the migrations to local D1. No Cloudflare login is needed for local play. With Next.js already running, start just the local Worker with `npm run scores:dev`.

## Deploy the scores Worker

The [Worker configuration](worker/wrangler.jsonc) targets the separate `chronicular-scores` service and database. After signing in to the owning Cloudflare account with Wrangler, apply any pending migrations before deploying the Worker.

```sh
npm run scores:migrate
npm run scores:deploy
```

These commands leave the main Next.js deployment unchanged. To check the live counts without submitting a score, open [the read-only view of today’s scores](https://chronicular-scores.chrismphilp.workers.dev/scores). The hosted Worker accepts browser requests from `https://chronicular.com` and `https://www.chronicular.com`. To use a different public endpoint, set `SCORES_URL` on the Next.js server and configure the Worker’s allowed origins. This URL is visible to the browser.

## Linting

| Command | When to use it |
| --- | --- |
| `npm run lint:fast` | Run Oxlint while editing. Append a path to check a single file or folder, for example `npm run lint:fast -- src/game`. |
| `npm run lint` | Run the full check before committing. It includes the remaining Next.js, accessibility and formatting rules from ESLint. |
| `npm run lint:fix` | Apply automatic fixes. Review the diff and run the full check again. |

[Oxlint](.oxlintrc.json) checks braces, the 500-line limit, one component per file, type imports and circular dependencies. It rejects ternaries and flags unexplained numbers in the app and scores Worker. Test fixtures can use literal values.

[ESLint](eslint.config.mjs) reads the Oxlint configuration to skip duplicate checks. It enforces two-space indentation, multiline braces and spacing between logical blocks. Its local cache uses file contents, so unchanged files can be skipped on subsequent runs.

[GitHub Actions](.github/workflows/lint.yml) runs the full lint check and unit tests, including the catalogue checks, on pull requests and pushes to `master`.

## Verify

```sh
npm run lint
npm run typecheck
npm test
npx playwright install chromium webkit
npm run test:e2e
```

The browser suite builds the production app and launches it on port 3185 with an isolated local scores Worker on port 8788. It tests full rounds with mouse drags in Chromium at desktop and phone sizes, taps in mobile WebKit, and a touch drag using Chromium’s touch input protocol. It also checks the sprite requests and confirms that switching themes and starting a game share a single harbour download. See the [local Lighthouse measurements](docs/performance.md) for the loading checks.

## Code map

| Location | Responsibility |
| --- | --- |
| `src/data/figures.json` | Automatic draw catalogue of people, dates and [clues](docs/clues.md) |
| `src/game/figures.ts` | Validates catalogue profiles and resolves sprite paths on the server |
| `src/data/puzzles/` | Hand-picked days, one JSON file per date |
| `src/data/collection.json`, `src/app/api/collection/` | Generated name index and lookups for past portraits |
| `src/collection/library.ts`, `storage.ts` | Collecting portraits, first-try stars and compact local saves |
| `src/collection/api.ts`, `restore.ts` | Profile requests, name indexes and restoring past puzzles |
| `src/collection/Collection.tsx`, `gridLayout.ts`, `useCollectionGrid.ts` | Collection dialog, virtual scrolling and keyboard navigation |
| `src/game/schedule.ts`, `src/game/parsePuzzle.ts` | Resolve and validate the current puzzle |
| `src/game/rounds.ts`, `src/game/draw.ts` | Alternating pools and automatic draws |
| `src/game/london.ts`, `src/game/useMidnightCountdown.ts` | London dates, midnight and time until the next draw |
| `src/storageKey.ts` | Shared keys for browser storage |
| `src/game/completion.ts` | Local results, submission IDs and cross-tab updates |
| `src/game/history.ts` | Personal daily scores, averages and streaks |
| `src/game/score.ts`, `src/game/validateScore.ts` | Shared scoring and validation of saved and submitted results |
| `src/scores/` | Score submission, request state, distribution and ranking |
| `worker/` | Cloudflare HTTP endpoints, receipt cleanup and D1 migrations |
| `src/game/dates.ts` | Calendar dates, birth years and dates in the figure dialog |
| `src/game/puzzle.ts` | Puzzle type and scoring parameters |
| `src/game/state.ts` | Game state, action types and placement feedback |
| `src/game/reducer.ts`, `src/game/turn.ts` | Screen transitions, saved results, deadlines and guesses |
| `src/game/timeline.ts` | Birth order and correct positions for play and results |
| `src/game/useGame.ts` | Round lifecycle |
| `src/game/clock.ts`, `src/game/useCountdown.ts` | Turn deadlines, pause and resume, countdown display |
| `src/game/rollover.ts`, `src/app/api/puzzle/route.ts` | Replacing the puzzle at midnight and after a tab wakes |
| `src/drag/` | Pointer capture, hit testing and frame updates |
| `src/landing/`, `src/play/` | Title screen, timeline, turns and results |
| `src/ui/`, `src/art/` | Shared controls, background and sprites |

## Growing the catalogue

Open the [sprite library](docs/sprites/index.html) locally to search the full cast, compare standing and seated poses and replay available animations. The [artwork guide](docs/artwork.md#sprite-library) covers reuse and export.

Give each person one permanent ID in lower case with hyphens between words. Use a full name such as `leonardo-da-vinci`. Add a title, place or other distinguishing detail for namesakes, as in `elizabeth-i-of-england` and `elizabeth-ii-of-the-united-kingdom`. Leave birth years out of IDs to avoid giving away answers.

Reuse the same ID across puzzles, even when you change the clues. Players’ collections and stars depend on it. The [original short IDs](src/data/legacy-ids.json) let the game read older saves and keep the existing sprite URLs. New figures use their permanent ID for filenames and need no entry in that file.

Automatic draws alternate between the 11 people born in the 1800s and the 12 from other eras. This keeps the harder rounds in rotation and changes all seven people on consecutive dates. People can return on later days. The featured 24 December 2026 line-up spans just 69 birth years.

The server builds the pools once and reads seven entries per draw. It sends those records with the page and renders the fixed title illustration. The browser loads at most 21 distinct sprite files per fresh page load, covering seven title poses and both poses for each person in the round. During play, it preloads the current figure’s animation when they reach the throne. An open tab requests another draw only after the London date changes.

To add a figure to the automatic draw, append an entry to `src/data/figures.json` using the permanent ID as the key. Keep the order of existing entries because the draw uses their positions. Write three short clues in the order of work, impact and a surprising detail related to their work. Use a negative year for BCE, set `approximate` for estimates and avoid duplicate birth years.

Add `{id}-seated.png`, `{id}-standing.png` and `{id}-placement.webp` to `public/art/figures/`. Run `npm run sprites` to refresh the gallery and collection index, then `npm test` to catch duplicate keys, conflicting identities and missing artwork. Publish roster changes at London midnight so that the same line-up is available when a player reopens a completed puzzle.

The [artwork notes](docs/artwork.md) describe the landscape layers and include the prompts for the character sheets. Historical references for approximate dates include [Cleopatra](https://www.worldhistory.org/Cleopatra_VII/), [Genghis Khan](https://artsandculture.google.com/story/mQUxDh8p8iesaw) and [Joan of Arc](https://forteressechinon.fr/en/discover-fortress/its-great-characters/joan-of-arc).

## Birth years for the featured round

<details>
<summary>Show dates and sources</summary>

| Figure | Birth year | Reference |
| --- | ---: | --- |
| Florence Nightingale | 1820 | [Florence Nightingale Museum](https://www.florence-nightingale.co.uk/florence-nightingale-timeline/) |
| Louis Pasteur | 1822 | [Institut Pasteur](https://www.pasteur.fr/en/whats-new/latest-news/news/2022-bicentenary-louis-pasteurs-birth) |
| Nikola Tesla | 1856 | [Nikola Tesla Museum](https://tesla-museum.org/en/extraordinary-world/birthplace/) |
| Henry Ford | 1863 | [Ford Motor Company](https://corporate.ford.com/corporate/corporate/articles/history/henry-ford-biography/) |
| Mahatma Gandhi | 1869 | [Sabarmati Ashram](https://dr.gandhiashramsabarmati.org/en/the-mahatma/life-chronology) |
| Winston Churchill | 1874 | [UK Government](https://www.gov.uk/government/history/past-prime-ministers/winston-churchill) |
| Adolf Hitler | 1889 | [United States Holocaust Memorial Museum](https://encyclopedia.ushmm.org/content/en/article/adolf-hitler) |

</details>
