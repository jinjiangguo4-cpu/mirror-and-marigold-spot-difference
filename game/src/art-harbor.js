// art-harbor.js — Scene 1, "Dawn Harbor".
// paintHarbor(changed, prefix) returns the SVG innards for one panel.
// `changed` is the set of difference ids altered in this panel (empty for
// the original, every id for the twin); `prefix` keeps gradient ids unique.

(() => {
const { rect, rrect, circle, ellipse, line, path, poly, cloud, bird, cat, person, windowPane, rand, pick } = window.MMHelpers;

function house(x, baseY, w, h, wall, roof, seed) {
  let out = rect(x, baseY - h, w, h, wall);
  out += poly(`${x - 8},${baseY - h} ${x + w / 2},${baseY - h - 34} ${x + w + 8},${baseY - h}`, roof);
  out += rect(x + w / 2 - 11, baseY - 38, 22, 38, '#6b4632');
  out += circle(x + w / 2 + 6, baseY - 19, 2.6, '#ffd873');
  out += windowPane(x + 12, baseY - h + 16, 20, 22, rand(seed) > 0.5);
  out += windowPane(x + w - 32, baseY - h + 16, 20, 22, rand(seed + 9) > 0.5);
  // Flower box under the left window.
  out += rect(x + 10, baseY - h + 40, 24, 7, '#8a5a3b');
  for (let i = 0; i < 4; i++) out += circle(x + 14 + i * 6, baseY - h + 39, 3.4, pick(seed + i, ['#e4572e', '#f2a81d', '#d95d8f']));
  return out;
}

function waves(y, seed, count, stroke) {
  let out = '';
  for (let i = 0; i < count; i++) {
    const x = 24 + rand(seed + i * 3) * 740;
    const len = 22 + rand(seed + i * 7) * 42;
    out += path(`M ${x} ${y + rand(seed + i) * 10} q ${len / 4} -6 ${len / 2} 0 q ${len / 4} 6 ${len / 2} 0`,
      'none', `stroke="${stroke}" stroke-width="3" stroke-linecap="round" fill="none" opacity="0.55"`);
  }
  return out;
}

function paintHarbor(changed, p) {
  const has = (id) => changed.has(id);
  let s = '';
  s += `<defs>
    <linearGradient id="${p}-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#9fd3e8"/><stop offset="0.55" stop-color="#f7ddae"/><stop offset="1" stop-color="#ffd9a3"/>
    </linearGradient>
    <linearGradient id="${p}-sea" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3fa7b8"/><stop offset="1" stop-color="#16697c"/>
    </linearGradient>
  </defs>`;
  s += rect(0, 0, 800, 600, `url(#${p}-sky)`);
  // Sun and its halo, low over the water.
  s += circle(648, 118, 74, '#ffdf8e', 'opacity="0.35"');
  s += circle(648, 118, 46, '#ffd873');
  s += circle(648, 118, 38, '#ffe9a8');
  s += cloud(178, 78, 1.05, '#fff6e6');
  s += cloud(468, 58, 0.8, '#fff6e6', 0.85);
  s += cloud(724, 196, 0.62, '#ffedd2', 0.8);
  // Gulls; one of them is a difference.
  s += bird(238, 132, 1, '#3c5a74');
  if (!has('harbor-gull')) s += bird(302, 104, 1.15, '#2e4a63');
  s += bird(366, 142, 0.9, '#3c5a74', -1);
  s += bird(540, 92, 0.8, '#4a6a86');
  s += bird(592, 150, 0.7, '#4a6a86', -1);
  // Far headland.
  s += path('M 0 348 Q 150 292 330 330 Q 520 366 800 318 L 800 372 L 0 372 Z', '#7fae9d', 'opacity="0.75"');
  s += path('M 0 362 Q 220 322 460 352 Q 640 372 800 346 L 800 386 L 0 386 Z', '#5d937f', 'opacity="0.8"');
  // Sea.
  s += rect(0, 366, 800, 168, `url(#${p}-sea)`);
  s += waves(392, 11, 7, '#cdeef2');
  s += waves(438, 23, 8, '#a8dde6');
  s += waves(492, 37, 7, '#8fd0dd');
  // Sun glitter path on the water.
  for (let i = 0; i < 16; i++) {
    const y = 380 + i * 9;
    const x = 648 + (rand(90 + i) - 0.5) * (30 + i * 7);
    s += line(x - 12 - i, y, x + 12 + i, y, '#ffe9a8', 3.4, 'opacity="0.65"');
  }
  // Shore and cottages.
  s += path('M 150 386 Q 400 362 660 384 L 660 402 L 150 402 Z', '#c9b189');
  s += house(196, 384, 82, 76, '#fdf0d5', '#c65b39', 5);
  // Cottage two carries the window difference at (337, 337).
  s += rect(292, 300, 90, 84, '#fbe3c2');
  s += poly('284,300 337,262 390,300', '#8a4b6b');
  s += rect(326, 346, 22, 38, '#5d4630');
  s += circle(343, 365, 2.6, '#ffd873');
  s += windowPane(324, 324, 26, 26, has('harbor-window'));
  s += windowPane(300, 322, 18, 20, true);
  s += windowPane(358, 322, 18, 20, false);
  s += rect(322, 352, 30, 7, '#8a5a3b');
  for (let i = 0; i < 5; i++) s += circle(326 + i * 6, 351, 3.4, pick(40 + i, ['#d95d8f', '#f2a81d', '#e4572e']));
  s += house(398, 386, 80, 70, '#e8f0e2', '#3f7d6b', 17);
  s += house(492, 384, 76, 82, '#fde8d8', '#b85c38', 29);
  // Chimney with a lazy smoke curl on the last cottage.
  s += rect(540, 272, 14, 26, '#9a6a52');
  s += path('M 547 268 q -12 -14 2 -24 q 14 -10 6 -24', 'none',
    'stroke="#ffffff" stroke-width="6" stroke-linecap="round" fill="none" opacity="0.75"');

  // Lighthouse on its rocks, left.
  s += path('M 18 430 Q 70 392 128 404 Q 182 414 196 446 L 196 470 L 18 470 Z', '#6e7f8c');
  s += path('M 40 438 Q 96 414 150 428', 'none', 'stroke="#93a5b1" stroke-width="7" stroke-linecap="round" fill="none"');
  const lampLit = !has('lighthouse-lamp');
  if (lampLit) {
    s += poly('132,168 330,128 330,214 132,192', '#ffe9a8', 'opacity="0.34"');
  }
  s += poly('88,404 136,404 128,214 96,214', '#fdf6e9');
  s += poly('92,356 132,356 130,318 94,318', '#d94f30');
  s += poly('95,276 129,276 127,240 97,240', '#d94f30');
  s += rect(84, 200, 56, 14, '#3c4a63');
  for (let i = 0; i < 6; i++) s += line(90 + i * 9, 200, 90 + i * 9, 186, '#3c4a63', 3);
  s += rect(94, 158, 36, 42, '#3c4a63');
  s += rect(99, 163, 26, 30, lampLit ? '#ffd873' : '#5d7186');
  if (lampLit) s += circle(112, 178, 17, '#fff3c4', 'opacity="0.8"');
  s += poly('88,158 136,158 112,126', '#c65b39');
  s += circle(112, 122, 6, '#3c4a63');
  s += windowPane(103, 288, 18, 22, true, '#3c4a63');

  // The big sailboat, centre stage.
  s += ellipse(428, 500, 118, 13, '#0d4a5a', 'opacity="0.35"');
  s += line(424, 278, 424, 458, '#6b4632', 6);
  // Jib and mainsail.
  s += poly('416,312 416,446 350,446', '#fdf3da');
  s += poly('432,300 432,446 508,446', '#fffaf0');
  // The sail stripe is a difference.
  s += poly('432,338 466,386 432,386', has('sail-stripe') ? '#e4577a' : '#128091');
  s += poly('432,404 488,446 432,446', '#f7e3ba');
  s += line(424, 282, 352, 446, '#8a97a8', 2.4);
  s += line(424, 282, 512, 452, '#8a97a8', 2.4);
  // Mast flag is a difference.
  s += poly('424,266 454,275 424,286', has('mast-flag') ? '#f2a81d' : '#e4572e');
  // Bunting from mast to stern.
  for (let i = 0; i < 6; i++) {
    const t = i / 6;
    const x = 428 + t * 82;
    const y = 300 + t * 140 + Math.sin(t * Math.PI) * 12;
    s += poly(`${x},${y} ${x + 15},${y + 4} ${x + 6},${y + 17}`, pick(70 + i, ['#e4572e', '#f2a81d', '#128091', '#d95d8f']));
  }
  // Hull.
  s += path('M 336 452 L 524 452 L 494 492 Q 428 506 366 492 Z', '#a84a32');
  s += path('M 336 452 L 524 452 L 516 466 L 346 466 Z', '#c65b39');
  for (let i = 0; i < 4; i++) s += circle(386 + i * 34, 478, 7, '#ffd873', 'stroke="#6b4632" stroke-width="3"');
  s += person(486, 452, 52, '#128091', '#f2c49b', '#f2a81d');

  // Rowboat, right.
  s += ellipse(668, 512, 74, 10, '#0d4a5a', 'opacity="0.3"');
  s += path('M 602 478 L 736 478 L 712 506 Q 668 516 626 506 Z', '#3f7d6b');
  s += rect(602, 478, 134, 9, '#2f6555');
  s += person(664, 480, 56, '#d95d8f', '#c98a5e', null);
  s += line(678, 452, 716, 492, '#8a5a3b', 5);
  s += ellipse(720, 496, 12, 6, '#a8744a', 'transform="rotate(38 720 496)"');

  // Buoy: its coat colour is a difference.
  const buoyMain = has('buoy') ? '#1e9e6a' : '#e4572e';
  const buoyBand = has('buoy') ? '#fdf6e9' : '#fdf6e9';
  s += ellipse(252, 512, 34, 7, '#0d4a5a', 'opacity="0.35"');
  s += poly('228,506 276,506 264,470 240,470', buoyMain);
  s += poly('234,490 270,490 266,478 238,478', buoyBand);
  s += line(252, 470, 252, 452, '#5d4630', 5);
  s += circle(252, 446, 9, buoyMain);
  s += circle(252, 446, 4, '#ffd873');

  // Dock foreground.
  s += rect(0, 528, 800, 72, '#9a6a44');
  for (let i = 0; i < 5; i++) s += line(0, 542 + i * 14, 800, 542 + i * 14, '#7d5433', 3, 'opacity="0.7"');
  for (let i = 0; i < 9; i++) s += line(40 + i * 92, 528, 40 + i * 92, 600, '#7d5433', 3, 'opacity="0.55"');
  for (const x of [70, 300, 540, 760]) s += rect(x, 500, 16, 42, '#6b4632');
  // Crates, barrels and a rope coil on the dock.
  s += rrect(36, 478, 58, 50, 4, '#c99a63');
  s += line(36, 478, 94, 528, '#a8744a', 5);
  s += line(94, 478, 36, 528, '#a8744a', 5);
  s += rrect(52, 440, 46, 40, 4, '#d9ae76');
  s += line(52, 460, 98, 460, '#b98a52', 4);
  s += path('M 118 528 L 124 482 Q 142 474 160 482 L 166 528 Z', '#8a5a3b');
  s += line(121, 496, 163, 496, '#5d4630', 5);
  s += line(120, 516, 165, 516, '#5d4630', 5);
  s += ellipse(232, 566, 34, 12, 'none', 'stroke="#d9c69c" stroke-width="7" fill="none"');
  s += ellipse(232, 562, 22, 8, 'none', 'stroke="#c9b189" stroke-width="6" fill="none"');
  // A gull perched on a post, watching the cat's spot.
  s += ellipse(548, 492, 17, 11, '#fdf6e9');
  s += circle(563, 482, 8, '#fdf6e9');
  s += poly('570,482 582,485 570,488', '#f2a81d');
  s += circle(565, 480, 2, '#22304a');
  s += path('M 534 490 Q 548 480 560 490', 'none', 'stroke="#b9c9d4" stroke-width="4" fill="none"');
  // The dock cat is a difference.
  if (!has('dock-cat')) {
    s += ellipse(700, 580, 30, 7, '#000000', 'opacity="0.18"');
    s += cat(698, 578, 1.18, '#e08a3c');
    s += path('M 686 552 q 10 6 22 2', 'none', 'stroke="#b96a24" stroke-width="4" fill="none"');
  }
  // Bucket of fish beside the cat's spot (present in both twins).
  s += poly('736,540 772,540 766,578 742,578', '#128091');
  s += ellipse(754, 540, 18, 6, '#0b5d6b');
  s += poly('742,538 754,524 766,538', '#b9d6de');
  s += circle(750, 532, 2.4, '#22304a');
  return s;
}
window.paintHarbor = paintHarbor;
})();
