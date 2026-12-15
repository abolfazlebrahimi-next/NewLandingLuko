#!/bin/bash
# Generate 7 individual 3D cartoon student characters on chroma green background
OUT=/home/z/my-project/assets_raw
mkdir -p $OUT

STYLE="3d animated movie style character, young university student, upper body portrait from waist up, isolated on flat solid pure chroma key green background color 00FF00, bright cheerful expression, soft even studio lighting, vibrant saturated colors, high quality 3d render, sharp details"

declare -A PROMPTS
PROMPTS[c1]="young man with short dark brown hair and black rectangular glasses, teal t-shirt with backpack strap over shoulder, right arm raised high pointing straight upward with index finger, excited open mouth smile, $STYLE"
PROMPTS[c2]="young woman wearing backwards orange baseball cap, brown ponytail, wide joyful laughing smile, light blue hoodie, one arm raised pointing upward, $STYLE"
PROMPTS[c3]="young man with short curly dark hair, light brown skin, forest green t-shirt, both fists raised in celebration, big cheerful grin looking up, $STYLE"
PROMPTS[c4]="young woman with voluminous big curly brown hair, large round pink framed glasses, cream knitted sweater, index finger pointing straight up, huge delighted smile showing teeth, $STYLE"
PROMPTS[c5]="young man with short black hair, white ski goggles pushed up on his forehead, coral orange casual shirt, confident closed smile, facing forward, arms at sides, $STYLE"
PROMPTS[c6]="young black man with short black hair and round glasses, bright orange t-shirt with backpack straps, huge white toothy smile, one hand raised pointing upward, $STYLE"
PROMPTS[c7]="young man with big fluffy curly brown afro hair, tan skin, mustard yellow t-shirt with green backpack strap, index finger pointing up, cheerful wide grin, $STYLE"

for c in c1 c2 c3 c4 c5 c6 c7; do
  if [ -s "$OUT/$c.png" ]; then echo "skip $c (exists)"; continue; fi
  echo ">>> generating $c"
  z-ai image -p "${PROMPTS[$c]}" -o "$OUT/$c.png" -s 864x1152 && echo "OK $c" || echo "FAIL $c"
done
echo "--- done ---"
ls -la $OUT
