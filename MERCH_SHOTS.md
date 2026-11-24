# Product shot prompts

Fourteen images — front and back for each of the seven pieces — in one
consistent style, so the shop grid stops looking like seven photographers
turned up on different days.

The problem being solved is **inconsistency**, not quality. The current
mockups sit on a teal background, a cobalt one, mid-grey, white studio,
concrete, and two are on models. In a four-across grid that reads as a
mistake. The reference the client supplied (Visionnaire) is the opposite:
every garment on the same near-white, same crop, same light.

---

## Before generating: read this

These images will stand in for **real garments that get shipped**. A
generated image is a plausible t-shirt, not the one in the parcel. Before
any of these go on the live store, check each against the original mockup
in `public/img/shop/` for:

- print **placement and scale** (chest print vs full front, how high it sits)
- **exact wording** — generators reliably mangle small type, and five of
  these carry scripture references
- **garment colour** — "black" drifts to charcoal, "white" to cream
- **garment type** — a crewneck sweat is not a hoodie

Anything the generator can't hold accurately is better cropped out than
shipped wrong. If a verse line comes out garbled, regenerate without it
and let the product page carry the verse — the site already renders it
from `merch.ts`.

---

## The house style

Paste this with every prompt. It is the whole reason the set hangs
together:

```
Studio product photograph of a single garment, laid flat and shot
straight down, centred. Plain near-white background (#F4F4F2), seamless,
no props, no model, no hanger. Soft even diffused light from the front,
one gentle contact shadow directly beneath the garment, no harsh
highlights. Garment fills about 80% of the frame with even margins.
Sleeves relaxed and symmetrical. Fabric reads as cotton jersey with
natural, subtle folds — not ironed flat, not crumpled. Print is crisp,
correctly scaled, and sits naturally on the fabric weave. Colours
accurate and neutral, no colour cast. Sharp focus throughout.
4:5 portrait, high resolution, e-commerce catalogue photography.
```

**Negative prompt** for every one:

```
model, person, hands, mannequin, hanger, props, plants, shadows across
the garment, coloured background, gradient background, watermark, text
outside the print, extra garments, wrinkled mess, logo on the sleeve,
tag visible, oversaturated, HDR, vignette
```

---

## 1. Not Hidden · The Glow Tribe · `not-hidden`

**Front**
```
White cotton crew-neck t-shirt. Centre chest print: the words "NOT HIDDEN"
in a bold condensed display face, burnt orange, with a small green seedling
growing from the top of the lettering and an orange root system spreading
beneath it. Two small lines of fine dark grey text below the roots.
```
**Back** — plain, no print:
```
White cotton crew-neck t-shirt, back view, no print, plain blank back.
```

## 2. Created for Good Works · The Glow Tribe · `created-for-good-works`

**Front**
```
White cotton crew-neck t-shirt. Centre chest print: "Created for" in an
orange handwritten script, above "GOOD WORKS" in heavy bold orange
sans-serif. Below it, a fine single-weight black line drawing of a figure
building a sandcastle with a trowel. Two lines of small grey text beneath.
```
**Back** — plain.

## 3. Lights Camera Shine · The Glow Tribe · `lights-camera-shine`

This one is a **back print**. The front is the plain one.

**Front** — plain:
```
White cotton crew-neck t-shirt, front view, no print, plain blank front.
```
**Back**
```
White cotton crew-neck t-shirt, back view. Large centred upper-back print:
a black and white film clapperboard reading "LIGHTS CAMERA SHINE" in bold
white type on black bars, with a studio fresnel lamp above it casting
yellow rays outward. Small text beneath reading "MATTHEW 5:16".
```

## 4. Not Of This World · Omnidot · `not-of-this-world`

**Front**
```
Dark charcoal grey cotton crew-neck t-shirt. Centre chest print: "NOT OF
THIS WORLD" in bright lime green graffiti-style brush lettering, stacked
on three lines, with "THIS" smaller and set in a lighter italic script
between the two heavier lines.
```
**Back** — plain, charcoal.

## 5. King of Kings · Omnidot · `king-of-kings`

**Front**
```
Black cotton crew-neck t-shirt. Large centre chest print: a white and
black chess king piece wearing a red crown of thorns, set inside a thin
red playing-card border with a small "K" and heart symbol in the top-left
and bottom-right corners. A red banner across the middle reads "KING OF
KINGS" in white type.
```
**Back** — plain, black.

## 6. One God One Majesty · Omnidot · `one-god-one-majesty`

Note: this is a **crewneck sweatshirt**, not a t-shirt.

**Front**
```
Black cotton crewneck sweatshirt, ribbed cuffs and hem. Centre chest
print: "One God One Majesty" in a white handwritten script across three
staggered lines, with a small green circular mark between the words.
```
**Back** — plain, black sweatshirt.

## 7. Omnidot Hoodie · Omnidot · `omnidot-hoodie`

Name unconfirmed — see the open questions in `SHOP_SETUP.md`.

**Front**
```
Black cotton pullover hoodie with a white drawstring and kangaroo pocket.
Print on the left chest: a tall narrow vertical yellow rectangle panel
with bold black brushed lettering inside it, running vertically.
```
**Back** — plain, black hoodie.

---

## After generating

Export each at **1200 x 1500** (4:5), then:

```sh
cd site
# front
magick <generated>.png -resize 1200x1500^ -gravity center -extent 1200x1500 \
  -strip -quality 72 public/img/shop/<slug>-front.webp
# back
magick <generated>.png -resize 1200x1500^ -gravity center -extent 1200x1500 \
  -strip -quality 72 public/img/shop/<slug>-back.webp
```

Then re-seed Wix so the catalogue carries them:

```sh
node scripts/wix-seed.mjs            # dry run first, always
node scripts/wix-seed.mjs --delete-all --seed --yes
```

`src/data/merch.ts` needs its `images` arrays pointed at the new files
first — the seeder uploads whatever is listed there, in order, and Wix
uses the first as the main image.

One existing gotcha worth not reintroducing: **Created for Good Works**
currently has only a front+back pair in a single image, and a 4:5 centre
crop of a pair lands in the gap between the two shirts. Separate front and
back files fix that permanently.
