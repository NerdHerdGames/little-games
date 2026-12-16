# Paint by Numbers · Space art review

**Implemented gallery** — [Page 1](gallery-1.png) · [Page 2](gallery-2.png) · [Page 3](gallery-3.png). These captures show the playable collection at 1024 × 640. The comparison sheets below preserve the earlier designs and proposals. The playable drawings use closed coloring regions and printed details for small features.

**Recommendation** — Start with Uranus, Neptune, Haumea and Earth. Then update the Solar System picture alongside the individual planets. A child should recognize a world in the white numbered drawing before seeing its colors.

The five sheets compare all 14 pictures. The left column uses the game's existing thumbnail paths. The right column contains original vector sketches for review. They use the same four corner stars, simplified shapes and extra contrast for small screens. Sizes and distances are illustrative. These are artwork proposals, not playable replacements.

## 1 · The four most important changes

![The two ice giants gain distinct silhouettes and weather, Haumea gets one continuous ring, and Earth shows a recognizable hemisphere.](01-priorities.svg)

### Uranus and Neptune

In [art.ts](../../src/games/paint-by-numbers/art.ts), both worlds use the same blue disc, blue stripe and purple stripe. They also share those stripe shapes with Venus and Jupiter. Changing only the swatch would still leave two identical coloring pages.

