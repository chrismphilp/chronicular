<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Chronicular sprite art

- Start with [Mandela, Jobs, Pelé and Elizabeth II](docs/sprite-reference.png). These are the approved examples for proportion, posture and softness in both poses. Look at the [original figures](docs/figures.png) for period clothing. Keep existing artwork unchanged unless the user asks to revise it.
- Draw each figure facing right in near profile on a 46-pixel-high grid. Compare the head, shoulders and hips with a reference of similar build. Allow room for the person's clothes, hair and beard. Keep faces plain and use only a few pixels for spectacles or a moustache.
- Preserve distinctive details when adjusting proportions. Check that a beard stands out from the collar and that lapels, ties and cuffs remain visible at phone size in both poses. The [31 December line-up](docs/american-lineup.png) shows how to vary the fit of a suit, jumper or dress.
- Give each person their own build and stance. Follow Mandela’s overlapping trousers, the narrow gap between Jobs’s ankles, Pelé’s calves or Elizabeth II’s close-set heels as appropriate. Let the knee flow into the shin. Keep shoes small and planted on the same baseline. Avoid abrupt steps, exaggerated taper and wide triangular gaps. Check the [before and after comparison](docs/american-sprite-comparison.png).
- Use broad areas of muted colour. Bring out the nearer leg with a slightly lighter shade and carry that distinction through the knees when seated. Keep hands compact and props close to the body.
- When reducing a large sheet, sample the colours across each grid cell before indexing the palette. Preserve a few intermediate tones at the hairline, cuffs and folds. Check for harsh outlines, bright highlights and overly square shoulders. Keep the game's pixel rendering unchanged and avoid sharpening or blurring the sprites.
- Export each pose as an indexed PNG with at most 16 palette entries including transparency. Keep every pixel fully opaque or fully transparent.
- Match hair, clothing and colours across both poses. Keep the original stepped dark teal throne, rust upholstery, gold trim and square armrest. If there is a placement animation, match its first frame to the standing sprite.
- Before finishing, compare both poses alongside the originals at the same scale and in the game on desktop and mobile, in both themes. Check the silhouette, feet, props and throne for stray pixels or clipping. Adjust the new art if it stands out. Refresh the line-up preview and follow [the sprite library instructions](docs/artwork.md#sprite-library).

## Chronicular placement animations

Check the [sprite library](docs/sprites/index.html) first and reuse an existing strip when a figure returns. For new artwork, watch the [31 December gestures](docs/american-gestures.gif) and compare the [standing, seated and final poses](docs/american-lineup.png).

### Draw one gesture

1. Choose one recognisable action from the person’s life. Plan the final pose first. It should read clearly at phone size and look good in a screenshot. Keep the figure facing right. Avoid looping, whole-body bobbing and decorative effects.
2. Match the user-supplied standing artwork to `public/art/figures/{key}-standing.png`. Use [spriteKey(id)](src/game/figureId.ts) to resolve legacy filenames. Leave both original PNGs untouched.
3. Work offline on the original pixel grid. Decode the PNG with `sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true })`. Map each distinct RGBA value to a palette index and store the image as rows of indices. Use only these colours and fully transparent or opaque pixels.
4. Make 16 transparent square frames numbered 0–15. For a standing PNG of width `w` and height `h`, use `size = h + 2 + (w % 2)`. Copy the original pixels exactly into frame 0 at `x = (size - w) / 2`, `y = size - h`. Keep the same baseline throughout.
5. Sketch the preparation, action and settling poses. Mark joint and prop positions in each key pose. Interpolate positions between poses, round to whole pixels and redraw the limbs and folds. Copy unchanged areas from the original into each fresh frame. Keep planted feet still and props in contact with the hands.

In [Roosevelt’s strip](public/art/figures/franklin-d-roosevelt-placement.webp) his hand reaches the brim by frame 7. In frames 8–10 the hat clears his head, revealing his hair. In frames 11–15 he tilts the hat outwards and straightens. His cane stays planted throughout.

### Export and register the strip

1. Pack frames left to right without gaps in one RGBA buffer. Frame `i` starts at column `i * size`. Roosevelt’s 14 × 46 PNG gives a 768 × 48 strip. Presley’s 17 × 46 PNG gives a 784 × 49 strip.
2. Encode one static, lossless WebP with `await sharp(buffer, { raw: { width: 16 * size, height: size, channels: 4 } }).webp({ lossless: true, effort: 6 }).toFile(output)`. Set `output` to `public/art/figures/{key}-placement.webp`. Keep preview GIFs in `docs/`.
3. Set `sprites.placement` to `/art/figures/{key}-placement.webp` in every [scheduled puzzle](src/data/puzzles/) featuring the person. The [automatic draw](src/art/sprites.ts) derives the path. Run `npm run sprites` to refresh the gallery and collection index once the artwork is ready.

### Check playback

- Use the existing [placement player](src/art/PlacementFrames.tsx) and let the game apply the glow. A correct placement plays once over 1.1 seconds and holds frame 15 through results. A miss or the start of overtime leaves the sprite still until the correct answer.
- Check that only the current turn preloads a strip. Opening a profile replays just that figure. Restored results defer downloads until a profile opens. Reduced motion keeps the standing pose and skips the download.
- Add the puzzle date to [the placement tests](tests/placements.spec.ts) for a new scheduled cast. Run `npm test` and `npm run test:e2e -- tests/placementArt.spec.ts tests/placements.spec.ts`.
- Inspect the frames enlarged, then play the round on desktop and mobile in both themes. Check for stray pixels, sliding feet, clipped props and overlap with profile text.
