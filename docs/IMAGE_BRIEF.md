# KayClass image brief (for ChatGPT image generation)

Goal: interface artwork only. Lesson resources and vocabulary art come later.
**Do not worry about exact pixel sizes.** Generate at ChatGPT's native size and send the files named exactly as listed below. I will resize, crop and compress them to the specs and wire them in (`npm run art:check` verifies).

## How to work (important for consistency)
1. Open ONE new ChatGPT chat for this whole brief. Paste the **Style block** first, then say: "Remember this style for every image in this chat."
2. Do **Step 0 (style test)** and send it to me before generating the rest. I will tell you what to adjust, which is cheaper than redoing 20 images.
3. Generate each image with its own prompt below. If one drifts, say "same style as the first image, but ..." rather than starting a new chat.
4. Send each file named exactly as listed. Keep ChatGPT's original, unedited files too (rights record, see bottom).

## Style block (paste once, first)
> Editorial children's-book illustration with a hand-printed look: flat shapes of colour with very slight screen-print misregistration and fine paper grain INSIDE the shapes only. Limited palette, use only these colours and their lighter tints: deep forest green #1F4D3A, clay terracotta #B4532A, mustard #E3A91F, sky blue #2F6F9A, ink-dark #1C2723 (for outlines). Background is a perfectly flat, solid warm ivory #FBF8F1 with no texture, no vignette, no border and no shadow on it. Confident medium-weight outlines in ink-dark, slightly imperfect like a hand-cut linocut. Calm, warm, grown-up but friendly. NOT cartoonish, NOT glossy, NOT 3D, NOT Pixar, NO gradients, NO airbrushing, NO drop shadows, NO lens effects, NO text, letters, numbers, logos or watermarks anywhere, NO real people or existing characters or brands. Generous empty space around the subject.

## Step 0: style test (send me this first)
Prompt: *"[Style block] A single still life: one clay-terracotta mug of tea, one sharpened pencil lying beside it, and a small potted succulent. Centered, lots of empty space around."*
File: `style-test.png`

## Phase A: website interface (7 images)

| File | Shape / delivery | Where it appears |
|---|---|---|
| `hero-scene.jpg` | landscape 3:2 | behind the product previews in the home hero |
| `spot-learning.png` | square | header of the Curriculum page |
| `spot-resources.png` | square | header of the Resource library |
| `spot-play.png` | square | header of the Play page |
| `empty-search.png` | landscape 4:3 | when a search finds nothing |
| `state-notfound.png` | landscape ~10:7 | 404 page |

(The slot list lives in `apps/web/src/lib/art.ts`. The error page uses no image.)

**hero-scene.jpg**: *[Style block] A top-down flat lay of a primary-school teacher's desk, viewed straight from above. Warm ivory desk surface. Around the EDGES only, arranged loosely: a clay-terracotta mug of tea, a stack of three closed books (forest green, mustard, sky blue, spines facing the viewer), a wooden pencil tray holding five sharpened pencils, a small potted succulent, a pair of round wire glasses, a roll of washi tape, a wooden ruler, and three blank index cards. Keep the central 55% of the image calm and mostly empty, because interface screenshots will sit on top of it. Landscape 3:2.*

**spot-learning.png**: *[Style block] A single still life: an open picture book standing upright like a tent, with a tidy stack of three closed books beside it and a sprouting seedling in a small clay pot. Blank pages (use only simple colour shapes, no writing). Centered, square.*

**spot-resources.png**: *[Style block] A single still life: a neat stack of printed worksheets (show only abstract grey lines and simple colour shapes on them, no readable writing) held with a mustard paperclip, a pair of scissors with forest-green handles, one pencil, and a closed sky-blue folder leaning behind. Centered, square.*

**spot-play.png**: *[Style block] A single still life of classic wooden tabletop-game pieces: one six-sided die with plain dots, a clay-terracotta pawn, a mustard spinning top, and a sky-blue star-shaped token, arranged playfully as if just tossed. No screens, no controllers, no electronics. Centered, square.*

