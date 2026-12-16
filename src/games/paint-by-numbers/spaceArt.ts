import { PLANETS } from '../../data/planets';
import { ellipse, picture, shape, star, type Region, type Picture } from './picture';

// Swatch numbers are stable across collections. See design-review/space-art for references.
const red = 1,
  orange = 2,
  yellow = 3,
  green = 4,
  blue = 5,
  gray = 8,
  cream = 11,
  gold = 12,
  slate = 13,
  rust = 14,
  aqua = 15,
  frost = 16,
  paleAqua = 17,
  seaBlue = 18,
  storm = 19,
  sand = 20,
  ice = 21,
  chestnut = 22,
  stone = 23,
  peach = 24,
  roseBrown = 25;
const detail = (region: Region): Region => ({ ...region, tapToFill: true });
const world = (id: string, title: string, regions: Region[], details: string[] = []): Picture =>
  picture(
    id,
    title,
    'space',
    [star(65, 105, 35), star(935, 105, 35), star(935, 645, 38), star(65, 645, 32), ...regions],
    details,
  );

// Keep the same coordinates in the SVG thumbnail and Path2D brush mask.
// Coordinates are local to the untilted globe. Each layer starts on the limb
// and follows its lower arc, so adjacent belts are separately numbered.
function globe(rx: number, ry = rx, angle = 0, cx = 500, cy = 350) {
  const radians = (angle * Math.PI) / 180;
  const cos = Math.cos(radians),
    sin = Math.sin(radians);
  const point = (x: number, y: number) => [cx + x * cos - y * sin, cy + x * sin + y * cos] as const;
  const xy = (x: number, y: number) =>
    point(x, y)
      .map((v) => v.toFixed(2))
      .join(' ');
  const arc = (a: number, b: number, large: number, sweep: number) =>
    `A ${a} ${b} ${angle} ${large} ${sweep}`;
  const disk = (color: number, x = 0, y = 0) =>
    shape(
      `M ${xy(-rx, 0)} ${arc(rx, ry, 1, 0)} ${xy(rx, 0)} ${arc(rx, ry, 1, 0)} ${xy(-rx, 0)} Z`,
      color,
      ...point(x, y),
    );
  function layer(y: number, bend: number, color: number, labelY: number, labelX = 0) {
    const edge = rx * Math.sqrt(1 - (y / ry) ** 2);
    return shape(
      `M ${xy(-edge, y)} Q ${xy(0, y + 2 * bend)} ${xy(edge, y)} ${arc(rx, ry, y < 0 ? 1 : 0, 1)} ${xy(-edge, y)} Z`,
      color,
      ...point(labelX, labelY),
    );
  }
  // Stop the far arc exactly where the two concentric ellipses meet the
  // globe. The long visible arc passes in front and around both ends.
  function ring(a: number, b: number, dx: number, dy: number, color: number) {
    function edge(u: number, v: number, reverse: boolean) {
      const x = Math.sqrt((ry ** 2 - v ** 2) / ((ry / rx) ** 2 - (v / u) ** 2));
      const y = -v * Math.sqrt(1 - (x / u) ** 2);
      const sign = reverse ? -1 : 1;
      return `${xy(-sign * x, y)} ${arc(u, v, 1, reverse ? 1 : 0)} ${xy(sign * x, y)}`;
    }
    const band = shape(
      `M ${edge(a + dx, b + dy, false)} L ${edge(a - dx, b - dy, true)} Z`,
      color,
      ...point(-a + dx * 0.28, 0),
    );
    return {
      band,
      division: `<path d="M ${edge(a + dx * 0.44, b + dy * 0.44, false)}" fill="none"/>`,
    };
  }
  return { disk, layer, ring };
}

function mercury() {
  return world('mercury', 'Mercury', [
    globe(318).disk(stone, 95, -5),
    ellipse(411, 268, 57, 54, slate),
    ellipse(634, 458, 96, 77, slate),
    ellipse(304, 450, 41, 47, slate),
    ellipse(676, 210, 35, 41, slate),
    ...Array.from({ length: 9 }, (_, i) => {
      const angle = (i * 2 * Math.PI) / 9;
      const point = (r: number, w: number) =>
        [
          411 + Math.cos(angle) * r - Math.sin(angle) * w,
          268 + Math.sin(angle) * r + Math.cos(angle) * w,
        ] as const;
      const corners = [point(69, -9), point(135, -6), point(135, 6), point(69, 9)];
      return detail(
        shape('M ' + corners.map((p) => p.join(' ')).join(' L ') + ' Z', frost, ...point(102, 0)),
      );
    }),
  ]);
}

