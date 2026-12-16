# Alphabet Trail responsive design plan

16 December 2026 · [Responsive game reviews](README.md)

**Goal** — A child can pick any letter, trace every stroke and go straight to the next letter without scrolling. Keep the existing artwork, colors, sounds and tracing rules.

## 1. Choose a letter

| Current · 951 × 419                                      | Proposal · 951 × 419                                     |
| -------------------------------------------------------- | -------------------------------------------------------- |
| ![letter picker today](current/alphabet-letters-951.jpg) | ![Proposed letter picker](proposed/alphabet-letters.png) |

[Current 1024 × 640](current/alphabet-letters-1024.jpg) · [Enlarge proposal](proposed/alphabet-letters.png)

The introductory illustration takes at least 210–240 px before the letters. On the shortest screen a child must discover scrolling before they can even pick A.

- Keep Alphabet Trail, Sound and All games in one header. Remove the large ABC introduction and extra footer on compact screens. Keep practiced checkmarks and accessible letter names.
- Prefer nine columns across three rows in landscape, with eight letters on the last row. Use seven columns across four rows in portrait when space allows. Keep alphabetical reading order.
- Measure both available dimensions instead of switching at 850 px wide. Nine 64 px targets with eight 8 px gaps need 640 px of content width. At 928 × 334, a 72 px header, 16 px total outer padding and an 8 px header gap leave 238 px for three 74 px rows with two 8 px gaps.
- If all 26 cannot fit at 64 px, split into A–M and N–Z with looping green Back and blue Next buttons and a purple page counter. Reserve space for navigation before sizing the grid. Restore the selected page and focus on return.

## 2. Trace a letter

| Current · 951 × 419                                     | Proposal · 951 × 419                                    |
| ------------------------------------------------------- | ------------------------------------------------------- |
| ![tracing screen today](current/alphabet-trace-951.jpg) | ![Proposed tracing screen](proposed/alphabet-trace.png) |

[Current 1024 × 640](current/alphabet-trace-1024.jpg) · [Enlarge proposal](proposed/alphabet-trace.png)

The fixed paper heights and repeated headings push the bottom of the letter, feedback and retry controls out of view.

- Use one header for Letters, Trace A, 1 / 26, stroke progress, Sound and All games. Shorten labels on narrow screens while retaining accessible names.
- In landscape, put the example and one live instruction in a 260–300 px left column. Start with “Start at dot 1. Follow the arrow.” Update the cue as the child progresses. Place Letter name and Letter sound side by side above Start again. Include the written sound in the final design, preserve the special X example and keep the speech-unavailable notice readable.
- Give the remaining space to the paper. Replace the 300 px minimum, 380 px compact height and 53vh sizing with a grid row that fits the available height. Preserve the square 400 × 400 SVG viewBox and center it with uniform scaling. Keep all edges, dots and arrows visible. Below 300 px of usable height, shorten the cue and retain two rows of controls. In portrait, put the paper above the controls.
- Preserve the existing 43-unit ink width, 17-unit marker radius and invisible 48-unit trace and 28-unit endpoint tolerances. At a 238 px square, the trace tolerance spans about 57 CSS px. Test a 64 px minimum invisible pickup area through the shared adapter if needed. Keep stroke order and prevent shortcuts.
- Preserve partial progress through resize and interruption. A normal release at 90% or later can finish a stroke. Cancellation, blur and lost capture must never award completion.

## 3. Finish and continue

| Current · 951 × 419                                      | Proposal · 951 × 419                                     |
| -------------------------------------------------------- | -------------------------------------------------------- |
| ![completed letter today](current/alphabet-done-951.jpg) | ![Proposed completed letter](proposed/alphabet-done.png) |

[Current 1024 × 640](current/alphabet-done-1024.jpg) · [Enlarge proposal](proposed/alphabet-done.png)

Replace the bottom overlay with a confirmation in the instruction area. Keep the completed letter fully visible. Make **Next letter · B** the primary action and **Trace A again** secondary. Keep Letters in the header.

Move focus to Next without scrolling. Advance Z to A. On return to the picker, show the practiced checkmark and focus the letter just traced. Keep practice history session-only.

## Browser findings

Measured in headless Chrome with simulated touch. Overflow is the game container’s scroll height minus its visible height in CSS pixels, measured from the top. The proposed images are static browser mockups. The measurements describe the current game.

| Viewport   | Fully visible letters | Picker overflow | Tracing A overflow | Completed A overflow |
| ---------- | --------------------: | --------------: | -----------------: | -------------------: |
| 1024 × 640 |                    26 |               0 |                  0 |                    0 |
| 1280 × 800 |                    26 |               0 |                  0 |                    0 |
| 951 × 419  |                     9 |             214 |                182 |                  182 |
| 928 × 334  |                     0 |             299 |                267 |                  267 |
| 800 × 500  |                    14 |             206 |                122 |                  122 |
| 768 × 1024 |                    26 |               0 |                  0 |                    0 |
| 1366 × 768 |                    26 |               0 |                  0 |                    0 |

At 1280 × 800, simulated touch completed all three strokes of A and advanced to B. Each screen was resized for measurement. Zero overflow alone does not rule out overlapping content or an orientation prompt.

## Implementation order

1. Rework the picker and header in [AlphabetTracingScene.ts](../../src/games/alphabet-tracing/AlphabetTracingScene.ts) and [style.css](../../src/games/alphabet-tracing/style.css). Add pagination only where necessary.
2. Fit the paper and move completion into the instruction area. Reuse [letter data](../../src/games/alphabet-tracing/letters.ts) and [speech handling](../../src/accessibility/LetterSpeech.ts). Keep input routed through shared actions and [TraceAdapter](../../src/input/TraceAdapter.ts).
3. Check [tracing rules](../../src/games/alphabet-tracing/rules.ts) against [existing tests](../../src/games/alphabet-tracing/rules.test.ts). Add coverage for resizing, cancellation and any pickup adjustment.

## Acceptance checks

- Repeat all seven sizes for picker, tracing and completion. Check for zero scrolling, clipping and overlap, including focus rings, longest prompts and the portrait orientation notice. Verify 64 px minimum button dimensions and both directions of page wrapping on a smaller viewport.
- Trace A and E for multiple strokes, O for a curve, X for its sound example and Z for wraparound. Test early release, near-end release, interruption, rotation, retry and return to the picker.
- Verify mute, unavailable speech, reduced motion, offline play and keyboard focus. Run `npm.cmd run validate` and `npm.cmd run build:android:web` after implementation.
- On a physical Android tablet, repeat with browser bars visible and in the installed app. Confirm a child can reach the first dot, see the finished letter and advance without scrolling.
