# Chronicular artwork

[Regular figures in both poses](figures.png) · [Original and holiday figures side by side](holiday-figures.png) · [Christmas Day in dark mode](holiday-night.png)

Start each new cast with [the four approved examples](sprite-reference.png). Compare both poses at the same scale. Mandela’s trousers overlap, Jobs has a narrow gap between his ankles, Pelé’s calves sit under the knees and Elizabeth II wears small, close-set heels. Use related shades for the near and far legs. Keep the original figures’ plain faces and stepped throne. Adjust the scenery for contrast and keep the same sprite colours in both themes.

The built-in image generator made the original standing sheet using the person beside the cabin in the supplied reference. The seated sheet uses the standing one as its source. Each original sheet has two rows of eight. Both served as references for [seven more figures](#nineteenth-century-figures) with standing poses in the top row and seated poses in the bottom row. The game ships individual low-resolution indexed PNG files in [public/art/figures/](../public/art/figures/) named `{id}-standing.png` and `{id}-seated.png`. The browser scales them with nearest-neighbour rendering.

## Sprite library

Open [the sprite library](sprites/index.html) from a checkout to find a figure by name or ID. It reads the [original files](../public/art/figures/) directly, including retired figures. Select a pose to open its PNG, or replay an animation and inspect the complete WebP strip. The gallery works offline.

Use the [permanent ID](../README.md#growing-the-catalogue) for new filenames. The original figures keep their [short filenames](../src/data/legacy-ids.json). For example, `joan-of-arc` still uses `joan-standing.png`. The gallery records the permanent ID in `id` and the filename stem in `sprite`.

Reuse the existing files for later puzzles. When a figure leaves both the automatic draw and all scheduled puzzles, keep both PNGs and any placement strip. Record their ID, name and birth year in [retired.json](sprites/retired.json) so the artwork stays searchable.

After adding artwork, run `npm run sprites` and commit the refreshed [gallery](sprites/catalogue.js) and [collection index](../src/data/collection.json) with the assets. Run `npm run sprites:export` to package the committed files as `chronicular-sprites.zip` at the repository root.

## Placement animations

The [final poses](placement-poses.png) show the cast in birth order. The [close-up replay](placement-preview.mp4) follows the 27 December round. Both previews live outside the game.

Give each figure one recognisable gesture that reads at phone size. Ali steps into a jab, Einstein raises a finger beneath a light bulb and Kahlo studies her reflection. These are visual clues inspired by each person's life. Match the standing sprite’s colours and proportions, move the limbs on the original pixel grid and leave the silhouette clear in the last frame.

1. Save a single lossless WebP strip as `public/art/figures/{id}-placement.webp`. Arrange 16 square frames from left to right.
2. Match the standing PNG exactly in the first frame. Align it to the bottom centre with two pixels of headroom. Add one more pixel of headroom for odd widths so the figure stays on whole pixels. A 14 × 46 sprite uses 48 × 48 frames. A 13 × 42 sprite uses 45 × 45 frames.
3. Finish on the pose you want to keep. Check the silhouette against the water in both themes and leave space for the name in the facts dialog.
4. Set `sprites.placement` in each scheduled puzzle that uses this figure. The [automatic draw](../src/art/sprites.ts) derives the path from the figure’s ID. A scheduled figure can omit the field until its animation is ready.

The browser preloads one strip when its figure reaches the throne. Correct placement plays the gesture once over 1.1 seconds and holds the final pose through the results screen. Opening the figure’s facts replays it once inside the dialog. A restored score loads standing poses and waits for a dialog to open before requesting a strip. Timeouts, missing artwork and reduced motion keep the standing pose on the timeline.

## Link previews

The [wide](../public/share/chronicular.png) and [square](../public/share/chronicular-square.png) cards use the moonlit harbour and the landing page’s fixed cast to avoid revealing the daily puzzle. Keep the wordmark within the centre square of the wide card for apps that crop the first image. The description appears in the link preview, so leave it off the artwork.

To refresh the cards after an art change, run `npm run build && npm run start`. With Playwright Chromium installed, run `node --experimental-transform-types scripts/renderSharePreviews.ts 3000` in a second terminal. Review both PNGs before committing them.

## Chronicle

The landing page pairs the [Chronicle book](../src/art/book.svg) with [Arcade lettering](../public/art/chronicular.svg). The book borrows the leather, brass and deep shadows of the throne sprites. It serves as the home button during play and on the results screen. The [16 × 16 favicon](../src/app/icon.svg) keeps the red bookmark and the initial while simplifying the pages.

The [original logo gallery](brand/index.html) preserves the [four concepts](brand/comparison.png), including the [earlier serif version of Chronicle](brand/chronicle/logo.svg).

### Landing page lettering

The [lettering preview](brand/lettering/index.html) keeps the Chronicle book, flourishes and scene in place. Switch between desktop and phone or [compare all five in both themes](brand/lettering/comparison.png). Each option fits the current 211 × 34 frame and draws the letters with SVG paths, so it needs no font download.

| Option | Lettering |
| --- | --- |
| [A · Arcade](brand/lettering/arcade.svg) | Parchment capitals with soft gold shading and leather-brown shadows that match the open book in [daylight](landing.png) and [at night](night.png) |
| [B · Storybook](brand/lettering/storybook.svg) | Rounded navy letters with a parchment border and a star over the i |
| [C · Forum](brand/lettering/forum.svg) | Gold Roman capitals with flared serifs |
| [D · Pennant](brand/lettering/pennant.svg) | Slanted script with a red underline |
| [E · Abbey](brand/lettering/abbey.svg) | Angular manuscript lettering with a gilded C |

## Winter harbour

The [harbour](../public/art/harbour.svg) takes its cues from the finished figures, the snowy cabin and the layered sky on [Populous](https://populous.fun/). It uses a small palette, flat areas of shade and stepped snow lines. The buildings progress from the pyramids through the temple, aqueduct, castle and cathedral to the Eiffel Tower and Art Deco skyline.

The castle sits at the centre of each view. The buildings on the left show a little of their left wall, and those on the right show their right wall. This turns the façades towards the castle while keeping the towers upright. The foreground column and lantern follow the same perspective.

The [skyline styles](../src/art/Skyline.module.css) select a view from one file. All six views share the same landmarks. Each one centres the waterline halfway down the illustration. Adjust `--shore` in [Scenery.module.css](../src/art/Scenery.module.css) to move it.

| Composition | Grid | Day and night views |
| --- | --- | --- |
| Close view for tall phone title screens | 480 × 288 | `#portrait-day` and `#portrait-night` |
| Harbour for the title and portrait games | 720 × 288 | `#day` and `#night` |
| Wider view during play and on ultrawide screens | 960 × 288 | `#wide-day` and `#wide-night` |

[Daylight](landing.png) pairs pale skies with lake blue. [Night](night.png) switches to indigo, a crescent moon and gold windows. The illuminated garlands on the temple, castle and Eiffel Tower belong to the landmarks themselves. [Moonlight](../public/art/moonlight.svg) lifts the water behind the timeline. Both themes share the original [sprite styling](../src/art/Sprite.module.css).

The [shore](../src/art/Shore.tsx) and [ripples](../public/art/ripple.svg) use stepped vector shapes. Two waves [lap against the snow](../src/art/Shore.module.css) every nine seconds. The foam breaks at slightly different times across the bay, and the water moves less behind the timeline during play. The [foreground artwork](../public/art/winter-banks.svg) places the column and firs on the left and the lantern and railing on the right. Each corner uses an 80 × 80 grid. The day and night views share the same shapes and change the palette and lighting. A tiled [snow layer](../public/art/snow.svg) falls behind the controls and stays still when the player requests reduced motion.

The [moving details](../src/art/harbour/) sit on the same grid as the static artwork. The castle flag uses eight frames. Smoke rises behind the eastern rooftops, a flame flickers inside the lantern and a few reflections drift near the shore. At night the window lights, garlands and tower star follow separate rhythms. The browser animates transforms and opacity. The reduced motion setting leaves the flag and flame in place and the lights steady.

## Earlier landscapes

The built-in image generator made the [original panorama](panorama.png) from the snowy cabin and airship references. Extending that scene downwards produced the [bay](landscapes/bay.png). The [foreground](landscapes/foreground.png) uses the same panorama and cabin as references. The original winter [day](landscapes/winter-day.png) and [night](landscapes/winter-night.png) versions remain available for reference.

The [landscape archive](landscapes/) also contains the earlier harbour, strait, snow banks and Christmas lights. Only the current scenery ships with the game.

### Daytime bay

```text
Use case: precise-object-edit. This is the existing pixel art world of a quiet, elegant history game. Please RETAIN the EXACT panorama, the same pixel-art style, the same colours, sky, shapes, positions and scale. Give the scene a magical Christmas morning dusting of snow. The composition and proportions are locked to match the game. Do not crop or zoom. Keep the centre of the distant shoreline at 48.5 percent of the height and the same curve of the turquoise bay and the same sizes of the buildings. Reproduce every beautiful landmark in the same order, Egyptian pyramids, temple, aqueduct, little castle, warm copper dome, Eiffel tower, skyscrapers catching winter sunlight, with long cream clouds. Make it look like someone hand placed heaps of fresh crisp white pixel snow on the roofs, walls and terraced rocks and pine trees all around the shores. Generous bright white snow with blue lavender shadows, especially covering both rocky banks. Small snow-draped evergreen firs on each far side with subtle festive golden and red lights, a few warm lit windows. Keep the golden sandstone and sage and the bright turquoise water with soft little glinting pixel reflections. Water remains open across whole bottom half, very smooth pale mint turquoise at the bottom. Flat clear light pastel blue sky at top, no falling snow, no texture in sky. We'll add flakes separately. Bright, quiet and festive. Very important to keep the original simple crisp low resolution SQUARE pixel art, hard-edged 16-bit flat planes, stylised, no outlines, no painterly smoothing. No new foreground elements, no boats, no border, no figures, no lettering, no UI. Landscape 3:2, full bleed.
```

### Nighttime bay

```text
Use case: precise-object-edit. Change ONLY the time of day of this existing pixel art scene to luminous Christmas NIGHT. Keep exactly the same layout, camera, crisp pixel style, snow, landmark shapes, snow-capped pyramids and all buildings in the same positions and scale. No composition changes or additional objects, no cropping. The curve of the water is critical. This is an elegant, richly coloured nighttime setting for a pixel art game. The entire top third should be open dark inky midnight blue sky (like #102347), a subtle shift to indigo blue near horizon. A few very sparse tiny bright pixel stars and wispy pale blue clouds at the edges. No moon. Gentle moonlight turns the fresh snow into blue periwinkle with light blue highlights. Contrast the blue with warm golden little lit windows, subtle strings of tiny glimmering red and golden lights on the evergreen trees, and small warm highlights on the Eiffel tower and the skyscrapers. Magical reflections of warm amber and Christmas lights on the dark ink blue teal water of the bay. Important: the bottom third should be almost flat dark, calm, deep petrol blue (#15405b) water with little detail. Leave that entire bottom empty. The skyline runs through centre at 48.5% frame height. Exact pixel art, 16 bit, crisp hard edged flat SQUARE pixel shapes, beautifully restrained, no noise or painterly blending, no artificial glow. No people, no boats, no moon, no text or UI, no falling snow, no borders. 3:2 landscape, full bleed.
```

### Snowy banks

```text
Use case: precise-object-edit. The first reference is an existing very wide TRANSPARENT layer for the foreground two corners of a pixel game. Give that same layer a charming Christmas treatment. Preserve the exact same structure and wide proportions as image 1. Second reference is only for matching colours and snow, do NOT include its scenery. Output TRANSPARENT PNG with ONLY SMALL CUTOUTS OF TWO FAR CORNERS as in reference 1. Bottom left: same broken classical column stump with snow cap and little sprigs of evergreen, a few red holly berries between snowy rocks. Tuck a small traditional Christmas fir tree by the column with a tiny gold star and a few little red ornaments and gold lights. Bottom right: same antique street lamp with a glowing golden lantern and snow cap, small green wreath with a bright red bow on the lamppost, short wrought-iron fence carrying an evergreen garland strung with little golden fairy lights and snow. Keep all architecture and proportions like image one. Low dark evergreen shrubs and little rocks, draped with fresh white snow and periwinkle blue shadows. Everything concentrated in bottom left and bottom right, on the outermost 18 percent of the canvas, keeping the middle 60 percent and upper third completely TRANSPARENT. Art should touch the two side edges and bottom edge of the frame. No literal background. NO landscape, snowflakes, sky, city, sea, letters or people. Stylish restrained 16 bit pixel art, crisp square chunky pixel style. Small solid shapes of very few flat colours. Hard edges no outline, no gradients, no antialias or pixel noise. Wide panorama 3:1 landscape format, real transparent background.
```

### Illuminated banks

```text
Use case: precise-object-edit. Retain ONLY image 1, the transparent cutout of the two small festive corners of a pixel-art game. Relight image 1 for the time of night shown in image 2. Image 2 is only a colour and lighting reference. Keep the exact dimensions and shape and CONTENT of image 1 with the same generous TRANSPARENCY. No scenery or street or sky in the background. Tall narrow classical column, tiny Christmas tree, rocks and holly bottom LEFT, antique street lamp with a red bow, wreath, shiny garland and fence bottom RIGHT, large completely empty transparent space in the middle and top. Everything exactly as before. Only change the lighting and palette. Illuminate the snow in gorgeous moonlit periwinkle blues with cool light highlights, deep blue shadows, midnight dark evergreen branches. The quaint little antique streetlamp at the right is now lit with a bright warm golden light. Make the little gold star at the top of the Christmas tree and the gold and red Christmas lights in the tree and on the garland bright and glowing. Magical tiny, warm golden squares against the cool shadows. Crisp 16-bit square pixel artwork, simple angular planes of flat colour. No smoothing, no lettering or people, no outlines, no snowflakes or stray pixels. Very wide panorama 3:1. TRANSPARENT PNG only.
```

## Standing figures

```text
Use case: style-transfer and background extraction. Edit the human sprite in the input image. The only subject to retain is the ONE SMALL MAN standing just right of the cabin. Identify his very specific spare pixel proportions, tiny rectangular head, thin long arms, long legs and coat. Remove everything around him. Make 16 historical costume variants of that same tiny silhouette as a clean game sprite sheet. A very wide 2.5:1 landscape image of transparent cutouts, exactly two horizontal rows of eight standing human sprites per row. Evenly spaced, clear separation. No floor or shadows. Each adult human should have the original's lanky proportions (7–8 heads tall, shoulders only 2 heads wide, stance relaxed and interesting), same low-res graphical language. TINY FEATURELESS heads no eyes no mouths. Show them standing, 3/4 SIDE VIEW mostly facing to the RIGHT with body facing right. Let hair or hat and shape of costume do all the work. Left to right EXACT CAST:
TOP ROW, 8 adults:
1 Cleopatra in cream linen Egyptian column dress with dark teal Egyptian bob and narrow gold diadem and collar.
2 Leonardo da Vinci in an ochre-burgundy scholar robe with dark red flat cap, long grey hair & long white beard, holding a book.
3 Joan of Arc with short dark bob hair, soft blue silver plate armour, dark blue medieval tabard, sword pointed down.
4 Napoleon Bonaparte in his huge very wide black bicorne hat, dark navy military coat with gold epaulettes, pale breeches, boots and hand in waistcoat.
5 Elizabeth I in rusty red Tudor court gown, wide skirt, small gold crown, bright red hair, white neck ruff.
6 Albert Einstein slim elderly man, messy white hair and moustache, muted ochre sweater, dark slate trousers, hands in pockets.
7 Abraham Lincoln in tall black stovepipe hat, beard and very long dark petrol frock coat and black trousers.
8 Julius Caesar in a white Roman toga with muted red sash, grey hair with laurel, sandals.
BOTTOM ROW, 8 adults:
1 Alexander the Great, wavy blond hair, golden bronze Greek armour cuirass, red cloak, leather skirt and sandals.
2 Genghis Khan, dark moustache, fur-trimmed helmet with red plume, Mongolian warrior with fur-lined long dark blue coat.
3 Henry VIII very stout with square auburn beard, feathered black flat cap, massive dark red and ochre Tudor costume with fur.
4 William Shakespeare with receding brown hair, pointed beard, white ruff, muted plum Renaissance doublet, hose, holding a quill.
5 Ada Lovelace with dark side curls and dark blue Victorian ballgown, fitted bodice.
6 Marie Curie with brown hair pinned in bun and narrow charcoal high-neck Victorian dress, holding flask of mint liquid.
7 Frida Kahlo in brick red shawl with green skirt, warm brown complexion, floral hair wreath.
8 Neil Armstrong in Apollo white astronaut space suit backpack with round helmet and opaque mustard visor.
Match the reference! Tiny understated graphic pixel people, angular flat planes of colour. True low resolution, just 12 x 38 logical pixels each at maximum, huge solid square pixels on a coarse grid. 5 colours per figure. Mostly deep blue teal shadows and desaturated midtones with a small contrasting muted costume accent. NO outlines of any kind. No black edging or contours. No intricate detail, no shading gradients, no rendered highlights, no anime, no chibi, no caricatures, no cuteness, no enlarged heads. No text or numbers or lines. Same size scale and same two baselines. All 16 COMPLETE, leave ample transparent padding between and around every sprite.
```

## Seated figures

```text
Use case: precise-object-edit. Edit this transparent sprite sheet. Each of the 16 tiny people must now be SEATED ON A THRONE in the same position in the grid. Only change the pose and add a simple chair. EXACTLY 2 ROWS OF 8. Keep identical characters, their order, proportions, colour blocks, profile, tiny featureless heads, costumes, silhouettes and low resolution. Each adult sits upright, in SIDE PROFILE facing to the RIGHT, knees bent forward and feet down on the floor, hands on lap or arms of chair. They all sit on the SAME understated architectural throne with tall narrow back and armrests. Minimal dark ocean teal with muted mustard-gold inset stripe and subtle terracotta upholstery. The chair is beautifully designed with simple geometric steps at the top, like a piece from this same quiet pixel world. No ornate details. In profile show the backrest on the left, legs extend to the right. Each character + throne is distinct and separate, isolated by generous empty TRANSPARENT space from others.
Order as input: row 1 Cleopatra, Leonardo da Vinci, Joan of Arc, Napoleon, Elizabeth I, Einstein, Lincoln, Caesar. Row 2 Alexander the Great, Genghis Khan, Henry VIII, Shakespeare, Ada Lovelace, Marie Curie, Frida Kahlo, Neil Armstrong. Same costumes as the given sprites, absolutely no redesign. Keep exactly the flat angular minimalist pixel art with no outlines. No eyes, facial details or expressions. No gradients, no blur, no texture, extremely limited palette and very few details. Keep adult proportions. No shadows. No floor. No backgrounds. No lettering, labels, lines or grid. Wide landscape 2.5:1 composition, icons aligned to a grid with margin between. Include every throne and feet, no clipping.
```

## Nineteenth-century figures

```text
Use case: precise-object-edit for an educational history quiz. Replace the cast, retaining the exact distinctive pixel art of the reference sheets. Make ONE wide 2.5:1 landscape transparent sheet of exactly 14 separate still illustrations in 7 evenly spaced columns, TWO ROWS. In each column show the SAME adult in two different static poses. TOP ROW 7 full-length standing people as in reference 1. BOTTOM ROW all 7 people SEATED, each on the exact same high-backed dark blue-teal throne with muted golden trim and rust-red cushion as reference 2. One per chair, chairs included. All heads in profile looking RIGHT, torsos in side three-quarter profile looking right, just like the examples. Shoes point right. Keep identities exactly aligned across rows, consistent scale and proportions. Leave clear transparent gaps between all individuals and ample margin around edges.

Match the existing tall, narrow, low-resolution, minimalist pixel people exactly. Very simple warm rectangular featureless faces, no eyes or lips. Natural proportions with small heads as in reference, distinctive hairstyles and individual builds. Extremely reduced designs drawn as if only 40 chunky square pixels tall, completely flat shapes, 2 tones per fabric, restrained period colours, no outlines, no gradients, no smoothing, strong silhouette. Each person's costume is identical in their standing and seated poses. Left to right in BOTH rows:
1. Florence Nightingale, dark brown hair bun, crisp white nurse cap, full-length deep blue 1850s Victorian dress with white apron, carrying a single small golden lantern.
2. Louis Pasteur, neat greying hair and square grey beard, charcoal frock coat with burgundy waistcoat, a tiny glass flask with blue liquid in hand.
3. Nikola Tesla, very tall and slender with swept dark parted hair, thin straight dark moustache, very dark navy tailored suit, white shirt and small bow tie.
4. Henry Ford, lean clean-shaven with slicked-back silver hair, mid-grey three-piece suit and russet necktie.
5. Mahatma Gandhi, thin elderly Indian man, medium brown skin, bald, tiny round spectacles, ivory white draped shawl and dhoti, exposed calves, sandals, slim bamboo walking stick in his standing pose.
6. Winston Churchill, short heavyset older man, black brimmed homburg hat, protruding belly, round face, dark navy suit with waistcoat, white shirt and bow tie, walking cane when standing.
7. Adolf Hitler, small dark rectangular moustache, side-swept black fringe, ordinary plain brown civilian business suit with white shirt, dark necktie and brown trousers. Neutral museum portrayal, arms resting naturally at sides.
No symbols, gestures, insignia, armbands or flags. No lettering, no labels, no floor, no shadows, no extra props, no decoration or scene. Full bodies, heads to toes, everything completely in frame. True transparent background.
```

## Holiday figures

For [the holiday puzzles](holiday-figures.png), the built-in image generator used the original 16 [standing](#standing-figures) and [seated](#seated-figures) figures as references. Each prompt below ends with the same cast list. Caesar and Armstrong occupy the last column for scale and colour reference. Only the first seven columns are exported.

Both poses use nearest-neighbour sampling, a 16-colour palette and no dithering. Each transparent [sprite](../public/art/figures/) is 46 pixels tall. The [puzzle files](../src/data/puzzles/) set the order of play independently of the sheets.

### Christmas Day additions

Cleopatra uses both original sprites. The built-in image generator made a single transparent sheet for [Herod standing](../public/art/figures/herod-standing.png), [Herod seated](../public/art/figures/herod-seated.png), [Aristotle standing](../public/art/figures/aristotle-standing.png) and [Aristotle seated](../public/art/figures/aristotle-seated.png). The reference was the holiday comparison sheet before the substitutions. Germanicus, Agrippina and Vespasian remain available for future puzzles.

The final prompt was

```text
Use case: stylised game sprite sheet for Chronicular. Use the supplied reference contact sheet only to match the very small minimalist pixel art style, side profile heads, human anatomy and exact throne design used for Jesus, Pliny and Claudius. Deliver just FOUR sprites on a fully transparent background, in a 2 by 2 grid. Top left Herod the Great standing. Top right Herod the Great seated on the throne. Bottom left Aristotle standing. Bottom right Aristotle seated on the identical throne. Each fits completely in its own quadrant with clear transparent margins. EVERY figure facing directly RIGHT, purely side-on. Herod is a late middle-aged Judean king with short dark hair and short dark beard, a slim plain gold diadem around his forehead, a deep wine-purple mantle with a narrow ochre border over an ivory tunic, gold clasp and leather sandals. Aristotle is an older Greek philosopher with short wavy grey hair and a short grey beard, a muted blue-green draped mantle over a flowing off-white chiton, a little tan rolled scroll in his hands and sandals. In right column their feet rest on ground, hand on knee. Copy the same narrow high-backed throne in both seated poses, dark blue-green angular frame, stepped top, russet cushion, one gold line, as in reference. Match scale of reference, each figure just 46 pixels tall before scaling. Realistic slender adult proportions, head one seventh of full height, NO eyes or facial detail, no outlines, just stepped square pixel clusters of flat muted colour. Maximum 12 solid colours per figure, no gradients, no texture, no shadows on the ground, no antialiasing. Everything pixel aligned. No captions, no labels or type, no panels, dividers or background objects.
```

### Standing pose

```text
Use case: strictly style-matched edit of this transparent STANDING history-game sprite atlas. The reference is the actual original approved atlas. Keep EXACTLY the same grid, silhouette proportions, tiny blank rectangular faces and large chunky square pixel clusters. Keep the top right Roman and bottom right astronaut exactly as they are. Redress the other fourteen people in place as described below. Render a single 2.5:1 wide PNG atlas on a completely transparent background. Two rows of EIGHT separate full-length standing adult figures, equal spacing, equal heights and the same generous gaps. No chairs. All face towards the RIGHT, in the same nearly side-on poses with arms, hands and toes like the reference. Full bodies, same two foot baselines, nothing touching or cropped.
CRITICAL: this is extremely minimal old-school pixel art. Small narrow heads, long bodies, very slender arms and legs. The skin of each face is just a 3-pixel-wide vertical flat rectangle without any eyes, nose, ears or mouth. Copy the long slim body shape and scale of Cleopatra, Lincoln, Caesar and Shakespeare exactly. Use the same palette from the reference. Make each figure as if drawn on a very coarse 12 by 42 pixel grid. Each garment only 1 or 2 flat colours. No outlines, no shading gradients, no rounded cheeks, no chunky bodies, no new decorative detail, no noise, no anti-aliasing, no shadows, no words or letters, no scenery, no floor. Every pixel of the background is transparent.
```

### Seated pose

```text
Use case: precise sprite-sheet edit of the FIRST attached reference. Keep its original thrones, background transparency and pixel style completely fixed. The first attached sheet is the master. Keep EXACTLY the same 2.5:1 wide proportions, exact grid and poses, same original flat colours, original throne shapes, heights and little armrests. Edit ONLY the people sitting on the chairs. The SECOND attached reference shows their new outfits and hair. Redress each of the seated figures in the first image as the adult standing person in exactly the same grid cell in the second image. Keep Caesar at top right and astronaut bottom right unchanged for reference. Every single person is seated on the tall teal original throne. NO standing. Identical TWO rows of EIGHT chairs evenly spaced. Heads and feet facing RIGHT. Full bodies and all the chairs completely visible, separated. Each person sits upright, with bent knees, relaxed and simple hands resting on the small chair armrests or on the lap. No props except for the boxing gloves, books and writing tablets where appropriate. No walking cane when seated. No legs or objects behind chairs. Pay close attention to the original tiny square heads, lanky arms, blank small rectangular faces, NO features, eyes, noses or mouths. Match the extreme simplicity and sparse pixel clusters as if each throne was 25 x 44 pixels, just one or two flat tones per garment, no outlines, no gradients or textures, crisp chunky square steps. Transparent PNG with no lettering, no labels, no floor, no background noise and no shadows.
```

### Original holiday cast list for both poses

```text
Top row, from LEFT to RIGHT:
1. Jesus of Nazareth. A very slender adult Levantine man with warm medium olive skin, block of dark brown shoulder-length hair and a short full beard, plain ankle-length ivory robe with a brick-red mantle draped across one shoulder, simple sandals. As spare and slim as Caesar at top right, a plain rectangular face, no halo.
2. Germanicus. A Roman general with the body and pose of Alexander in the reference, slate steel cuirass, short leather skirt, brick-red cloak, simple bronze helmet with a tiny red crest above it and leather boots.
3. Claudius. Light grey cropped hair and a gold laurel, white toga with a single diagonal deep purple stripe, sandals, a little rolled parchment held against the chest.
4. Vespasian. Only slightly stockier, bald head with short grey fringe at the back, warm deep russet toga with narrow mustard border, cream under-tunic and sandals.
5. Caligula. Slender young adult with short black curls under a small gold laurel, ochre cuirass over a short white military tunic, purple cape at the back, high brown boots.
6. Agrippina the Younger. As slim as Cleopatra with dark hair in a tall coiled bun, gold hairband, ankle-length deep teal blue Roman stola and simple golden drape from one shoulder.
7. Pliny the Elder. Older man, greying dark hair, simple desaturated sage cloak over an ankle-length sand-coloured tunic, holding a small brown writing tablet.
8. Keep the original Julius Caesar in his white toga unchanged as a style reference.
Bottom row, from LEFT to RIGHT:
1. Jack Dempsey. A lean athletic 1920s adult boxer in old-fashioned dark blue singlet with white trim, dark blue shorts with a white waistband, brown boots and muted red boxing gloves at waist level. Dark hair, tanned skin.
2. Pablo Picasso. Older balding man with grey hair at the back, horizontal cream and dark navy stripes on a long-sleeved sailor jersey, charcoal trousers. Small wooden artist's palette in one hand when standing.
3. Coco Chanel. Slender dark bobbed woman with a small black boater hat with a cream band, fitted black jacket and calf-length skirt, simple cream piping and a single string of white pearls.
4. Charlie Chaplin. Very slim man with black bowler, small black moustache, fitted black jacket, white shirt, loose grey trousers, shoes and a thin brown walking cane when standing. Slender proportions like Lincoln.
5. Agatha Christie. Older woman with wavy grey hair in a bun, plum skirt and lilac jacket with white brooch, holding a little red book, slightly fuller build.
6. J.R.R. Tolkien. Slender elderly professor with silver combed hair, brown tweed suit with mustard waistcoat, red tie, dark shoes. Tiny unlit pipe in hand when standing.
7. Amelia Earhart. Lean woman pilot, short tousled honey brown hair with a pair of goggles on top, brown leather jacket with a cream scarf, tan jodhpurs and knee-high dark boots.
8. Keep the original astronaut unchanged as a style reference.
```

### 27 December

The [line-up in both poses](renaissance-figures.png) shows Joan of Arc, Christopher Columbus, Leonardo da Vinci, Michelangelo, Henry VIII, Suleiman I and Elizabeth I in birth order. The built-in image generator used [the regular catalogue](figures.png) as the reference for a single transparent sheet. Each new pose was exported as a 46-pixel-high indexed PNG with nearest-neighbour sampling, 16 colours and binary transparency.

| Figure | Standing | Seated |
| --- | --- | --- |
| Christopher Columbus | [Standing](../public/art/figures/columbus-standing.png) | [Seated](../public/art/figures/columbus-seated.png) |
| Michelangelo | [Standing](../public/art/figures/michelangelo-standing.png) | [Seated](../public/art/figures/michelangelo-seated.png) |
| Suleiman I | [Standing](../public/art/figures/suleiman-standing.png) | [Seated](../public/art/figures/suleiman-seated.png) |

```text
Use case: style-transfer. Make ONE horizontal 3:1 transparent pixel-art sprite sheet for Chronicular. The attached catalogue is the exact visual style and pose reference. Output ONLY ONE ROW of THREE PAIRS, SIX separate sprites in total, a standing figure and the same person seated on the game's throne beside them. Replicate the second row of the style reference in layout, size, proportions, palette and rendering. Omit the captions and background. Each pair is in its own equally wide third of the transparent sheet. Keep generous even clear margins and a clear transparent gap between the standing and seated sprite. Keep all six the exact same scale on a single baseline. Show all feet. No clipping.

From left to right:
1. Christopher Columbus standing, then Columbus seated. Silver chin-length hair beneath a broad flat black Renaissance cap, small blank pale tan face, deep navy long sailor's coat with a red front and cream neckline, grey hose, brown shoes, small rolled parchment in hand.
2. Michelangelo standing, then Michelangelo seated. Uncovered short curly brown hair and a dark brown beard in simple square blocks around a blank tan face, dusty russet tunic, muted ochre stonemason's apron with a little stone dust, dark leggings, boots. Holding a tiny stone mallet down at his side when standing.
3. Suleiman I standing, then Suleiman seated. Tall bulbous white Ottoman turban with a tiny gold pin, small plain warm tan face and neat dark beard, long deep emerald green Ottoman kaftan with a dull gold sash and burgundy lining, dark leather shoes.

Very important: copy the tiny, minimal, authentic 16-bit game sprite style of the existing sprites. Long vertical bodies, small heads, looking to the RIGHT in almost profile view in both poses, still and upright. Work as if the sprites were only 16 by 44 pixels, head only 5 pixels wide, in 12 colours, enlarged nearest neighbour. Blank flat tiny rectangular faces like the original sprites, NO eyes, mouth, nose or expression. No black outlines or stroke, no gradients, no painterly texture or soft shading. Sparse, large regions of solid flat muted colour. Each seated person sits facing right, bent knees and flat feet, hand on armrest, on the SAME blocky high-backed dark petrol-teal stepped throne with ochre edging and rust upholstery from the reference. Copy the throne shape, scale and pose exactly. No text, letters, captions, extra figures, floor, shadows, ground, background or borders. True transparent alpha.
```

### Muhammad Ali

Ali opens [28 December](../src/data/puzzles/2026-12-28.json). The built-in image generator used both original 16-person sheets to make his [standing](../public/art/figures/ali-standing.png) and [seated](../public/art/figures/ali-seated.png) portraits together. Jack Dempsey’s original sprites remain available for future puzzles.

```text
Use case: a precise style match for two static pixel art cutouts for an educational history quiz. Use the BOTTOM LEFT figure of both supplied sprite sheets as the exact pose, proportions and pixel style reference. Replace just that one figure with the adult heavyweight boxer Muhammad Ali in his prime. Output ONLY his two full body portraits, side by side on one square TRANSPARENT PNG. LEFT HALF: standing alone. RIGHT HALF: seated on the identical throne as the bottom left of the second reference. No other figures. Equal generous transparent margins all around, wide transparent gutter, no clipping. Both the standing figure and the high back of the throne must reach the same height. Both sets of feet level, pointing to the RIGHT.

The original 16 figures define the style exactly. Both people face RIGHT in the same almost-side-profile as the original standing and seated Alexander. Muhammad Ali in classic boxing attire, tall upright athletic and lean, plain warm medium-deep brown skin, short neat near-black hair in one small block with a stepped top. Tiny plain rectangular blank face with absolutely NO facial features. Bare athletic upper body, white boxing trunks with a bold black waistband and a single black vertical stripe down the side, white high boxing boots with dark soles and muted scarlet-red boxing gloves with white cuffs. In the standing portrait keep his arms relaxed, red gloves down at his hips. In the seated portrait keep him seated upright, feet down and bent knees, red gloves resting on the armrests of the very same original high-backed stepped dark petrol-teal throne with muted mustard trim and rust upholstery. Copy the original throne exactly including its blocky feet.

Match the extremely sparse, low-resolution, chunky artwork precisely. Render as if the standing man is made of only 14 x 44 large square pixels with a head about 6 pixels wide, the seated man including chair only 25 x 44 pixels. Small head, long limbs, near-flat colours in simple large angular planes, almost no shading. NO anatomical or muscle detail. No eyes, nose, ears, mouth, beard, lettering, text, logos, outlines, gradient, lighting effects, shadows, floor, scene, panel or border. Transparent negative space.
```

### 29 December

[The seven figures in birth order](modern-figures.png) include Neil Armstrong’s original two sprites. The built-in image generator used [the original catalogue](figures.png) to make two transparent sheets for the other six figures. Each new pose is a separate 46-pixel-high PNG with 16 palette entries and binary transparency. For both sheets, insert the relevant list between the opening and closing instructions below.

#### Opening instructions

```text
Edit the supplied Chronicular sprite catalogue to make a single horizontal 3:1 transparent pixel-art sheet for a history quiz. Use only the second row of the catalogue as a template. Preserve the exact poses, rightward orientation, throne artwork, proportions, rendering, negative space and palette. Replace its cast with these three people. Keep one row of THREE pairs. Each pair has the person standing on the left and seated on the game's throne on the right. Show exactly six separate full-body static portraits in one line on the same baseline, each pair in its own equally wide third. Leave clear transparent margins and a gap between every portrait. No other rows or labels. Show all the feet.

From left to right
```

#### Mandela, Elizabeth II and Pelé

```text
1. Nelson Mandela standing, then Mandela seated. Elderly, warm deep brown skin, cap of short silvery white hair, a softly patterned Madiba shirt with a few large muted gold and deep green batik shapes, charcoal trousers and black shoes.
2. Queen Elizabeth II standing, then Elizabeth II seated. Older woman in a pastel lilac knee-length coat with matching lilac brimmed hat, small curls of silvery hair, a pearl necklace, white gloves and black low-heeled pumps. Tiny black handbag on her arm when standing.
3. Pelé standing, then Pelé seated. Athletic adult Brazilian footballer, dark brown skin, very short dark hair, Brazil's golden yellow short-sleeved shirt with green collar, cobalt blue shorts, white knee socks, black boots. A little black and white football tucked under his arm only when standing.
```

#### Mercury, Jobs and Williams

```text
1. Freddie Mercury standing, then Mercury seated. Warm tan complexion, slick short black hair, a single dark bar of moustache on a blank face, his iconic cropped golden yellow military-style stage jacket with buckle bars over a white top, ivory trousers with a single red stripe and white shoes. Holding a little dark microphone in one hand when standing.
2. Steve Jobs standing, then Jobs seated. Slim adult, balding with grey hair just at the back, tiny patch of grey beard on his jaw, blank tan face, simple black mock turtleneck, mid-blue jeans, light grey trainers. A tiny silver phone in his hand when standing.
3. Serena Williams standing, then Williams seated. Powerful adult tennis player, warm dark brown skin, curly dark hair tied high behind her head, purple headband, sleeveless violet tennis dress with a flared skirt, white wristband and white tennis shoes. Holding a simple small tennis racket down beside her leg only when standing.
```

#### Closing instructions

```text
Match the original tiny minimalist 16-bit pixel art exactly. Tall narrow bodies, small heads, still upright poses looking to the RIGHT in near profile just like the supplied sprites. Work as if each standing person were 16 by 46 pixels with a head five pixels wide in 12 colours, enlarged nearest neighbour. Tiny blank flat rectangular faces without eyes, ears, nose, mouth or expression. Broad clean regions of solid muted flat colour. No outlines, gradients, painterly texture, dithering or soft shading. Seated people face right on the same high-backed, stepped dark petrol-teal throne with dull gold trim, rust upholstery and square armrest as the reference. Preserve its shape and scale. Each sits upright with bent knees, flat feet and a hand on the armrest. No lettering, logos, borders, shadows, floor, extra figures, captions or background. True transparent alpha.
```

### 30 December

The [Caribbean line-up](caribbean-lineup.png) shows the seven people in birth order. The built-in image generator made two sheets using the [original catalogue](figures.png) as a style reference. Mary Seacole, Camille Pissarro and Bob Marley came from the first sheet. The second supplied the four other portraits. Each person has a standing PNG and a seated PNG in [the figures directory](../public/art/figures/), both 46 pixels high with indexed colour and binary transparency.

<details>
<summary>First sheet using the 29 December portraits as a template</summary>

```text
Use case: style-transfer. Edit the supplied Chronicular history quiz catalogue. Image 1 is the exact 7 column template to edit. Image 2 is the style reference for the period clothing. Replace the cast in image 1 with these seven Caribbean-born people. Keep its very wide 2.6:1 composition, same positions, colours and upright poses. These are static portraits. Render on transparent alpha. Top row has SEVEN full-length standing people. Bottom row has the same SEVEN people seated in the SAME order on the original seven identical thrones. All face RIGHT in almost side profile. Keep each standing and seated pair in its own equally wide column, aligned top to bottom. Provide clear gutters all around, a wide gap between rows and absolutely no touching or clipping. Show all feet and the whole throne.
From left to right in BOTH rows
1. Joseph Bologne, warm dark brown skin, white powdered hair tied back in a low ponytail, elegant 18th-century deep mulberry long tailcoat with muted gold trim, white cravat and knee breeches, white stockings, black shoes. A little amber wooden violin held by his side when standing.
2. Mary Seacole, older Jamaican woman with warm medium brown skin and dark hair under a little white lace bonnet, full bell-shaped long Victorian midnight-blue dress with white lace collar, red scarf at neck and tiny gold medals on chest, small leather doctor's bag when standing.
3. Camille Pissarro, elderly pale man, long full silver-white beard, tan wide brimmed straw hat, olive painter’s jacket and dark trousers. A small oval artist's palette with three flecks of paint in one hand when standing.
4. Arthur Lewis, older Black man with dark brown skin and a balding head with short silver hair on the sides, neat medium grey suit and burgundy tie, white shirt, black shoes. A closed brown book under his arm when standing.
5. Celia Cruz, dark brown skin, striking high swept-up bright blue wig, gold earring, vivid coral-red floor-length stage gown with two tiers of gold-edged ruffles. A small dark microphone in her hand when standing.
6. Roberto Clemente, brown-skinned Puerto Rican baseball player wearing a black baseball cap with yellow brim, plain cream vintage baseball jersey with black and gold cuffs, matching cream knee breeches, black knee socks with a yellow stripe, black cleats, holding a small tan baseball mitt when standing.
7. Bob Marley, Jamaican reggae singer, warm medium brown skin, long thick black dreadlocks flowing to his shoulders, short dark beard, faded blue denim shirt with sleeves rolled up, dark jeans, brown boots, a small red gold and green wristband. An amber electric guitar by his side when standing.
Match the original extremely sparse minimalist 16-bit pixel art exactly. Tall slim bodies, small heads, as if the standing portraits are just 16 by 46 pixels with heads only 6 pixels wide. Nearest neighbour, chunky square pixels in broad areas of solid flat colour. Absolutely blank flat rectangular faces with NO eyes, ears, nose, mouth or expression. Seated portraits have bent knees, hands on armrests and flat feet on the original high-backed stepped dark petrol-teal thrones with ochre edging, rust cushions and square armrests. Preserve the thrones and their proportions exactly. No lettering or labels, logos, borders, ground, shadows, outlines, gradients, extra people, texture or lighting effects. True transparent background.
```
</details>

<details>
<summary>Hamilton, Joséphine, Garvey and Castro</summary>

```text
Use case: style-transfer. Edit image 1, the Caribbean sheet for the Chronicular history quiz. Keep the pixel style and same right-facing poses. Replace the seven columns with FOUR equally spaced columns, one for each of the following four historical figures. Image 2 is the original sprite catalogue for clothing and throne reference. The output must be a landscape transparent sheet, 3:2 aspect ratio. These are static portraits. Exactly eight separate cutouts, in two rows of four. TOP row has all four people STANDING upright facing right, head to toe. BOTTOM row has the SAME four people in the SAME order each seated on the original throne facing right. Show all feet and the whole throne in every case. Leave generous clear transparent margins around each and clear gaps between the rows.
Columns from left to right in BOTH rows
1. Alexander Hamilton. Slender young American statesman with fair skin, swept back reddish brown hair tied in a short low ponytail with a black ribbon, navy blue American Revolutionary officer’s long tailcoat with buff gold lapels and cuffs, white neck cloth and cream knee breeches, tall black boots. Holds a little folded ivory parchment when standing.
2. Empress Joséphine. Elegant French empress with warm fair skin, dark brown hair swept up with a high sparkling gold tiara. Long ivory high-waisted empire gown, gold belt and gold hem, a dramatic deep crimson velvet imperial mantle edged with white ermine at her shoulders down to the floor. Slim gold necklace. Her long ivory skirt is clearly visible in front of the dark red mantle. Bare hands.
3. Marcus Garvey. Stocky Jamaican leader with very dark warm brown skin and a small moustache. Iconic black ceremonial bicorne hat with prominent upward sweeping red and white feather plume, magnificent dark navy formal military-style jacket with broad gold epaulettes, red diagonal sash and a few gold medals, dark trousers, black shoes.
4. Fidel Castro. Adult Cuban leader with warm tan skin, a distinctive full blocky dark beard and olive green field cap with short peak. Plain olive-green military fatigue jacket with chest pockets, black belt, matching green trousers, dark boots. No weapons or accessories.
Keep the chunky and minimalist style of the supplied sprites. Bodies tall and slim. Work as if each standing figure is only 16 by 46 square pixels across, head only 6 pixels wide, enlarged nearest neighbour. Blank flat rectangular faces with absolutely NO eyes, ears, nose, mouth or expression. Restrained muted palette, large solid areas of flat colour. No detailed decoration. Every seated person faces to the RIGHT with knees bent, feet flat and a hand on the armrest of the same high-backed stepped dark petrol-teal throne with ochre trim, rust upholstery and square armrests as the first image. Preserve that throne's proportions and colours exactly. No lettering, labels, borders, ground, shadows, outlines, gradients, texture, logos, scenery or extra figures. Transparent alpha background.
```
</details>

### 31 December

The [American line-up](american-lineup.png) shows the seven figures in birth order. The first two rows show their original standing and seated sprites. The third shows the pose each figure holds after a correct placement.

Watch the [seven gestures](american-gestures.gif) in sequence. Roosevelt lifts his hat, Hemingway turns a page and Disney holds a strip of film up to the light. Parks settles into a bus seat with her handbag on her lap. Monroe blows a kiss as her wrap lifts behind her. King raises his notes and points to the sky. Presley steps into a wide stance and lifts his microphone to sing.

The [comparison](american-sprite-comparison.png) shows the 29 December references in the top row, the slimmer American portraits in the middle and the final figures at the bottom. Parks, Monroe and Presley are identical in the bottom two rows.

The built-in image generator used the previous American sheet, an earlier version with fuller jackets and the [four approved examples](sprite-reference.png) to revise Roosevelt, Hemingway, Disney and King. Both poses were finished on the original grid. The warmer roll-neck helps Hemingway’s white beard stand out. The shirt collars, lapels and cuffs give each suit its shape.

The [Hemingway comparison](hemingway-comparison.png) shows the final beard on the right. It follows the jaw, leaving his cheek visible and his chin clear of the roll-neck. A few silver pixels distinguish the moustache in both poses.

<details>
<summary>Built-in image edit for Hemingway’s beard</summary>

```text
Edit only the little beard on Ernest Hemingway's two existing pixel sprites in image 1. Image 2 shows the game's style. Look at how the beard on Pasteur in the leftmost pair sits along his jaw. Both figures in image 1 are the same man, in plain blank-faced right-facing side profile.
Replace the large block of white beard with a SHORT, neatly rounded, silver-white beard hugging Hemingway's jaw. Leave the tan cheek visible above it. Angle the beard back from the chin towards the ear so it visibly follows the jawline, with a narrow grey sideburn and a distinct tiny silver moustache just under the nose. Use a few clustered pixels of soft medium silver grey in the shadow and a small warm off-white highlight at the chin. The beard should be trimmed close with a little space above the collar. No white rectangle, no big white patch over the cheek, no pointed tip, no goatee, no long beard. No eyes, no drawn mouth or outline, no strands or added texture. Keep both poses consistent. Use exactly the same blocky 46-pixel character grid as the input. Preserve the original hair, body, jumper, hands, book, trousers, chair and poses exactly. Return just the same two full-length sprites on one transparent image, standing at left, seated at right. No lettering or text.
```

</details>

<details>
<summary>Earlier prompt for the four revised pairs</summary>

```text
Edit the existing Chronicular character sheet in image 1. Select ONLY the first, second, third and sixth columns, and return a single transparent sheet of these FOUR standing and seated pairs. Leave out Rosa Parks, Marilyn Monroe and Elvis Presley because they are finished. Image 2 is the earlier, fuller version, for clothing details, Hemingway's beard and cues to their build. Image 3 is the approved pixel style and proportion reference.
Keep the soft shading, small heads, side profiles and gentle shapes of image 1. These four men need builds about halfway between images 1 and 2. Give their coats, shoulders, arms and upper legs slightly more substance, about one to two more pixels across the torso on a 46 pixel tall grid. Keep the small feet, leg separation, height, relaxed calm poses, background transparency and stepped thrones. Retain plain profile faces with no eyes or mouths. Restrained clusters of midtones and flat muted colour. No hard outlines. No sharpening, extra highlights, patterns or grain. Everything is simple pixel art.
Restore these distinctive details to BOTH views. From left to right, four columns:
1. Franklin D. Roosevelt, medium build. Banded grey fedora, tiny rimmed spectacles, tailored navy suit with a visible ivory shirt collar, a narrow brick-red tie and pale shirt cuff. Thin brown cane in standing view.
2. Ernest Hemingway, the broadest of the four. A CLEARLY VISIBLE FULL WHITE BEARD AND WHITE MOUSTACHE extend from his cheeks to below the chin, silver-white hair, tan skin. The bright ivory beard is distinct from both his face and his darker oatmeal roll-neck fisherman's jumper. Give the jumper a subtle ribbed collar, waist and cuffs. Brown slacks. Small open oxblood book with cream pages in his hands when standing.
3. Walt Disney, medium build. Swept dark hair, tiny pencil moustache, warm chestnut suit jacket, clearly visible lapel, cream shirt, thin dark tie, charcoal slacks. Holding a small silver film reel with four openings in standing view like Pelé holds his football in image 3.
4. Martin Luther King Jr., solid build. Short dark hair and neat moustache on dark brown skin. Charcoal suit with distinct lapels, white shirt, dark tie and shirt cuffs. When standing, gesture gently with one hand while holding light speech notes at his side in the other.
Lay out as a grid of EXACTLY two rows of four, with even spacing and generous transparent gutters. Top row standing facing RIGHT, heads level and feet on the same baseline. Bottom row the matching four men all seated facing RIGHT with hands in lap on matching high backed stepped dark teal, gold and rust thrones. All eight sprites visible in full. No lettering, borders, captions, ground or shadows.
```

</details>

Each grid cell takes its colour from the visible area of the source artwork it covers. This preserves muted transitions in hair and fabric. The final [PNG files](../public/art/figures/) have fully opaque or transparent pixels and use the same rendering as the original sprites.

<details>
<summary>Earlier prompt for the six slimmer pairs</summary>

```text
Edit this single sheet of historical pixel art sprites for a tiny history quiz.
Image 1 is the edit target. Redesign only the first SIX pairs. Omit Elvis (seventh pair) from the new sheet. Image 2 is the APPROVED art style, proportions, small heads and natural gentle pixel edges. Image 3 is another example of the style and the reference for layout.
Match the thin realistic adult body proportions of images 2 and 3 very closely. The figures in image 1 are much TOO CHUNKY. Redraw them with SIGNIFICANTLY slimmer silhouettes, small heads like Steve Jobs and Pelé, compact hair, slender shoulders and hips with breathing room around the arms. Make each head only about one sixth of the total standing height in width. Plain mostly featureless faces, facing right in complete side profile. Relaxed posture, subtly bent elbows, long looking legs, fine distinct calves with little gaps, tiny hands, small matching feet both facing right with toes sticking forward. The queen's fine legs and heels are a good reference for women. No huge clumps of shadow. Use gentle muted colour clusters. One or two subtly different middle shades along edges and between limbs, like the soft detail of Mandela's hair. Handcrafted 46-pixel-high low res game sprite style just like image 2. No digital sharpening, no contour lines, no bright highlights, no black rims, no vector look. Make all six slim with variation in stance.
This is a wide transparent sprite sheet, in a tidy grid of EXACTLY TWO rows by SIX columns, generous blank space between. All standing figures share the same height at the top, with feet flat on the same baseline. Directly beneath each, the SAME person, same slim profile on the same stepped gold / dark teal / rust historic throne as in image 2. The seated people should have small heads too, knees bent and hands in laps just like image 2. Entire bodies visible, from head to toe.
The six columns in order, both rows: Franklin D. Roosevelt in grey fedora and navy suit with thin cane and tiny spectacles, Ernest Hemingway white beard cream pullover brown slacks reading a little book with dusky red covers, Walt Disney brown jacket slate grey trousers pencil moustache cradling a silver film reel at his side like Pelé and the ball, Rosa Parks small low hair bun glasses dark teal knee-length dress with little handbag, Marilyn Monroe short blonde curls soft rose evening dress with an ivory stole and delicate heels, Martin Luther King Jr. in dark grey suit with one hand giving a speech gesture and off-white notes held at his side. Standing props only.
Draw only these 12 sprites, no words, no captions, no borders, no shadows on floor or scenery. Transparent background.
```

</details>

### South America

The [1 January line-up](south-american-lineup.png) pairs the standing and seated portraits in birth order. The built-in image generator used the [modern sheet](modern-figures.png), [approved portraits](sprite-reference.png) and [US line-up](american-lineup.png) for the original seven. The four-person sheet used the original South American line-up as its third reference. Each pose was sampled on a 46-pixel grid and indexed to at most 16 colours including transparency. The final pass restored the shared throne and refined details such as Pinochet’s dark glasses and Ronaldo’s Golden Boot.

Both poses of Pedro II, Alberto Santos-Dumont, Isabel Allende, Shakira and Gabriela Mistral remain in the [sprite library](sprites/index.html).

<details>
<summary>Built-in image prompt for Augusto Pinochet</summary>

The references were the [US line-up](american-lineup.png), [approved portraits](sprite-reference.png) and the previous South American line-up. The [University of Chile](https://palabrapublica.uchile.cl/la-mirada-con-lentes-oscuros/) discusses the photograph with folded arms and dark glasses.

```text
Edit the first reference sprite sheet to a single matching pair of static portraits of Augusto Pinochet, the Chilean military dictator. Image 2 shows the approved proportions and degree of softness, image 3 is the South American set the pair will belong to. Match the original chunky pixel grid and plain near-profile faces of this game.
Square transparent sheet. Exactly two separate full-length sprites side by side, standing at left, seated at right. Large clear gap in between. Both in strict near profile facing RIGHT. Same baseline and same head size. Keep every pixel of the cap, shoes, throne and all four edges in view.
Older adult man of stocky build, warm medium-light tan skin, a small patch of short grey hair at the back, a small neat greying moustache. His distinctive dark sunglasses over a plain, featureless pixel face. Grey-green Chilean army tunic, matching pressed straight trousers, black shoes, muted scarlet collar tabs, black tie and a few tiny dull-gold pixels for epaulettes and one small row of ribbons. Grey-green peaked military cap with a dark band, small warm gold badge and short black peak. Understated, factual historical portrait. In the standing version the arms are folded over his chest, like his well-known photograph in sunglasses. Near sleeve and compact hand must read clearly in profile. Shoulders relaxed. Straight legs together with a narrow gap at the ankles and two small planted black shoes. The seated version wears exactly the same attire and sunglasses. He sits upright with hands resting on lap, knees bent, feet planted, on the same stepped dark teal throne as the reference with square armrest, muted ochre-gold trim and rust-red upholstery.
Draw both like native 46-pixel-high sprites enlarged with nearest neighbour. His head is 8–10 pixels wide. Use very restrained shapes, large flat areas of muted colour and just two or three shades per material. No black outlines, realistic faces, added fine details, extra props, flag, weapon, dramatic lighting, ground shadows, background, numbers, labels or letters. Transparent background.
```

</details>

<details>
<summary>Built-in image prompt for Mistral, Escobar, Chávez and Ronaldo</summary>

```text
Edit image 1, the two-row Chronicular portrait sheet, into a FOUR-column sheet with four new people, keeping its precise standing and seated poses, pixel scale, gentle colour shading, blank faces and the design of the thrones. Use image 2 for the exact proportions of the four figures. Image 3 shows the other people from this same South American set to match. These are static game portraits.
Output ONE landscape sheet, transparent background, exactly four equally wide columns and two rows giving eight tiny full-length portraits. At the top, four people standing, with feet on a common baseline. Under EACH one the very same person in the very same clothes sits upright on the original stepped dark petrol-teal throne, with square armrest, rust-red cushion, and old gold trim. Strict side view. Every head, knee and shoe points RIGHT. Keep clear space around each sprite, especially between rows and around the outer edges. Hair, props, feet and thrones completely visible. Same order in both rows.
1. Gabriela Mistral, older Chilean poet. Swept-back silver-grey hair in a small low bun, warm light brown skin. A long, dark ink-blue coat and skirt to mid-calf, ivory scarf folded around her neck, short dark shoes. She holds a small closed wine-red book with cream pages near her waist.
2. Pablo Escobar, stocky middle-aged Colombian with wavy dark-brown hair and a thick dark moustache. Warm medium tan skin. A slightly rounded belly. Cream short-sleeve polo with a navy and muted teal horizontal stripe across the chest, blue jeans, white trainers, hands resting naturally. No props.
3. Hugo Chávez, broad brown-skinned Venezuelan president. Bright red military beret with a tiny gold pin, dark close-cropped hair underneath. Plain red button-up shirt with long sleeves, dark belt, plain charcoal trousers and black shoes. Hands at his sides. No props.
4. Ronaldo Nazário, athletic adult Brazilian footballer, warm brown skin. Very distinctive 2002 World Cup haircut, SHAVED head with just a short black crescent of hair right at the front above the forehead. Yellow Brazil football jersey with green trim, rich blue shorts, knee-high white socks, black football boots. Cradles a small golden boot trophy on a dark plinth in his hands at waist height, on his lap in the seated pose.
Work at the tiny human scale of the original, on a grid only 46 pixels high. The standing head is 8–10 pixels across. Very restrained flat colours, 2 or 3 shades per garment, subtle intermediate tones where the hair meets skin, the nearer leg a shade lighter. Legs close together with planted small feet, natural folds at knees. Only a few pixels per hand. No eyes or facial features, only the moustache on the second man. No outlines, shadows, lettering, badges with text, logos, stadium, baseline, labels, scenery or numbers. Pure stepped low resolution pixel art on real alpha transparency.
```

</details>

<details>
<summary>Original sheet for Eva Perón, Che Guevara and Diego Maradona</summary>

```text
Edit the first image, the wide two-row Chronicular pixel sprite sheet, to create a new, static South American history quiz sheet. Replace just the people in both rows with the seven below. Keep the exact sparse tiny pixel grid, the pose in each cell, the spacing, feet, seated positions, and identical stepped dark teal thrones with rust cushions, ochre-gold trim and square armrests. Image 2 is the approved reference for head and leg proportions, shading and blank faces. Image 3 is a further wardrobe and style reference, using ONLY its first two rows.
Very wide landscape transparent PNG. Exactly SEVEN evenly spaced columns and TWO horizontal rows with clear gutters. The top row shows all seven standing full-length, the bottom row matches those seven people in exactly the same order, each seated on a high-backed throne. The same hair, colours, props and clothes throughout each column. STRICT RIGHT-FACING PROFILE for each head, body, knee and foot. Keep all seven pairs visible head to toe, with a margin around the sheet. All crowns of the thrones align, as do the soles of the shoes along each row.
Left to right in BOTH rows
1. Pedro II of Brazil, a dignified older emperor with swept silver hair and a full long silver-white beard, deep forest green imperial mantle with ochre-gold trim, a small ivory feather shoulder cape, dark formal trousers, black shoes. No crown.
2. Alberto Santos-Dumont, slim dapper aviator. Light tan Panama hat with a brown band and turned-down brim, small dark moustache, neat pale cream linen suit with brown waistcoat, dark slim tie, dark shoes. Tiny gold watch on his wrist.
3. Eva Perón, blonde hair drawn back smoothly into a neat low bun, tailored powder-blue fitted jacket with a little ivory brooch, matching below-knee skirt, pale court shoes. Small ivory folded paper in hand.
4. Che Guevara as a young adult with a black beret, one tiny gold star on the beret, shoulder length wavy black hair, short dark beard, olive drab military fatigues with a brown belt and dark boots. Empty hands.
5. Isabel Allende, petite mature novelist with chestnut-brown bobbed hair and fringe, vermilion blazer over black top and slim dark plum trousers, black shoes. Cradles a dark teal hardback book with a pale edge against her torso.
6. Diego Maradona, compact and athletic, thick curly black hair, tan skin. Argentina's pale sky-blue and white vertically striped football shirt with a black captain's armband, black shorts, tall white socks and black boots. Cradle a small black and white football at the hip like Pelé.
7. Shakira, adult Colombian singer with thick cascading honey-blonde wavy hair to the waist, warm tan skin, a fitted burgundy concert top and dark flared stage trousers with a fine ochre belt. Small charcoal microphone in hand, low by her hip.
Style locked to the bundled original figures. As if drawn only 46 pixels tall with 8-pixel-wide heads, enlarged with nearest neighbour. Soft muted colours in a few flat areas with two or three shades per fabric. Hands a few pixels, featureless warm skin, no eyes, no expressions. Vary the build and stance. Allow just a sliver of light between ankles. The nearer leg is slightly lighter in both poses. Unmistakable square pixels. Absolutely no text, no labels, no scenery, no drop shadows, no texture, no gradients, no outlines or borders, no other people, no other row. True transparent background.
```

</details>

### 2 January

The [Renaissance line-up](renaissance-lineup.png) reuses Michelangelo and Elizabeth I from [27 December](#27-december), including their placement animations. The [portrait prompts](renaissance-sprites.md) cover the other five pairs. Each pose uses the same 46-pixel grid and at most 16 colours including transparency.

Botticelli, Machiavelli, Raphael and Copernicus remain in the [sprite library](sprites/index.html) for future rounds.

### 3 January

The [Asian history line-up](asian-history-lineup.png) shows the seven pairs in birth order. The [portrait prompts](asian-history-sprites.md) cover the original sheet and the new pairs for Lee Kuan Yew and Jackie Chan. Both poses of José Rizal and the 14th Dalai Lama remain in the [sprite library](sprites/index.html) for future rounds.

### 4 January

The [seven women](women-lineup.png) appear in birth order. Princess Diana keeps her original portraits and [placement animation](../public/art/figures/diana-princess-of-wales-placement.webp). The [portrait prompts](women-sprites.md) cover the original sheet and Whitney Houston. Rihanna’s portraits remain in the [sprite library](sprites/index.html).

### Ferdinand Magellan

Magellan’s [standing](../public/art/figures/ferdinand-magellan-standing.png) and [seated](../public/art/figures/ferdinand-magellan-seated.png) portraits are in reserve. His [birth year is approximate](https://www.npg.org.uk/collections/search/person/mp72990/ferdinand-magellan). Use `"approximate": true` when scheduling him.

In the [placement preview](ferdinand-magellan.gif), he lifts a [mariner’s astrolabe](https://exploration.marinersmuseum.org/object/astrolabe/) by its ring, adjusts the sight with his free hand and holds it at eye level. The [16-frame strip](../public/art/figures/ferdinand-magellan-placement.webp) starts with the supplied standing sprite.

The built-in image generator used the [Renaissance sheet](renaissance-figures.png), [approved portraits](sprite-reference.png) and [2 January line-up](renaissance-lineup.png).

```text
Edit the first reference, the Chronicular Renaissance sheet, into one pair of static portraits of the Portuguese navigator Ferdinand Magellan. Image 2 shows the approved scale, plain profile faces, posture and original throne. Image 3 shows the colours and proportions of his Renaissance contemporaries. Copy the softly stepped pixel style and proportions of these examples exactly.
Square transparent PNG. Just TWO large separate pixel sprites side by side. On the left the full-length standing portrait. On the right the matching seated portrait on the same stepped dark teal throne with ochre trim, rust red upholstery and square armrest as the first reference. Both face RIGHT in near profile with noses, knees and feet pointing right. Both share the same baseline. Show the whole of each including cap and shoes, with a wide transparent gap and generous padding on all sides.
A mature sailor with a low soft black flat cap, dark chestnut hair behind his ear, a full tapered chestnut beard slightly longer at the chin, a simple blank warm tan face, small ivory linen collar behind the beard. Medium build, upright and relaxed. A sea blue-green velvet doublet, muted blue-black sleeveless knee-length overgown with a narrow strip of warm tawny fur trim, brown leather belt, charcoal hose and small worn brown leather shoes. His near elbow bends a little. In his hand a small round brass mariner’s astrolabe, held by the top ring and hanging vertically just in front of his belt. A simple ochre circle with a golden diagonal bar and dark cutouts, about 7 pixels across. Rest it over his knees in the seated pose. Both poses have the same features, costume and colours.
Work on the original 46-pixel-high grid from image 1. Head including hair about nine pixels wide. Small hands. Slightly lighter nearer leg, narrow gap at ankles. Restrained palette, broad flat shades, very sparse detail, a few intermediate tones at folds and hairline. No eyes or mouth, no outlines, no gradients, no scenery, no shadow or glow, no ground or base, no text. Full alpha transparency around each silhouette.
```

## Panorama

```text
Use case: style-transfer. Transform the first supplied image (the little cabin in the snow) into a very wide panoramic environmental background strip for a historical side-view pixel game. Replace its small cabin and figures and treeline with a continuous ancient-to-modern city on the far bank, retain the wonderful spare, graphic, atmospheric quality of that shot. Use the second supplied image (airship) as palette and lighting reference only. The picture itself must contain no airship, no individuals, no graphics or UI.
Wide 3:1 landscape. THIS IS ONE CONTINUOUS INHABITED WORLD. Orthographic side view from afar. A thin uninterrupted horizontal strip of icy pale ground at the VERY BOTTOM (bottom 3% only). Everything above is a layered skyline receding into a calm, misty pale blue-green sky. The varied skyline rises high on the far left and right edges but falls LOW through the middle, making an extremely wide shallow U, so the upper middle 70% stays empty sky. Use the whole width edge to edge. The silhouettes, building scale, overlapping hills and restrained light are everything.
From left to right through time: left edge group of slender dark date palms on a rocky bank with two large monumental sunlit sandstone pyramids rising behind them in the distance. Small weathered columned Greek temple perched on a low rocky bluff, scattered cypress, then the long arcade of a slender old Roman aqueduct bridging the gap. A low cluster of pitched rooftops, a distant walled hill town with a few needle-thin medieval spires and one faded red pennant in the middle valley. Then an old Italian city with warm copper domes and a bell tower. Farther right it becomes an industrial city with a slender iron lattice Eiffel tower and smokestacks giving off a thin trail of steam. Very right edge: a strip of modern stepped Art Deco skyscrapers and slender glass towers soaring out of the haze with glints of warm ivory and a few tiny ochre window lights. Mix trees and rooftops together beautifully. Make varied large shapes and graceful gaps. The bridges, tiny patterns of windows and distances between buildings must feel real. No isolated icons, no outlines or black. Exquisite cinematic pixel composition, refined and quiet.
Extremely deliberate authentic LOW RES pixel art like the original little cabin, landscape as if drawn by hand at 720x240 and enlarged NEAREST NEIGHBOUR, blocky crisp square pixels on a consistent grid. Understated, a handful of flat colours per layer. A dramatic long slant of low golden late-afternoon sunlight from the upper left. Warm pale ochre stone highlights, dusty rose copper roofs, pale amber glints on one side of the buildings. Shadows of cool muted blue slate and smoky petrol teal. Multiple distinct flat silhouettes in increasingly pale desaturated celadon as they recede, inky eucalyptus thickets at the near banks. The expansive sky is a pale faded celadon blue like the reference with just a few long, weathered horizontal pale peach cloud streaks low in the sky at the edges and a few tiny dark pixels for a flock of migrating birds. No giant puffy clouds. NO noise, dithering, painterly brushwork, gradients, blur or soft focus. No frame, no bars, no lettering. It should look like a masterfully art-directed pixel game on a quiet winter afternoon.
```

## Foreground

```text
Use case: style-transfer, foreground cutout for a game. Using image 1 as the exact world and lighting to match, turn it into a matching, much closer pixel-art foreground layer ONLY. Remove the entire sky, city, horizon, and all buildings; keep only the close rocky banks on the two lower corners and bring them forward. The cliff and shrubs on the bottom LEFT edge and bottom RIGHT edge, with a WIDE EMPTY TRANSPARENT space between. Add the following two side-view details to these banks as described below. Image 2 with the cabin is a very important reference for the exact sparse, restrained, chunky low-res pixel treatment of objects and snow.
Composition: super wide 3:1 strip, TRANSPARENT PNG. Must touch left, right and bottom edges. All the art confined to the outside fifth of each side. Centre 60% is 100% transparent all the way to the bottom so a game character can stand between. Almost all of the top half is transparent too. The only pieces in the image are two small groups of objects at the extreme left and extreme right, facing inwards.
At the extreme LEFT (about 6 percent across): a solitary BROKEN fluted classical column stump rising about half the height of this frame, with a small curl of trailing dark ivy, beside a fallen block or two of buff limestone on the leftmost bank. It catches a patch of warm peach sunlight, with one side in deep muted blue teal shadow. A cluster of angular boulders at its foot, dark petrol shrubs, pale hints of dusty mint frost on the ground, silhouettes of a few sprigs of wild golden grasses and reed stems. The bank falls away into flat quiet ground, tumbling down to nothing VERY quickly 20 percent of the way across.
At the extreme RIGHT (about 94 percent across): a single beautifully simple slender dark petrol teal antique street lamp with glowing soft amber square lantern, and descending from its foot to the right edge a short section of wrought iron fence. Lamp is about 55 percent of frame height. More dark layered eucalyptus bushes and a few windswept amber reeds and dusty ice-blue stones at the bottom of the bank. Mirror the slope at the left, end the bank before it encroaches on the central 60%.
A perfectly crisp, elegant, minimal two-dimensional SIDE VIEW, genuine LOW resolution chunky pixel art, like image 2. A few large solid flat shapes, stepped square pixels. As if meticulously made on a coarse 480x160 pixel grid and scaled up nearest neighbour. Limited colours, no outlines. Dark silhouettes of desaturated deep teal, slate and greyed sage with a few tiny honey gold, light peach and faded ivory highlights. Serene, wintry late afternoon, quiet weathered beauty. No faux gradients, no bloom, no painterly texture or pixel noise. No additional objects, no people, NO SKY, no city, NO BACKGROUND, no drop shadow or lettering or frame. Real transparent background with alpha.
```

## Bay

```text
Use case: precise-object-edit and outpainting. This is the existing pixel art backdrop of a history game. Extend its canvas DOWNWARD, to make a landscape picture roughly 3:2 wide. Keep its entire full-width panoramic city and sky intact across the top, every building and every period in the same order and at the same scale, all the way to both edges. Keep the large open pale celadon sky, thin clouds, birds, warm early sunlight, restrained palette and exact crisp retro pixel technique.
The ONLY change is the coast and a generous new expanse of peaceful sunlit turquoise ocean below the city, occupying the lower 55-60% of the final image. Replace the ruler-straight cut-off below the city with a distinctly CURVED, sweeping crescent shoreline. Looking out across an enormous sheltered bay ringed by the civilisation of the world. The shoreline is highest in the middle on the distant shore of the town, bows down on both the left and right sides and sweeps all the way towards us along the two extreme edges. A beautiful clear arch shape ∩, with a broad open middle. Continue the slopes beneath the pyramid and the towers toward us into two stepped narrowing rocky headlands, little terraced limestone ledges, tufts of eucalyptus and cypress at their edges. Low irregular rocky promontories ending at the far left and right edges about two thirds down the whole picture. Make the curving coastline visually striking. Tiny natural irregularities, light catching on water just around the rocks, dark teal shadow here and there. NO straight horizontal edge below the city.
A restrained, beautiful luminous ocean. Vary the water from medium blue-green near the far coast to much lighter, glassy seafoam turquoise in the shallows across the foreground. Little vertical reflections directly below the coast breaking into horizontal pixel marks of blue slate, jade, cream and soft gold. Fine horizontal bands of ripples, a few tiny pale sunlit glints, concentrated near the two sides. Keep ALL of the middle and lower centre of the water wide open and quiet, clear light aqua with minimal texture as a calm surface for gameplay, unobstructed, plenty of negative space. Pure open water to the bottom edge, fading to a very light, near-solid mint turquoise at bottom centre. No islands, no boats, no characters, no animals, no additional objects or close foreground, no text, lettering, game elements, lines or borders. NO photoreal water or lens effects. Everything in the same elegant low-resolution square pixel art as the supplied image, limited colour, stepped edges, crisp, no painterly noise, no dark outlines, no antialias or blur.
```