function venus() {
  const { disk } = globe(318);
  return world('venus', 'Venus', [
    disk(cream, 0, -240),
    shape('M 216 207 C396 74 591 339 779 197 A318 318 0 1 1 216 207 Z', sand, 500, 241),
    shape('M 196 256 C395 143 571 405 808 269 A318 318 0 1 1 196 256 Z', cream, 500, 314),
    shape('M 182 336 C397 254 491 540 818 355 A318 318 0 1 1 182 336 Z', sand, 500, 425),
    shape('M 188 413 C355 323 554 603 810 421 A318 318 0 0 1 188 413 Z', cream, 500, 525),
    shape('M 226 511 Q399 614 659 554 Q542 712 286 585 A318 318 0 0 1 226 511 Z', sand, 423, 587),
  ]);
}

// Move North America 25° north in the frame. Compress southern latitudes
// slightly so the Antarctic coast stays visible in this illustrated view.
// Scale the same coastlines for the small Solar System globe.
function earthLand(cx: number, cy: number, radius: number, miniature = false) {
  const scale = radius / 318;
  function land(points: string, color: number, x: number, y: number) {
    const path = points.split(' ').map((pair) => {
      const [px, py] = pair.split(',').map(Number);
      return `${(cx + (px! - 500) * scale).toFixed(2)} ${(cy + (py! - 350) * scale).toFixed(2)}`;
    });
    return shape(`M ${path.join(' L')} Z`, color, cx + (x - 500) * scale, cy + (y - 350) * scale);
  }
  const north = land(
    '333,120 361,112 365,97 380,84 386,87 396,77 416,78 432,86 443,92 466,78 479,83 479,99 496,93 510,83 527,99 513,117 518,137 553,148 564,160 570,150 560,126 563,113 587,126 593,121 631,149 614,163 636,178 642,177 633,194 619,186 615,202 607,214 605,235 588,258 599,295 588,291 576,270 553,277 529,278 515,295 521,322 547,332 551,316 567,320 558,348 590,352 589,369 603,376 613,374 618,388 602,386 576,375 543,355 511,344 474,328 447,277 434,265 449,310 431,292 421,259 405,231 407,195 418,172 409,148 403,129 389,112 365,119',
    green,
    482,
    202,
  );
  const south = land(
    '618,388 637,369 651,367 660,360 697,364 711,377 744,398 760,406 787,412 763,461 720,507 670,544 613,577 607,561 634,519 651,490 622,470 603,444 614,418',
    green,
    690,
    461,
  );
  const greenland = land(
    '532,70 530,59 534,52 555,51 590,64 607,68 615,92 632,110 614,107 573,81 559,70',
    frost,
    592,
    78,
  );
  const antarctica = land(
    '333,620 377,625 416,609 450,615 491,602 532,608 560,600 589,574 580,603 610,619 644,615 667,620 634,638 598,652 556,662 500,668 444,662 402,652 366,638',
    frost,
    500,
    635,
  );
  if (miniature) return [detail(north), detail(south), detail(greenland), detail(antarctica)];
  return [
    north,
    south,
    greenland,
    antarctica,
    detail(land('581,314 595,307 615,310 631,319 612,322', green, 605, 315)),
    detail(land('518,80 530,79 567,94 582,106 553,103 530,92', green, 533, 87)),
    detail(land('523,184 543,170 563,179 553,187 554,210 545,215 545,189', blue, 531, 183)),
    detail(land('564,187 584,193 573,204 562,199', blue, 579, 195)),
  ];
}

function earth() {
  return world('earth', 'Earth', [globe(318).disk(blue, -141, 83), ...earthLand(500, 350, 318)]);
}

function mars() {
  const { disk, layer } = globe(318);
  return world('mars', 'Mars', [
    disk(frost, 0, -265),
    layer(-255, 31, rust, -100),
    shape(
      'M 267 433 Q336 329 432 381 T610 277 Q655 235 676 315 Q697 403 743 411 Q739 491 633 469 Q526 428 463 482 T267 433 Z',
      chestnut,
      594,
      387,
    ),
    layer(248, -14, frost, 274),
  ]);
}

