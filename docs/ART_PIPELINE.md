# ART_PIPELINE: from ComfyUI on your 4090 to pixels in the game

Every picture in the game is drawn in code right now, as a placeholder. Real art replaces it **one file at a time, with no code changes**: put the PNG in `public/assets/`, change its row in `data/assets.json` from `graybox` to `placeholder` or `final`, reload.

**Honest note.** ComfyUI could not be run where this was written (no GPU), so node and template names may differ in your install. The tools in `tools/art/` are tested.

## 1. What to use AI for
| Asset | Fit | Plan |
|---|---|---|
| Faces | Good | One approved calm face, then edits of it for hard and sad |
| Places | Good | Generate wide, crop, quantize |
| Film cards | Good | Stills. The game adds rain and sound |
| Items | Fair | Often faster by hand at 32x32 |
| Walking figures | Hard | Frames drift. The drawn ones are fine for a long time; clean up by hand in Aseprite or LibreSprite when you get there |
| Lettering | Poor | Add signs by hand afterwards |

## 2. Specs
| Row in `assets.json` | Size | File |
|---|---|---|
| `bg/<location>` | the location's width x 360 | one PNG. **Match the hotspots:** use the `rect` values in the location file as your layout |
| `prop/<name>_open`, `_shut` | as listed | PNG with transparency |
| `face/<person>_calm`, `_hard`, `_sad` | 72x72 | head and shoulders, light from the upper left |
| `face/<person>_<mood>` with a `talk` entry | 504x72 | seven 72x72 pictures side by side: mouth at rest, M, E, A, O, F, blink. See section 5, Talking face |
| `sheet/<person>` | 192x96 | three frames of 64x96, facing right: stand, step, other step. Feet on the bottom edge. Transparent |
| `sheet/<person>` with a `walk` entry | frames x 64, directions x 96 | one row per direction, one column per frame. See section 5, Full walk |
| `item/<item>` | 32x32 | transparent |
| `card/<name>` | 640x360 | |
Everything goes through the one 32-colour palette in `tools/art/palette.json`. That is what makes pictures from different days look like one game.

## 3. ComfyUI setup (Windows, RTX 4090)
1. Install ComfyUI: the Desktop app, or the portable Windows build (a zip with its own Python; unzip and run the `.bat` for NVIDIA). Keep it **outside** the game folder, for example `C:\ai\ComfyUI`.
2. Models (download into `ComfyUI\models\...` as the ComfyUI template tells you; the template offers to fetch missing files):
   - **Recommended: FLUX.2 [klein] 4B** (Apache 2.0). Fits the 4090 easily, fast, commercial use allowed.
   - FLUX.2 [klein] 9B, FLUX.1 [dev] and Kontext [dev] are **non-commercial** licences (see section 8). Fine for a free hobby game, but do not pick them if you might ever charge money.
3. In ComfyUI open Workflow, Browse Templates, and search "FLUX.2 klein" and "sprite". Run the text-to-image template first to prove the install.
4. Optional: a pixel-art LoRA for klein (search Hugging Face or Civitai). Check each LoRA's licence too.
5. Save your working graphs under `art/workflows/` in this repo (Workflow, Export). Do not commit model files (`*.safetensors` is in `.gitignore`).

## 4. The style lock
Paste this prefix in front of every prompt, and keep a short note of the seed and model for every keeper:
```
Hand-drawn adventure game art, 1991 LucasArts point-and-click era, southern gothic Louisiana bayou, muted humid colours, ink outlines, painterly shading, no text, no logo, wide shot
```
Negative prompt: `photo, 3d render, modern, smartphone, watermark, text, signature, blurry, extra limbs`.
Rules of thumb: generate **batches of 8** and judge the batch, not one image; keep the same seed family for one location's panels; light always from the upper left; every image gets quantized, so do not chase perfect colours in ComfyUI.