**empty-search.png**: *[Style block] An open, empty wooden tray seen from a three-quarter angle, with one pencil and a small magnifying glass leaning against the inside edge. The mood is "nothing here yet", gentle and a little humorous, never sad. Landscape 4:3.*

**state-notfound.png**: *[Style block] A row of three empty coat hooks on a wooden rail, with one forgotten striped scarf (clay and mustard) hanging on the middle hook and a lunchbox on the floor beneath. A small plain blank cardboard tag hangs from one hook (no writing). The mood is "lost and found", warm and gently funny. Landscape.*

## Phase B: Play game art (20 images). Send after Phase A looks right
These are for the game runtime. They will be embedded into the offline HTML files, so I will compress them hard.

### Four original characters (one per team colour)
Make each in its own sub-thread, starting with a reference sheet, then the four poses. Full body, feet visible, simple rounded shapes, same proportions and outfit in every pose, plain ivory background, square.

| Name | Animal and outfit | Team colour |
|---|---|---|
| Pepper | small fox, big ears, wears a clay-terracotta cardigan with two buttons | clay |
| Moss | tortoise with a tiny satchel; the shell has green stripes like book spines | forest |
| Juniper | tall slim heron with round glasses and a sky-blue bow tie | sky |
| Biscuit | hedgehog in a mustard knitted hat and scarf | mustard |

Poses for each (files `pepper-idle.png`, `pepper-cheer.png`, `pepper-think.png`, `pepper-oops.png`, and the same for `moss-`, `juniper-`, `biscuit-`):
- **idle**: standing, relaxed, facing slightly right, gentle smile.
- **cheer**: both arms up, mouth open in a happy shout, small star shapes around.
- **think**: one paw/wing on chin, eyes looking up and to the side.
- **oops**: head tilted, one paw scratching the head, sheepish but cheerful (this is the "try again" pose, so it must never look sad or ashamed).

Prompt pattern: *"[Style block] Character reference: Pepper, a small fox ... [outfit]. Full body, [pose]. Keep exactly the same face, proportions and outfit as the reference sheet. Plain ivory background, no props except the satchel/outfit described."*

### Three environments (16:9, JPG, quiet centre so interface sits on top)
Use LIGHTER tints of the palette here, and keep the central 60% calm and nearly flat, with detail only at the edges and horizon. No characters, no text.
- `env-garden.jpg`: sunny garden meadow, a winding path, low rolling hills, a wooden fence and one round tree.
- `env-library.jpg`: warm reading nook, tall bookshelves on both sides (spines as plain colour bars), a round window, a patterned rug.
- `env-seaside.jpg`: calm seaside, soft dunes, a small striped lighthouse far away, a pale sea band.

### Six achievement badges (square, circular medals, ink outline, plain ivory background)
- `badge-bullseye.png`: a target with a star in the centre (first-try correct).
- `badge-onaroll.png`: three leaves stacked in a rising diagonal (streak).
- `badge-teamwork.png`: two jigsaw pieces joined (team play).
- `badge-bravetry.png`: a small flag planted on a hill (tried again and got it).
- `badge-finisher.png`: a ribbon rosette (completed a round).
- `badge-explorer.png`: a compass (tried a new mode).

## Rights and honesty notes
- Keep ChatGPT's original files and the chat history. Record the date and tool in the repo (I will add it to each asset's provenance).
- Check OpenAI's current terms for commercial use of generated images under your account/plan.
- Important for a publisher: in some places (for example the US) purely AI-generated images may not qualify for copyright protection, so you may not be able to stop others copying them. If the characters become core brand IP, have an illustrator redraw or substantially rework them. Treat this as a business decision, not a legal conclusion from me.
- Do not prompt with real artists' or brands' names, and do not accept an image that closely resembles an existing character.
