# Relax & Play responsive review

18 December 2026 · [Other game reviews](README.md)

**Recommendation** — Give these three games a shared layout that fits the play area and tools together. Keep the instruction under the title, stack tools beside the artwork in landscape and move them below it in portrait.

## Browser measurements

Each game produced the same measurements in headless Chrome with touch enabled. Scroll is the activity's extra height in CSS pixels. The prototype changed the layout in the browser only.

| Viewport   | Current scroll | Current issue                                 | Prototype artwork | Prototype scroll |
| ---------- | -------------: | --------------------------------------------- | ----------------- | ---------------: |
| 1280 × 800 |              0 | Fits                                          | 974 × 519         |                0 |
| 1024 × 640 |              0 | Fits                                          | 770 × 411         |                0 |
| 800 × 500  |            149 | 32 px of artwork and all tools below the fold | 598 × 319         |                0 |
| 951 × 419  |             41 | Artwork ends just 4 px above the edge         | 578 × 308         |                0 |
| 928 × 334  |             69 | Bottom 24 px of artwork clipped               | 418 × 223         |                0 |
| 640 × 360  |            207 | 90 px of artwork and all tools below the fold | 463 × 247         |                0 |
| 1366 × 768 |              0 | Fits                                          | 1057 × 564        |                0 |
| 768 × 1024 |              0 | Fits                                          | 739 × 394         |                0 |
| 390 × 844  |              0 | Fits                                          | 372 × 199         |                0 |

## Current and proposed layouts

| Game               | Current                                                        | Browser prototype                                                  |
| ------------------ | -------------------------------------------------------------- | ------------------------------------------------------------------ |
| Bubble Pop         | ![Bubble Pop today](current/bubble-pop928.png)                 | ![Bubble Pop proposal](proposed/bubble-pop928.png)                 |
| Water Ripples      | ![Water Ripples today](current/water-ripples800.png)           | ![Water Ripples proposal](proposed/water-ripples800.png)           |
| Magnetic Particles | ![Magnetic Particles today](current/magnetic-particles800.png) | ![Magnetic Particles proposal](proposed/magnetic-particles800.png) |

## Implementation plan

1. Scope the change to these three games. [Creative layout](../../src/ui/creative.css) stacks the tools below the artwork at 880 px wide even in landscape. On wide, short screens its 68vh height cap leaves too little room for the header, note, margins and [activity padding](../../src/ui/activity.css).
2. In [ActivityScene](../../src/scenes/ActivityScene.ts) and the [scene helper](../../src/ui/creative.ts), reserve an instruction line in the header. Refresh it after every redraw, including the final bubble. Preserve the accessible SVG description.
3. Use a grid with a header and a flexible body. Size the SVG content to the smaller of the available width and remaining height multiplied by 720/384. Allow for borders, shadows and focus rings. Keep the existing [touch mapping](../../src/input/ActivitySurface.ts).
4. Keep buttons at least 64 px high. At 928 × 334, the small bubble grid has only about 56 px per row. Consider starting with Big bubbles on very short screens and keep the size toggle available. Do not reset the grid on rotation.

## Checks before shipping

- Sweep the outermost bubbles, finish a board, refill and switch sizes.
- Tap the pond corners, change time and speed, and clear the ripples.
- Drag the magnet to every edge, switch Pull and Push, then Scatter.
- Check all nine sizes again after changing game state, including focus, mute, reduced motion and rotation. Test Android with browser controls visible and in the installed app. The prototype checks covered initial layout only.