**Keep their colors close.** [Oxford's reconstruction of visible colors](https://www.ox.ac.uk/news/2024-01-05-new-images-reveal-what-neptune-and-uranus-really-look-0) shows two similar greenish-blue planets, with Neptune a little bluer. The proposal exaggerates that difference slightly for children. The familiar intense cobalt Voyager pictures had enhanced contrast.

- **Uranus** — A pale aqua disc with a light cap on its side and a narrow, almost upright ring system. The cap and the ring plane should agree about where the pole is. The tilt is the best identifying clue. The single drawn band stands for several faint rings. Keep the band and white edge as permanent detail so the child paints the two broad areas. [NASA on Uranus's tilt and rings](https://science.nasa.gov/uranus/facts/) and [the bright polar cloud cap](https://science.nasa.gov/earth/10-things-tour-of-storms-across-the-solar-system/).
- **Neptune** — Use a slightly bluer globe, a dark oval south of the equator and wind-swept white clouds. Treat this as a view inspired by Voyager 2 in 1989. The spot was a temporary storm. Leave small wisps as decoration, with one broad cloud and the storm to paint. Neptune also has faint rings, omitted here for clarity. [NASA's Voyager views](https://science.nasa.gov/solar-system/resources/resource-packages/ice-giant-resources/) and [Neptune facts](https://science.nasa.gov/neptune/facts/).

### Haumea

The current rear path ends at different points from the front path. Both ends have visible steps and the ring nearly hugs the body. The two gray spots also suggest mapped craters.

Draw a smaller, elongated icy body with **one narrow equatorial ring**. Use the same ellipse for the back and front, hide the far side behind the body, and draw only the near half over the surface. Tilt both together. The pale blue edge is shading. It does not represent a known surface marking.

The [2017 stellar occultation study](https://www.nature.com/articles/nature24051) estimated a radius of about 2,287 km and a width of about 70 km. That makes the width about 3% of the ring radius. The sketch uses 15 units across a 448-unit radius and a body about half as wide as the full ring. Its apparent opening is an illustrative viewing angle. Keep this ring automatically drawn to avoid a tiny brush target. [NASA describes Haumea's elongated shape and icy coating](https://science.nasa.gov/dwarf-planets/haumea/).

### Earth

The current two polygons suggest the Americas but leave the rest of the globe empty. Choose a single real viewpoint. The proposed globe looks toward Africa and the Indian Ocean, inspired by [Apollo 17's Blue Marble](https://science.nasa.gov/svs/the-blue-marble-from-apollo-17-101/). It includes Africa, the Mediterranean, parts of Europe and Asia, the Arabian Peninsula, Madagascar, Antarctica and a sliver of South America. Coastlines are simplified and cloud cover is omitted so children can see the land.

Give Africa, Eurasia, Antarctica and the ocean their own labels. Make Madagascar and the distant coastline details that fill with land, without requiring tiny independent strokes. If a second Earth picture is added later, an Americas-facing globe would show the other hemisphere.

## 2 · The other rocky planets

![Mercury with a ray crater, Venus with pale flowing clouds, and Mars with dark terrain and white caps.](02-rocky-worlds.svg)

| World                                                                                                      | What to change                                                                                                                              | Coloring choice                                                             |
| ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| [Mercury](https://science.nasa.gov/mercury/facts/)                                                         | Two craters currently match the surface color. Use warm gray rock, darker pits and bright rays around one impact.                           | Paint the pits. Draw the rays automatically.                                |
| [Venus](https://science.nasa.gov/earth/10-things-tour-of-storms-across-the-solar-system/)                  | Replace the orange, blue and purple stripes with a yellow-white cloud deck and pale gold swirls. The visible-light contrast is exaggerated. | Make each broad ribbon a separate region. Leave the pointed tips forgiving. |
| [Mars](https://science.nasa.gov/solar-system/planets/mars/hubble-takes-mars-portrait-near-close-approach/) | Replace the crater template shared with Mercury with rust-colored terrain, a dark irregular marking and seasonal polar ice.                 | Use three surface colors. Enlarge the caps slightly so their numbers fit.   |

## 3 · Jupiter and Saturn

![Jupiter's cloud belts curve around its storm. Saturn's broad, divided rings sit in its equatorial plane.](03-giants.svg)

- **Jupiter** — Keep the Great Red Spot south of the equator. Give the slightly squashed planet cream zones and tan and rust belts that bend around the storm. The current spot sits over the edge of a straight stripe. Make the oval one region and the small swirl a detail. [NASA on Jupiter's belts and storms](https://science.nasa.gov/jupiter/jupiter-facts/).
- **Saturn** — Keep the golden color. The current large yellow ball and narrow brown sash leave little space inside the rings. Shrink and flatten the globe slightly, align its bands with the tilted rings and show a broad light ring system with one dark dividing line. Make the main ring paintable and keep the division decorative. [Cassini natural-color view](https://science.nasa.gov/photojournal/jewel-of-the-solar-system/) and [ring composition](https://science.nasa.gov/mission/cassini/faq/).

## 4 · The other dwarf planets

![Ceres keeps its bright salt deposits. Pluto has a more natural heart. Makemake and Eris use shading and a moon instead of invented terrain.](04-dwarf-planets.svg)

| World                                                                                          | Recommendation                                                                                                                                                                                                 |
| ---------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Ceres](https://science.nasa.gov/svs/bright-spots/)                                            | Keep the bright salt deposits inside Occator crater. Enlarge the main deposit and give it an uneven edge. Leave its smaller neighbor as a detail. These are exaggerated landmarks.                             |
| [Pluto](https://science.nasa.gov/image-article/apod-2026-september-6-pluto-in-enhanced-color/) | Keep the recognizable heart of Tombaugh Regio. Shift it off center, vary the lobes and place darker reddish terrain beside it. Use one large pale region for the heart.                                        |
| [Makemake](https://science.nasa.gov/dwarf-planets/makemake/)                                   | Retain the reddish brown. Replace the two arbitrary patches with simple shading and the small dark moon MK 2. The surface is poorly resolved.                                                                  |
| [Eris](https://www.hq.eso.org/public/news/eso1142/)                                            | Use a bright frosty globe with a pale shaded edge. Add [Dysnomia](https://science.nasa.gov/dwarf-planets/eris/) for an extra coloring target. Avoid implying that the existing gray patches are known terrain. |

Both moons are enlarged and brought closer for visibility. The curved shaded edges are artistic lighting, not mapped features. Give each moon a matching number only if it fits comfortably.

## 5 · The Solar System picture

![The new overview places the rocky planets in order on the first row and the giants in order on the second.](05-overview.svg)

The current picture reads in alternating columns. Its Uranus is plain blue, Neptune is purple, and both halves of Saturn's ring cross the globe. The proposed layout reads left to right across the top, then the bottom. It repeats each planet's signature feature. Retain the Sun and label the picture **Sizes and distances not to scale** in the help text.

Keep the overview within the existing eight-swatch layout. Use yellow for the Sun, warm gold for its rays and Venus, gray for Mercury, blue for Earth and Neptune, green for land, rust for Mars and Jupiter's storm, cream for Jupiter and Saturn, and aqua for Uranus. Apply secondary shades and fine landmarks as details. Test that the tiny worlds still read at gallery size. On a small screen, prioritize one large number per planet over extra regions.

## Implementation checks

1. Preserve the current picture IDs, page order, progress behavior and Design A layout. Add aqua and cloud colors at the end of the shared palette or use a picture-specific mapping. Keep the existing numbers for other collections.
2. Convert the concepts into closed paths in [art.ts](../../src/games/paint-by-numbers/art.ts). The review SVGs use clipping and transforms. [PaintSurface.ts](../../src/games/paint-by-numbers/PaintSurface.ts) builds its brush mask from each region's path, so flatten the geometry first. A decorative overlay must never hide a required painting target.
3. Give every disconnected colored area a visible number or make it automatic. Check both the thumbnail and the blank numbered picture. The distant land and thin rings should never block completion. Use a dark outline for white ice against the unpainted paper.
4. Compare all 14 pictures at 1024 × 640 and 951 × 419. Check ring joins, label contrast, the overview's eight-color limit and visibility at 928 × 334. Complete the four priority pictures by touch. Confirm the gallery previews and completed pages agree.