function jupiter() {
  const { disk, layer } = globe(325, 303);
  return world('jupiter', 'Jupiter', [
    disk(cream, 0, -223),
    layer(-159, 27, gold, -88),
    layer(-62, 23, cream, -3),
    layer(27, 16, gold, 75, -135),
    shape(
      'M 193 449 Q436 493 549 447 Q620 373 690 446 Q751 468 807 449 A325 303 0 0 1 193 449 Z',
      cream,
      385,
      488,
    ),
    layer(169, 23, gold, 245),
    { ...ellipse(620, 486, 73, 44, red), y: 501 },
    detail(shape('M 568 478 Q620 423 672 478 Q620 451 568 478 Z', cream, 620, 457)),
  ]);
}

function saturn() {
  const { disk, layer, ring } = globe(210, 190, -16);
  const { band, division } = ring(392, 136, 51, 27, cream);
  return world(
    'saturn',
    'Saturn',
    [
      disk(sand, 0, -114),
      layer(-83, 22, cream, -32),
      layer(-17, 19, sand, 28, 66),
      layer(40, 15, gold, 82, -78),
      detail(layer(127, 0, sand, 174)),
      band,
    ],
    [division],
  );
}

function uranus() {
  const { disk, layer, ring } = globe(225, 225, -79);
  return world('uranus', 'Uranus', [
    disk(aqua, -10, -62),
    layer(72, 26, paleAqua, 156),
    detail(shape('M 495 557 Q444 345 572 151 Q481 352 495 557 Z', frost, 494, 345)),
    detail(ring(321, 98, 7, 6, slate).band),
  ]);
}

function neptune() {
  return world('neptune', 'Neptune', [
    globe(318).disk(seaBlue, 0, 0),
    shape(
      'M 231 219 Q335 247 423 207 Q467 185 511 213 Q590 249 752 202 Q646 291 433 270 Q314 269 231 219 Z',
      frost,
      466,
      233,
    ),
    ellipse(612, 465, 83, 42, storm),
    detail(shape('M 255 466 Q368 507 501 494 Q412 540 255 466 Z', frost, 400, 500)),
    detail(shape('M 512 414 Q600 354 720 402 Q610 391 512 414 Z', frost, 600, 387)),
  ]);
}
function dwarf(id: string, name: string) {
  const page = (...regions: Region[]) => world(id, name, regions);
  switch (id) {
    case 'ceres':
      return page(
        globe(318).disk(gray, 129, -95),
        ellipse(621, 476, 88, 76, slate),
        ellipse(296, 421, 43, 46, slate),
        { ...ellipse(432, 247, 128, 104, slate), y: 309 },
        shape('M 359 211 L399 200 L432 229 L422 270 L380 273 L354 249 Z', frost, 392, 238),
        detail(ellipse(484, 253, 28, 24, frost)),
      );
    case 'pluto':
      return page(
        globe(318).disk(peach, 207, 94),
        shape(
          'M 186 302 Q265 298 328 353 T496 389 L520 512 Q436 565 350 480 Q260 424 204 467 A318 318 0 0 1 186 302 Z',
          chestnut,
          327,
          401,
        ),
        shape(
          'M 532 568 Q525 522 449 438 Q362 349 444 284 Q501 248 554 315 Q638 223 714 303 Q758 357 675 389 L642 426 L622 422 Q568 466 532 568 Z',
          frost,
          552,
          381,
        ),
        shape('M 248 156 Q386 85 498 151 T745 147 A318 318 0 0 0 248 156 Z', cream, 484, 89),
      );
    case 'haumea': {
      const { disk, layer, ring } = globe(222, 135, -12);
      return page(
        disk(frost, -22, -29),
        layer(58, 24, ice, 109),
        detail(ring(448, 82, 8, 7, gray).band),
      );
    }
    case 'makemake':
      return page(
        globe(278).disk(roseBrown, -55, -32),
        shape('M 258 487 Q570 706 752 233 A278 278 0 0 1 258 487 Z', chestnut, 627, 514),
        ellipse(841, 167, 44, 44, slate),
      );
    case 'eris':
      return page(
        globe(276).disk(frost, 0, -25),
        shape('M 228 398 Q414 663 739 488 A276 276 0 0 1 228 398 Z', ice, 480, 577),
        ellipse(824, 176, 58, 58, gray),
      );
    default:
      throw new Error('Missing coloring page for ' + id);
  }
}

