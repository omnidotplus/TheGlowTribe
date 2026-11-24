#!/usr/bin/env bash
# MERCH SHOTS — real artwork on generated blanks. 24 Nov 2026.
#
# The client's mockups are shot on six different backgrounds and two of them
# are on models, so the shop grid reads as a mistake rather than a style. The
# fix is NOT to regenerate the garments: a generated print is a plausible
# design, not the one in the parcel, and someone paying N25,000 should get
# the shirt they saw. So the photography is generated and the ARTWORK IS
# LIFTED FROM THE ORIGINAL MOCKUPS.
#
#   blank garment  <- generated, identical framing across the set
#   print          <- the client's own, keyed out of their mockup
#
# HOW THE KEY WORKS. Ink differs from fabric in one of two ways: it is
# saturated (the orange roots, the green graffiti) or it is far from the
# fabric's own luminance (dark verse text on white, white lettering on
# black). Fold shadows are neither -- they are near-neutral and close to
# the fabric value -- which is what separates ink from shading.
#
# Direction matters: on a white tee ink is DARKER than fabric, on a black
# tee it is LIGHTER. LIGHT_FABRIC per product picks which.
#
# Each print only ever returns to fabric the same colour it was lifted
# from, so whatever fringe survives the key is hidden against a matching
# ground. That is why the crops are per-product and tight: a crop that runs
# past the garment edge drags the backdrop in with it, and a mid-grey
# backdrop reads as ink.

set -euo pipefail
cd "$(dirname "$0")/.."

SRC=../glowtribe_merch
BLANKS=${BLANKS:-assets/blanks}
OUT=public/img/shop
WORK=$(mktemp -d)
trap 'rm -rf "$WORK"' EXIT

# name | source | crop WxH+X+Y (strictly inside the garment) | blank | light_fabric | print width | y offset
# STATUS, 24 Nov: THE BLANKS WORK. THE LIFT DOES NOT, except on
# not-hidden. Two rounds of crop boxes were tried -- hand-picked, which
# clipped five of seven prints, and auto-detected from the ink mask, which
# grabbed the teal and cobalt BACKDROPS and in two cases the whole model.
#
# The sources are the problem, not the method. Of the seven mockups: two
# are front+back pairs, so the centre of the image is the gap between two
# shirts; three are worn by a model, so the print is curved over a body and
# partly occluded; and the backdrops run teal, cobalt, mid-grey and white,
# which a luminance key cannot tell from ink.
#
# WHAT UNBLOCKS THIS: the source artwork. Someone designed these prints, so
# a PNG with transparency (or the AI/PSD) exists. With real art every
# composite is exact and these crop boxes stop existing. Until then the
# numbers below are approximate and the output needs checking by eye.
PRODUCTS=(
  "not-hidden|GLOWTRIBE-3.jpg|742x535+269+336|white-tee-front|1|430|360"
  "created-for-good-works|GLOWTRIBE-2.jpg|782x562+249+139|white-tee-front|1|420|360"
  "lights-camera-shine|GLOWTRIBE-4.jpg|767x833+244+210|white-tee-back|1|430|330"
  "not-of-this-world|OMNIDOT-1.jpg|538x660+247+160|charcoal-tee-front|0|330|360"
  "king-of-kings|OMNIDOT-3.jpg|674x811+272+232|black-tee-front|0|420|330"
  "one-god-one-majesty|OMNIDOT-4.jpg|620x660+190+160|black-sweat-front|0|380|370"
  "omnidot-hoodie|OMNIDOT-2.jpg|782x592+249+210|black-hoodie-front|0|200|330"
)

lift() {                      # src crop light_fabric out
  local src=$1 crop=$2 light=$3 out=$4
  magick "$src" -crop "$crop" +repage "$WORK/c.png"
  # saturated ink
  magick "$WORK/c.png" -colorspace HSL -channel G -separate +channel \
    -level 18%,45% "$WORK/s.png"
  if [ "$light" = "1" ]; then
    # dark ink on light cloth: keep only genuinely dark, not fold shadow
    magick "$WORK/c.png" -colorspace Gray -negate -level 48%,66% "$WORK/d.png"
  else
    # light ink on dark cloth
    magick "$WORK/c.png" -colorspace Gray -level 40%,62% "$WORK/d.png"
  fi
  magick "$WORK/s.png" "$WORK/d.png" -evaluate-sequence max "$WORK/a.png"
  magick "$WORK/c.png" "$WORK/a.png" -alpha off -compose CopyOpacity -composite \
    -trim +repage "$out"
}

for row in "${PRODUCTS[@]}"; do
  IFS='|' read -r slug src crop blank light pw py <<< "$row"
  front_blank="$BLANKS/blank-$blank.webp"
  if [ ! -f "$front_blank" ]; then
    echo "  skip $slug — no blank at $front_blank"; continue
  fi

  lift "$SRC/$src" "$crop" "$light" "$WORK/print.png"
  magick "$WORK/print.png" -resize "${pw}x" "$WORK/fit.png"
  magick "$front_blank" "$WORK/fit.png" -gravity north -geometry "+0+$py" \
    -composite "$WORK/full.png"

  magick "$WORK/full.png" -resize 1200x1500^ -gravity center -extent 1200x1500 \
    -strip -quality 72 "$OUT/$slug-front.webp"

  # the opposite face: blank, and the one product whose print is on the back
  back="${blank/front/back}"
  [ "$slug" = "lights-camera-shine" ] && back="white-tee-front"
  if [ -f "$BLANKS/blank-$back.webp" ]; then
    magick "$BLANKS/blank-$back.webp" -resize 1200x1500^ -gravity center \
      -extent 1200x1500 -strip -quality 72 "$OUT/$slug-back.webp"
  fi
  echo "  $slug"
done

echo "done -> $OUT/<slug>-front.webp / -back.webp"
