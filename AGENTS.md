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