## 5. Recipes
**Face.** 1024x1024, head and shoulders, plain warm background. Approve one. Make the other two by *editing* it ("same man, angry, same light"). Then:
`node tools/art/quantize.js art/work/tolliver_calm.png public/assets/face/tolliver_calm.png --size 72x72 --fit cover`

**Place.** Take a screenshot of the drawn version first; it is your layout sketch, and works as an image prompt. Generate in 16:9 panels at 1920x1080, join and repair the seams, then:
`node tools/art/quantize.js art/work/cemetery.png public/assets/bg/cemetery.png --size 960x360 --fit cover --dither bayer`
Check it in the game with **Names** switched on: every dot must sit on its thing.

**Film card.** Same as a place, at `--size 640x360`. Never show the killer's face. In the cold open there is one shadow behind Percy, and only one.

**Item.** `--size 32x32 --fit contain --alpha 128`.

**Full walk (from sprite-pipeline).** Export all eight directions, then:
`node tools/art/walk-sheet.js C:/dev/sprite-pipeline/out/trey/walk/cel_hd public/assets/sheet/trey.png`
It shrinks every frame to 64x96, keeps the feet where the export put them, snaps to the palette and adds the one-pixel outline. In the `assets.json` row set `size` and `status`, and add `walk`: `dirs` (the rows, top to bottom), `frames` (any number), `stand` (for each row, the frame to stand still on, such as `down_right_21`; side views rest in a three-quarter frame because their legs are never straight) and `loopMs` (time for two steps). Copy Trey's row. People without `walk` keep the three-frame sheet.

**Talking face.** Render one transparent square picture per mouth shape, all framed the same, named `<mood>_rest.png`, `<mood>_M.png`, `_E`, `_A`, `_O`, `_F` and `<mood>_blink.png`. Then:
`node tools/art/talk-face.js art/work/maisie/mouths maisie public/assets/face --colours tools/art/colours/maisie.json`
In the `assets.json` row set `size` and `status`, and add `"talk": { "frames": ["rest", "M", "E", "A", "O", "F", "blink"] }`. The mouth moves only on that person's own words in quotes. For somebody whose lines are written without quotes, such as Gideon, add `"plain": true` inside `talk`. Any mood name works once its row exists; a missing one shows the calm face.

**Somebody's own colours.** The palette has no auburn or chestnut, so Maisie's hair and coat would snap to red. `tools/art/colours/<person>.json` says which palette colour stands in for each of theirs, or which two to weave together. Pass it with `--colours` to `walk-sheet.js` and `talk-face.js`. For her walk: `node tools/art/walk-sheet.js C:/dev/sprite-pipeline/out/maisie/maisie_walk/cel_hd public/assets/sheet/maisie.png --colours tools/art/colours/maisie.json`. Her steps are shorter than Trey's, so her loop is 520 ms to his 600. The result still uses only the 32 colours.

**Walking figure.** Three poses at 64x96 on transparency, side by side in one 192x96 PNG. `tools/art/atlas.js` packs larger animation sets, for anything that is not a walk.

## 6. Folders
```
art/work/        raw generations (git-ignored)
art/workflows/   exported ComfyUI graphs (committed)
public/assets/   what the game loads: bg/ prop/ face/ sheet/ item/ card/
```

## 7. Checking
`npm run assets` counts what is drawn, stand-in and final. `npm run check` fails if the list and the files disagree.

## 8. Licences (not legal advice)
- Black Forest Labs' own help page lists **FLUX.2 [klein] 4B as Apache 2.0** and the 9B, FLUX.2 [dev] and Kontext [dev] as non-commercial, needing a commercial licence from bfl.ai. Whether *outputs* of the non-commercial models may be sold is argued in public threads; do not rely on either reading.
- For a free game shared with friends, any of them is fine. If the game ever has a price, ads or a paid server, use klein 4B (or another permissive model) from the start, because re-doing the art later is the expensive way to find out.
- Do not generate real people, existing characters or logos. This game's cast is original; keep it that way.
- Cloud image tools are for throwaway placeholders only, and their output must also pass the quantizer.
