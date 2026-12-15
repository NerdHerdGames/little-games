# Little Games · Five-game responsive design plan

**Goal** — A child can see what to do next and finish each game without discovering a scrollbar. Keep the main picture, current choice, feedback and next action within the usable screen. Use familiar large buttons for more choices.

**Review date** — December 15, 2026 · Local build at `bd8fe32` · Design proposal only

The screenshots show the current games. The paired sketches show the recommended layout at the same size, using local artwork and simplified diagrams. The space views illustrate how much room to reserve for the live model. The sketches are static and do not simulate the final cameras, input or animation.

## Where to start

| Order | Work                                           | Why it matters at 1024 × 640                                                                                           |
| ----- | ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| 1     | [Paint by Numbers](#paint-by-numbers)          | Only five of eight Solar System colors fit. A child can run out of visible colors before finishing.                    |
| 2     | [Astronaut Academy](#astronaut-academy)        | The action that advances a solved task is cut off. The final Games button also has a separate routing bug.             |
| 3     | [Rocket Workshop](#rocket-workshop)            | Building fits, but the next screen clips Lift off. Reuse the picture pager from Paint.                                 |
| 4     | [Sun & Planet Explorer](#sun--planet-explorer) | Eight controls sit partly or entirely offscreen. Build the common explorer layout here.                                |
| 5     | [Moon Explorer](#moon-explorer)                | Reuse that layout for the world picker and long moon catalogues. Saturn hides 15 controls, including both page arrows. |

Each game can ship separately. Check the [baseline measurements](#baseline-measurements) after each change. Preserve the dark Space Lab theme and light Color Studio palette.

## Layout rules for all five

- **Size to the game host.** Use the available content box inside the existing safe-area padding. Give the root a header and a `minmax(0, 1fr)` play area. Use an explicit action row where needed. Let media shrink inside its own box. Avoid hard-coded viewport subtractions and scaling the whole page. Only clip decorative artwork.
- **Make the next step obvious.** Keep controls at least 64 × 64 CSS pixels with visible focus and selection indicators. Use a single 64–80 px header in landscape. Shorten repeated headings and instructions first. Move secondary material to a labeled panel with Close. Keep sound, motion and Games accessible. Scope changes to these games in [SpaceHeader.ts](../../src/ui/SpaceHeader.ts) and [space.css](../../src/ui/space.css), since other scenes use the header too.
- **Let the amount of room choose the layout.** Start with the sizes below, then adjust at the first measured collision. At 951 × 419 an 80 px header leaves 339 px. Four 72 px rows with three 10 px gaps fit. At 928 × 334 only 254 px remain. Switch those same actions to a two-column grid or a wider, shorter palette. Width alone misses this case.
- **Use familiar pages.** For large choice sets, use six items per page, three across in landscape and two across in portrait. Follow the [town picker](../../src/ui/TownView.ts) with green Previous and blue Next side arrows, a purple Page X / Y counter, wraparound in both directions and no inert placeholders. Omit the pager for one page. Keep the last page's cell sizes stable and restore page, selection and focus on return. On narrow portrait screens put arrows beside the counter below the grid if side arrows would squeeze the cards.
- **Keep navigation separate from gameplay.** Use the existing `ActionMenu` / `ActionState` flow. In a modal, make the background inert, suspend input on the underlying artwork, focus a useful control and let Back close the modal first. Return focus to its opener. Refresh the action list when controls change. See [MapPuzzleScene.ts](../../src/scenes/MapPuzzleScene.ts). Preserve progress, preferences and pointer cancellation during resize.
- **Portrait** — Preserve the global orientation message's space or suppress it only for a fully portrait-ready scene. Give the image the upper area and put touch controls below. Verify at 768 × 1024. The current automatic single-column switches at 850 or 900 px also catch 800 × 500 landscape and put controls below the fold.

## Paint by Numbers

| Current · 951 × 419                                         | Proposed · 951 × 419                                        |
| ----------------------------------------------------------- | ----------------------------------------------------------- |
| ![Solar System coloring today](current/paint-eight-951.jpg) | ![Solar System coloring proposal](proposed/paint-eight.png) |

[Open current 1024 × 640 screenshot](current/paint-eight-1024.jpg) · [Enlarge proposal](proposed/paint-eight.png)

**Observed.** Four collections fit on a 1024 × 640 screen. In Space only four of 14 picture cards are fully visible. The eight-color palette scrolls another 317 px. At 951 × 419 the game and palette scroll independently. The Solar System artwork begins at y=225 and runs to y=439. The bottom of the drawing is outside the viewport. Saturn's two-color palette alone would miss this problem.

**Proposed changes**

1. Use one short gallery title with Back and Sound. Keep four collection cards across where they fit, otherwise use 2 × 2. Bound the preview area and keep each title inside its card. Remove the redundant footer. Use the six-item picture pager. Current counts give Space 14 pictures / 3 pages, Vehicles 8 / 2, Animals 6 / 1 and Food 5 / 1.
2. Replace the 85/15 split, 540 × 380 workspace minimum, 300 px minimum drawing width and fixed 205 px height deduction. Measure the actual paper area. Fit the picture using the smaller of available width divided by picture width and available height divided by picture height. Apply that same scale and origin to the canvas and details SVG. Keep the backing pixels and in-progress painting intact.
3. Reserve a roughly 156 px palette on the right with two columns and up to four rows. Four 64 px rows plus three 8 px gaps need 280 px before padding. Below that height, use four columns by two rows in a wider side panel. In portrait put the palette underneath. Keep all active numbers visible, with a selected outline and completion checks. Show selected number, color name and section count in the header. Replace “on the right” with “Pick a number, then color its matching spaces.”
4. Center reset and celebration within the usable game region. Keep both reset choices and Choose another picture fully visible. Restore the correct gallery page and Continue coloring when the child returns to the same picture.

**Change points** — [PaintByNumbersScene.ts](../../src/games/paint-by-numbers/PaintByNumbersScene.ts), [style.css](../../src/games/paint-by-numbers/style.css), [PaintSurface.ts](../../src/games/paint-by-numbers/PaintSurface.ts) and [PaintAdapter.ts](../../src/input/PaintAdapter.ts).

**Pass when** — Reach all 33 pictures. Test two and eight colors, the extra-wide Solar System, Breakfast and a vehicle with an offset drawing frame. Color near each edge, rotate midway and verify that strokes, numbers and detail lines stay aligned. Cancel a stroke and reset dialog, resume the picture, then complete one. Check the smallest numbers on the physical tablet.

## Astronaut Academy

| Current · 951 × 419                                      | Proposed · 951 × 419                                     |
| -------------------------------------------------------- | -------------------------------------------------------- |
| ![Solved activity today](current/academy-solved-951.jpg) | ![Solved activity proposal](proposed/academy-solved.png) |

[Open current 1024 × 640 screenshot](current/academy-solved-1024.jpg) · [Enlarge proposal](proposed/academy-solved.png)

**Observed.** At 1024 × 640 the header and station strip take 132 px. The first explanation needs 70 px more than its panel offers. Across the 12 solved tasks the shortfall reaches 88 px. At 951 × 419 none of the first task's picture choices fits completely. At 800 × 500 the panel starts at y=557, below the entire viewport.

**Proposed changes**

1. On welcome, combine the repeated station and skill summaries. Keep the astronaut illustration, one short invitation, Start training and Read to me. Place those buttons together. Put education credits under Info.
2. On tasks, use about 30% of the width for the picture in compact landscape. Show the station name and overall progress with it. Give the question and three illustrated answers the remaining width. Reserve a bottom strip for feedback alongside Hint or Next. Keep the child’s choice marked and the next action in the same position. Put Read to me in the header.
3. At 334 px high use a 64–72 px header, a two-line prompt, one row of three short picture buttons and a feedback/action row. Let longer explanations replace the answer row after selection, keeping the chosen icon and Next visible. Keep the plant illustration readable in the science station because it contains the answer. In portrait keep the question and choices together beneath the illustration.
4. Fit the four-skill certificate above Train again and Choose another game. The latter currently sends `games` while the scene handles `library`. The certificate remained open after tapping it. Route it through the existing library action and verify both exits.

**Change points** — [AstronautAcademyScene.ts](../../src/games/astronaut-academy/AstronautAcademyScene.ts), [style.css](../../src/games/astronaut-academy/style.css) and [art.ts](../../src/games/astronaut-academy/art.ts). The current illustration height uses `100dvh - 320px`, leaving just 14 px at the shortest test height.

**Pass when** — Complete all four stations and 12 activities, including an incorrect choice, hint, explanation, station transition and final certificate. Every prompt, answer label, illustration needed to solve it, and next action must fit. Replay resets the session and both Games actions leave it.

## Rocket Workshop

| Current · 951 × 419                                            | Proposed · 951 × 419                                           |
| -------------------------------------------------------------- | -------------------------------------------------------------- |
| ![Destination selection today](current/rocket-planets-951.jpg) | ![Destination selection proposal](proposed/rocket-planets.png) |

[Open current 1024 × 640 screenshot](current/rocket-planets-1024.jpg) · [Enlarge proposal](proposed/rocket-planets.png)

**Observed.** At 1024 × 640 the part controls fit, but the 13 destinations create a fourth row for Eris alone. The panel runs 31 px too long and cuts into Pieces and Lift off. At 951 × 419 the lower five worlds and both actions are partly or wholly out of sight. In flight the Pause/Resume control is below the status and stats.

**Proposed changes**

1. Keep one header with the current step, such as “2 / 3 · Pick a planet”. Trade the extra step strip and decorative captions for more preview height. Let the existing stage SVG fit the preview's remaining space. Preserve the live rocket preview through each step.
2. **Build** — Retain all four rows where there is room. On short screens use a 2 × 2 grid for Nose, Cabin, Fins and Engine with previous and next controls around the selected part. Keep the piece name and index visible. Put extended descriptions and ride stats in Details. Pin Pick a planet below. At 928 × 334, two 72 px rows, two 8 px gaps and one 64 px action take 224 px.
3. **Destination** — Show six destinations per page with the shared looping pager. Keep Pieces, selected world, estimated duration, page number and Lift off in a single bottom row. The third page has only Eris. Browsing must not change the chosen destination. Reopen on the selected world's page.
4. **Flight and arrival** — Dedicate most of the space to the animation. Combine destination, phase, percentage and meter in a compact status area with Pause/Resume always visible. Defer build details. Replace it on arrival with Change my rocket, Another planet and Fly again. In portrait stack the contained preview above the current controls.

**Change points** — [RocketWorkshopScene.ts](../../src/games/rocket-workshop/RocketWorkshopScene.ts), [style.css](../../src/games/rocket-workshop/style.css) and [art.ts](../../src/games/rocket-workshop/art.ts). Keep the existing flight clock and build data when changing layouts.

**Pass when** — Cycle all three pieces in each slot. Visit all 13 destinations, select Eris, return to Pieces and confirm the build persists. Verify Lift off names the selected world. Pause, resize and resume mid-flight, then test all three arrival actions. Repeat with gentle motion disabled.

## Sun & Planet Explorer

| Current · 951 × 419                                        | Proposed · 951 × 419                                       |
| ---------------------------------------------------------- | ---------------------------------------------------------- |
| ![Solar system overview today](current/sun-system-951.jpg) | ![Solar system overview proposal](proposed/sun-system.png) |

[Open current 1024 × 640 screenshot](current/sun-system-1024.jpg) · [Enlarge proposal](proposed/sun-system.png)

**Observed.** The right side is a fixed 340 px scrolling panel containing ten target buttons, facts, narration, motion, turning and credits. At 1024 × 640 all targets fit, but Read to me and the seven motion and turn controls are below them. At 951 × 419 even Jupiter through Neptune are partly or wholly hidden. The stage footer overlaps projected labels. At 800 × 500 the controls panel begins at y=575.

**Proposed changes**

1. Keep one persistent view host. In normal landscape allocate around 300–340 px for a control panel. Show the ten target choices in two columns and five rows when there is also room for Facts, View controls, Pause and Step in two further rows. Seven 64 px rows and six 8 px gaps require 496 px before panel padding. Otherwise switch to the compact arrangement shown above.
2. In compact landscape give the live model the left side and five actions the right. Choose a world opens All together, Sun and all eight planets in a 5 × 2 grid when it fits, otherwise six per page. Selecting one returns to the model with its name visible. Below 300 px of usable panel height, put the five actions in two columns and three rows.
3. Facts & voice opens the selected target’s facts with Read to me. View controls exposes zoom in/out, reset, four directions and orbit paths in a short grid. Keep the model visible while adjusting the camera, using the same side area with a Back button. Widen that area temporarily for a 3 × 3 grid if needed. Leave drag and pinch active on the model. Put the scale note and image credits in Info. Still view keeps Step usable.
4. Use the live host's dimensions for the camera and picture fallback. Keep labels clear of the title and edges. Favor the selected label, then suppress overlapping secondary labels. Preserve the renderer, camera, target and motion state while changing panels. In portrait use the upper area for the model with a compact control grid underneath.

**Change points** — [SolarOrbitExplorerScene.ts](../../src/games/solar-orbit-explorer/SolarOrbitExplorerScene.ts), [style.css](../../src/games/solar-orbit-explorer/style.css), [SolarOrbitView.ts](../../src/games/solar-orbit-explorer/SolarOrbitView.ts) and [SolarSystemPictureView.ts](../../src/games/solar-orbit-explorer/SolarSystemPictureView.ts). Both renderers already observe host size.

**Pass when** — Select all ten targets, read a fact, turn, pinch, zoom, reset, step and toggle orbits in both motion modes. Verify that labels remain readable and controls are never drawn over the active gesture area. Repeat in picture fallback.

## Moon Explorer

| Current · 951 × 419                                        | Proposed · 951 × 419                                       |
| ---------------------------------------------------------- | ---------------------------------------------------------- |
| ![Saturn and its moons today](current/moon-saturn-951.jpg) | ![Saturn and its moons proposal](proposed/moon-saturn.png) |

[Open current 1024 × 640 screenshot](current/moon-saturn-1024.jpg) · [Enlarge proposal](proposed/moon-saturn.png)

**Observed.** The world picker fits all ten buttons at 1024 × 640 but still scrolls 43 px for other content. Only five worlds fit at 951 × 419. In Saturn's view the catalogue begins at y=472 at both sizes. At 1024 × 640 only Titan and Rhea fit completely. The existing moon pager is itself offscreen. Earth also has 545 px of panel overflow, even with only one moon.

**Proposed changes**

1. Size the ten world cards to two rows of five in roomy landscape. Replace the fixed 175 px card minimum with a contained sprite and a readable name and count. On short or narrow screens use the six-card pager. Put the catalogue date and explanatory notes in Info. Returning to Worlds restores the selected card and page.
2. Reuse the Sun explorer's host, Facts & voice, View controls, Pause and Step layout. Keep Worlds and a prominent Moons button with the current system's count. Place the selected planet or moon name above the model. In portrait move the actions below the model.
3. Open the catalogue as a bounded chooser with All together, the planet, and Close at the top. Preserve the existing eight-moon pages in a 4 × 2 grid, or 2 × 4 in portrait. Keep looping side arrows and the page count in view. At 928 × 334 use one header row, two 72 px rows and a counter. Reserve a second line for long designations. Omit page controls for Earth. Keep the selected page when inspecting a moon and reset it when changing worlds.
4. Show all loaded moons in the overview as today. Page the names only. Keep the selected label clear of other labels. Preserve camera state and texture loading when opening the chooser. Ensure the simplified picture view also fits and exposes only working controls.

**Change points** — [MoonExplorerScene.ts](../../src/games/moon-explorer/MoonExplorerScene.ts), [style.css](../../src/games/moon-explorer/style.css), [systems.ts](../../src/games/moon-explorer/systems.ts) and [MoonSystemView.ts](../../src/games/moon-explorer/MoonSystemView.ts).

**Pass when** — Open all ten systems. Check Earth with one moon, Neptune with exactly two pages and Saturn with 293 entries across 37 pages in the current bundled catalogue. Wrap first to last and back. Select from the last page, reopen the list, then switch worlds. Verify the full selection path with touch, keyboard focus and the picture fallback.

## Baseline measurements

Numbers are extra CSS pixels of vertical scrolling, measured in the current game as `scrollHeight − clientHeight` on each scrollable container. A pair means separate outer game and inner palette distances. Do not add them. A zero means no measured vertical scrolling, which still requires a visual check for overlap and clipping. Headers, browser controls and safe areas make the usable height more informative than the device aspect ratio.

| Screen                      | 1280×800 | 1024×640 |   951×419 |   928×334 |  800×500 | 768×1024 | 1366×768 |
| --------------------------- | -------: | -------: | --------: | --------: | -------: | -------: | -------: |
| Academy · welcome           |        0 |       52 |       273 |       358 |      678 |      197 |        0 |
| Academy · first hint        |        0 |       65 |       286 |       371 |      679 |      227 |        0 |
| Academy · first explanation |        0 |       70 |       291 |       376 |      679 |      227 |        0 |
| Academy · certificate       |        0 |      109 |       330 |       415 |      695 |      214 |        0 |
| Rocket · build              |        4 |        0 |       164 |       249 |      622 |      141 |       39 |
| Rocket · choose destination |        0 |       31 |       252 |       337 |      709 |      228 |       29 |
| Rocket · paused flight      |        4 |        9 |       230 |       315 |      621 |      140 |       39 |
| Rocket · arrival            |        0 |        0 |       176 |       261 |      535 |       54 |        0 |
| Paint · collections         |        0 |        0 |       132 |       210 |       31 |        0 |        0 |
| Paint · Space gallery       |      658 |      618 |       784 |       851 |      589 |       42 |      754 |
| Paint · Solar System        |      185 |      317 | 127 + 423 | 209 + 423 | 56 + 441 |        0 |      224 |
| Paint · Saturn              |        0 |        0 |       127 |       209 |   56 + 9 |        0 |        0 |
| Sun · system                |      646 |      790 |      1011 |      1096 |     1315 |      834 |      678 |
| Sun · Neptune               |      646 |      790 |      1011 |      1096 |     1315 |      834 |      678 |
| Moon · world picker         |        0 |       43 |       273 |       357 |      558 |       77 |        0 |
| Moon · Saturn               |      741 |      885 |      1106 |      1191 |     1417 |      936 |      773 |
| Moon · Earth                |      401 |      545 |       766 |       851 |     1101 |      620 |      433 |

**Method and limits.** Opened the local app through the town hub in headless Chrome with touch enabled. Measured each listed state at the seven viewport sizes with scroll positions reset. Checked button bounds against the viewport and clipping ancestors. Played through all 12 Academy tasks, changed the rocket engine and flew to Mars, viewed the solar system and Neptune, paged Saturn's catalogue, switched to Earth and opened the painting reset prompt. The 12 solved Academy screens were individually measured at 1024 × 640. The table shows the first solved example across all sizes. These are browser observations. No physical Android, installed PWA, speech quality or forced fallback tests were performed. The proposed layouts still need implementation and live testing.

## Acceptance checklist for implementation

- [ ] Repeat the seven sizes above plus the actual tablet with browser controls expanded and collapsed. Test the installed app, portrait rotation and the widths immediately around 750, 850 and 900 px. Check 680 and 690 px height transitions.
- [ ] Require zero horizontal and vertical overflow in gameplay, choosers and dialogs. Check each active button is fully within all ancestors, measures at least 64 × 64 CSS pixels and receives a center tap. Check drawing bounds, labels, selected indicators and focus outlines visually. A hidden scrollbar alone does not pass.
- [ ] Finish a complete round in each game by touch without scrolling. Check the longest text and last page, both arrow directions, cancel, focus return, mute, reduced motion and resuming after backgrounding. Verify no accidental gesture passes through a modal.
- [ ] Save matching after screenshots at 1024 × 640 and 951 × 419. Compare with the captures above. Run `npm.cmd run validate` and `npm.cmd run build:android:web` after implementation. Record device and browser findings separately.
