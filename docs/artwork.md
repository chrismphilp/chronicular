# Chronicular artwork

[View all 16 figures in both poses](figures.png)

The built-in image generator made the standing sheet using the person beside the cabin in the supplied reference. The seated sheet uses the standing one as its source. Each sheet has two rows of eight. The game ships individual low-resolution indexed PNG files in `public/art/figures/` named `{id}-standing.png` and `{id}-seated.png`. The browser scales them with nearest-neighbour rendering.

The skyline and foreground are hand-drawn SVGs in [skyline.svg](../public/art/skyline.svg) and [garden.svg](../public/art/garden.svg). Their stepped paths render at the screen’s resolution with crisp edges. The foreground adjusts the column, lamp and grass on portrait screens to keep the centre clear. [Scenery](../src/art/Scenery.module.css) positions the landscape, sun, birds and clouds. All artwork ships with the game.

## Standing figures

```text
Use case: style-transfer and background extraction. Edit the human sprite in the input image. The only subject to retain is the ONE SMALL MAN standing just right of the cabin. Identify his very specific spare pixel proportions, tiny rectangular head, thin long arms, long legs and coat. Remove everything around him. Make 16 historical costume variants of that same tiny silhouette as a clean game sprite sheet. A very wide 2.5:1 landscape image of transparent cutouts, exactly two horizontal rows of eight standing human sprites per row. Evenly spaced, clear separation. No floor or shadows. Each adult human should have the original's lanky proportions (7–8 heads tall, shoulders only 2 heads wide, stance relaxed and interesting), same low-res graphical language. TINY FEATURELESS heads no eyes no mouths. Show them standing, 3/4 SIDE VIEW mostly facing to the RIGHT with body facing right. Let hair or hat and shape of costume do all the work. Left to right EXACT CAST:
TOP ROW, 8 adults:
1 Cleopatra in cream linen Egyptian column dress with dark teal Egyptian bob and narrow gold diadem and collar.
2 Leonardo da Vinci in an ochre-burgundy scholar robe with dark red flat cap, long grey hair & long white beard, holding a book.
3 Joan of Arc with short dark bob hair, soft blue silver plate armour, dark blue medieval tabard, sword pointed down.
4 Napoleon Bonaparte in his huge very wide black bicorne hat, dark navy military coat with gold epaulets, pale breeches, boots and hand in waistcoat.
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
Match the reference! Tiny understated graphic pixel people, angular flat planes of color. True low resolution, just 12 x 38 logical pixels each at maximum, huge solid square pixels on a coarse grid. 5 colors per figure. Mostly deep blue teal shadows and desaturated midtones with a small contrasting muted costume accent. NO outlines of any kind. No black edging or contours. No intricate detail, no shading gradients, no rendered highlights, no anime, no chibi, no caricatures, no cuteness, no enlarged heads. No text or numbers or lines. Same size scale and same two baselines. All 16 COMPLETE, leave ample transparent padding between and around every sprite.
```

## Seated figures

```text
Use case: precise-object-edit. Edit this transparent sprite sheet. Each of the 16 tiny people must now be SEATED ON A THRONE in the same position in the grid. Only change the pose and add a simple chair. EXACTLY 2 ROWS OF 8. Keep identical characters, their order, proportions, color blocks, profile, tiny featureless heads, costumes, silhouettes and low resolution. Each adult sits upright, in SIDE PROFILE facing to the RIGHT, knees bent forward and feet down on the floor, hands on lap or arms of chair. They all sit on the SAME understated architectural throne with tall narrow back and armrests. Minimal dark ocean teal with muted mustard-gold inset stripe and subtle terracotta upholstery. The chair is beautifully designed with simple geometric steps at the top, like a piece from this same quiet pixel world. No ornate details. In profile show the backrest on the left, legs extend to the right. Each character + throne is distinct and separate, isolated by generous empty TRANSPARENT space from others.
Order as input: row 1 Cleopatra, Leonardo da Vinci, Joan of Arc, Napoleon, Elizabeth I, Einstein, Lincoln, Caesar. Row 2 Alexander the Great, Genghis Khan, Henry VIII, Shakespeare, Ada Lovelace, Marie Curie, Frida Kahlo, Neil Armstrong. Same costumes as the given sprites, absolutely no redesign. Keep exactly the flat angular minimalist pixel art with no outlines. No eyes, facial details or expressions. No gradients, no blur, no texture, extremely limited palette and very few details. Keep adult proportions. No shadows. No floor. No backgrounds. No lettering, labels, lines or grid. Wide landscape 2.5:1 composition, icons aligned to a grid with margin between. Include every throne and feet, no clipping.
```