function solarSystem(): Picture {
  const regions: Region[] = [ellipse(285, 330, 230, 230, yellow)];
  const details = ['<text x="285" y="640">Sun</text>'];
  // Use the same eight swatches for the miniature worlds and their details.
  const worlds = [
    ['Mercury', gray, 714, 149, 68],
    ['Venus', orange, 994, 149, 93],
    ['Earth', blue, 1274, 149, 97],
    ['Mars', rust, 1554, 149, 77],
    ['Jupiter', cream, 714, 490, 123],
    ['Saturn', cream, 994, 490, 70],
    ['Uranus', aqua, 1274, 490, 87],
    ['Neptune', blue, 1554, 490, 94],
  ] as const;
  for (const [name, color, x, y, r] of worlds) {
    const body = ellipse(x, y, r, r, color);
    if (name === 'Earth') {
      body.x -= 35;
      body.y += 21;
    }
    if (name === 'Mercury') {
      body.x += 25;
      body.y -= 26;
    }
    if (name === 'Mars') body.x -= 30;
    if (name === 'Neptune') {
      body.x -= 40;
      body.y += 19;
    }
    if (name === 'Jupiter') body.x -= 26;
    if (name === 'Venus') body.y += 42;
    if (name === 'Saturn') body.y -= 24;
    if (name === 'Uranus') body.x -= 25;
    regions.push(body);
    details.push(`<text x="${x}" y="${y + 172}">${name}</text>`);
  }
  for (let i = 0; i < 12; i++) {
    const angle = (i * Math.PI) / 6;
    const point = (r: number, s: number) =>
      `${285 + Math.cos(angle) * r - Math.sin(angle) * s} ${330 + Math.sin(angle) * r + Math.cos(angle) * s}`;
    regions.push(
      shape(
        `M ${point(238, -18)} Q ${point(255, -33)} ${point(275, 0)} Q ${point(255, 33)} ${point(238, 18)} Z`,
        orange,
        285 + Math.cos(angle) * 252,
        330 + Math.sin(angle) * 252,
      ),
    );
  }
  regions.push(
    detail(ellipse(688, 126, 16, 15, cream)),
    detail(ellipse(735, 177, 21, 16, cream)),
    detail(
      shape(
        'M 920 123 Q948 99 994 123 T1069 122 Q1077 144 1059 159 Q1017 176 980 151 T917 151 Z',
        cream,
        993,
        140,
      ),
    ),
    ...earthLand(1274, 149, 97, true).map((r) => (r.color === frost ? { ...r, color: cream } : r)),
    detail(shape('M 1504 91 Q1554 111 1604 91 A77 77 0 0 0 1504 91 Z', cream, 1554, 85)),
    detail(shape('M 1501 171 Q1544 177 1571 133 L1605 177 Q1565 171 1530 193 Z', gray, 1562, 161)),
    detail(shape('M 625 424 Q714 447 805 424 L817 452 Q714 477 611 452 Z', orange, 714, 443)),
    detail(shape('M 609 506 Q714 526 819 506 L810 543 Q714 561 618 543 Z', orange, 714, 532)),
    detail(ellipse(763, 542, 32, 20, rust)),
    detail(globe(70, 70, -16, 994, 490).layer(42, 0, yellow, 58)),
    detail(globe(70, 70, -16, 994, 490).ring(123, 44, 16, 9, orange).band),
    detail(globe(87, 87, -79, 1274, 490).layer(28, 10, blue, 60)),
    detail(globe(87, 87, -79, 1274, 490).ring(123, 38, 4, 3, gray).band),
    detail(ellipse(1582, 527, 25, 14, gray)),
    detail(
      shape(
        'M 1477 460 Q1507 467 1534 449 Q1571 463 1630 452 Q1589 489 1477 460 Z',
        cream,
        1554,
        461,
      ),
    ),
  );
  return picture('solar-system', 'Solar System', 'space', regions, details, {
    width: 1760,
    height: 700,
  });
}
export const spacePictures = [
  solarSystem(),
  mercury(),
  venus(),
  earth(),
  mars(),
  jupiter(),
  saturn(),
  uranus(),
  neptune(),
  ...PLANETS.map(({ id, name }) => dwarf(id, name)),
];
