// art-observatory.js — Scene 3, "Alpine Observatory".
// paintObservatory(changed, prefix) -> SVG innards for one panel.

(() => {
const { rect, rrect, circle, ellipse, line, path, poly, star, pine, windowPane, rand } = window.MMHelpers;

function auroraBand(y, color, opacity, phase) {
  let d = `M -20 ${y}`;
  for (let x = 0; x <= 820; x += 90) {
    d += ` Q ${x + 45} ${y + Math.sin(phase + x / 130) * 34} ${x + 90} ${y + Math.cos(phase + x / 170) * 16}`;
  }
  d += ` L 820 ${y + 66} Q 560 ${y + 96} 300 ${y + 70} Q 90 ${y + 50} -20 ${y + 78} Z`;
  return path(d, color, `opacity="${opacity}"`);
}

function snowCap(x, y, w) {
  return poly(`${x - w / 2},${y + w * 0.42} ${x - w * 0.18},${y + w * 0.3} ${x},${y} ${x + w * 0.2},${y + w * 0.34} ${x + w / 2},${y + w * 0.42} ${x + w * 0.22},${y + w * 0.5} ${x},${y + w * 0.38} ${x - w * 0.24},${y + w * 0.52}`, '#f4f9ff');
}

function paintObservatory(changed, p) {
  const has = (id) => changed.has(id);
  let s = '';
  s += `<defs>
    <linearGradient id="${p}-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0d1b3e"/><stop offset="0.55" stop-color="#1d3468"/><stop offset="1" stop-color="#3a5a8c"/>
    </linearGradient>
    <linearGradient id="${p}-snow" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#eef6ff"/><stop offset="1" stop-color="#c9def2"/>
    </linearGradient>
  </defs>`;
  s += rect(0, 0, 800, 600, `url(#${p}-sky)`);
  // Aurora ribbons.
  s += auroraBand(36, '#2ee6a8', 0.30, 0.4);
  s += auroraBand(74, '#37c8e6', 0.24, 2.1);
  s += auroraBand(112, '#8a7ae6', 0.18, 4.0);
  // Stars.
  for (let i = 0; i < 110; i++) {
    s += circle(rand(2000 + i) * 800, rand(2100 + i) * 300, 0.8 + rand(2200 + i) * 1.6,
      '#ffffff', `opacity="${0.3 + rand(2300 + i) * 0.7}"`);
  }
  // The brightest star is a difference.
  if (!has('bright-star')) {
    s += circle(118, 92, 22, '#fff3c4', 'opacity="0.28"');
    s += star(118, 92, 15, '#fff3c4');
  }
  // A shooting star appears in the twin.
  if (has('shooting-star')) {
    s += line(214, 66, 286, 112, '#ffffff', 4.5, 'opacity="0.9"');
    s += line(228, 60, 286, 104, '#bfe6ff', 2.6, 'opacity="0.7"');
    s += star(290, 114, 11, '#ffffff');
  }
  // Moon, upper right.
  s += circle(726, 78, 44, '#fdf0c0', 'opacity="0.16"');
  s += circle(726, 78, 27, '#fdf0c0');
  s += circle(716, 70, 5.5, '#ecd9a0');
  s += circle(736, 88, 4.2, '#ecd9a0');

  // Mountain ranges with snow caps.
  s += poly('-20,420 130,238 280,420', '#46648c');
  s += snowCap(130, 238, 96);
  s += poly('170,430 360,208 550,430', '#3a5880');
  s += snowCap(360, 208, 118);
  s += poly('470,430 650,252 830,430', '#46648c');
  s += snowCap(650, 252, 104);
  s += poly('-20,452 210,330 430,452', '#5d7ea6');
  s += poly('380,452 610,338 830,452', '#55749c');

  // Snowfield.
  s += path('M 0 448 Q 260 424 520 444 Q 680 456 800 442 L 800 600 L 0 600 Z', `url(#${p}-snow)`);
  // Pine forest band.
  const pines = [
    [30, 486, 96], [300, 472, 74], [352, 482, 92], [404, 468, 66], [446, 480, 84],
    [716, 478, 88], [764, 492, 104], [676, 466, 62], [262, 462, 58],
  ];
  for (const [x, y, h] of pines) {
    s += pine(x, y, h, ['#174a3a', '#1d5c46', '#256e52']);
    s += ellipse(x, y + 3, h * 0.3, 7, '#b9d2ea');
  }
  // A little pine grows by the path in the twin.
  if (has('little-pine')) s += pine(88, 516, 88, ['#1d6b4f', '#23805e', '#2c9468']);

  // Cabin, left. Its window and chimney smoke are differences.
  s += ellipse(182, 508, 104, 12, '#a9c6e2');
  s += rect(104, 408, 156, 94, '#8a5a3b');
  for (let i = 0; i < 5; i++) s += line(104, 426 + i * 18, 260, 426 + i * 18, '#74482c', 4, 'opacity="0.8"');
  s += poly('88,412 182,344 276,412', '#5d4630');
  s += poly('88,412 182,344 276,412 258,412 182,358 106,412', '#f4f9ff');
  for (let i = 0; i < 7; i++) {
    const x = 116 + i * 22;
    s += poly(`${x},404 ${x + 7},404 ${x + 3.5},${420 + (i % 3) * 6}`, '#dff1ff', 'opacity="0.9"');
  }
  s += rect(228, 352, 20, 34, '#6e7f8c');
  if (!has('cabin-smoke')) {
    s += path('M 238 346 q -14 -14 0 -26 q 14 -12 4 -26', 'none',
      'stroke="#e8f2fc" stroke-width="7" stroke-linecap="round" fill="none" opacity="0.85"');
    s += circle(244, 290, 8, '#e8f2fc', 'opacity="0.6"');
  }
  s += windowPane(159, 433, 26, 26, !has('cabin-window'));
  s += windowPane(116, 436, 20, 22, true);
  s += rrect(216, 438, 30, 64, 4, '#5d3423');
  s += circle(239, 472, 3, '#ffd873');
  s += path('M 216 452 q 15 -12 30 0', 'none', 'stroke="#2c7a4b" stroke-width="6" fill="none"');
  s += circle(231, 444, 5, '#e4572e');
  // Woodpile and sled beside the cabin.
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 4 - r; c++) {
      s += circle(282 + c * 17 + r * 8, 492 - r * 15, 8, '#c99a63', 'stroke="#8a5a3b" stroke-width="2.5"');
    }
  }
  s += path('M 120 540 q 44 10 84 0 l -8 -12 l -68 0 Z', '#c65b39');
  s += line(126, 548, 198, 548, '#8a97a8', 4);

  // Observatory, right: stone base, dome, slit, telescope, flag tower.
  s += ellipse(596, 508, 132, 13, '#a9c6e2');
  s += rect(498, 396, 196, 106, '#7d8aa0');
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 5; c++) {
      s += rect(506 + c * 38 + (r % 2) * 16, 404 + r * 24, 32, 18, 'none',
        'stroke="#66738a" stroke-width="2.5" fill="none" opacity="0.7"');
    }
  }
  s += rect(492, 384, 208, 16, '#5d6a80');
  s += windowPane(522, 428, 22, 28, true, '#3c4a63');
  s += windowPane(646, 428, 22, 28, true, '#3c4a63');
  s += rrect(578, 442, 36, 60, 16, '#3c4a63');
  s += circle(605, 474, 3.2, '#ffd873');
  // Dome.
  s += path('M 492 388 A 104 104 0 0 1 700 388 Z', '#aebdd2');
  s += path('M 492 388 A 104 104 0 0 1 700 388', 'none', 'stroke="#8a9ab2" stroke-width="4" fill="none"');
  for (let i = 1; i < 5; i++) {
    const x = 492 + i * 41.6;
    s += path(`M ${x} 388 Q ${x + (i - 2.5) * 10} 312 596 286`, 'none',
      'stroke="#93a5bc" stroke-width="3" fill="none" opacity="0.8"');
  }
  s += ellipse(596, 388, 104, 12, '#8a9ab2');
  // The dome slit is a difference: open with the telescope out, or shut.
  if (has('dome-slit')) {
    s += path('M 582 388 L 586 292 Q 596 284 606 292 L 610 388 Z', '#93a5bc');
    s += line(596, 292, 596, 388, '#7d8ea6', 3);
  } else {
    s += path('M 580 388 L 584 290 Q 596 282 608 290 L 612 388 Z', '#16263f');
    s += line(596, 330, 640, 262, '#d9e4f2', 13);
    s += line(596, 330, 640, 262, '#8a9ab2', 5);
    s += circle(643, 258, 10, '#3c4a63');
    s += circle(643, 258, 5, '#9fd3e8');
  }
  // Flag tower: its flag colour is a difference.
  s += rect(646, 300, 22, 92, '#66738a');
  s += poly('640,302 674,302 657,282', '#4a5870');
  s += line(657, 282, 657, 206, '#3c4a63', 4);
  s += poly('657,206 692,216 657,228', has('dome-flag') ? '#128091' : '#e4572e');
  s += circle(657, 203, 5, '#ffd873');

  // Snowman with a scarf (a difference), carrot nose, twig arms.
  s += ellipse(332, 580, 46, 9, '#a9c6e2');
  s += circle(332, 544, 36, '#ffffff');
  s += circle(332, 498, 26, '#ffffff');
  s += circle(332, 460, 19, '#ffffff');
  s += line(310, 492, 278, 468, '#6b4632', 5);
  s += line(354, 492, 386, 464, '#6b4632', 5);
  s += circle(325, 456, 2.8, '#22304a');
  s += circle(339, 456, 2.8, '#22304a');
  s += poly('332,462 356,466 332,470', '#f2762e');
  const scarf = has('snowman-scarf') ? '#128091' : '#e4572e';
  s += path('M 314 476 Q 332 486 350 476 L 350 488 Q 332 498 314 488 Z', scarf);
  s += rect(342, 484, 13, 34, scarf);
  s += line(342, 510, 355, 510, 'rgba(255,255,255,0.6)', 4);
  s += circle(332, 500, 3.4, '#22304a');
  s += circle(332, 516, 3.4, '#22304a');
  s += rect(316, 430, 32, 8, '#22304a');
  s += rect(322, 408, 20, 24, '#22304a');
  s += rect(322, 424, 20, 6, '#e4572e');

  // Skier gliding past; the coat colour is a difference.
  s += path('M 392 566 Q 480 540 590 562', 'none', 'stroke="#ffffff" stroke-width="5" fill="none" opacity="0.8"');
  s += line(430, 560, 522, 548, '#c65b39', 5);
  s += line(436, 568, 528, 556, '#a84a32', 5);
  const coat = has('skier-coat') ? '#7a4a9e' : '#f2a81d';
  s += line(468, 522, 452, 554, '#22304a', 9);
  s += line(482, 524, 494, 552, '#22304a', 9);
  s += path('M 452 486 Q 474 474 492 490 L 486 526 Q 468 534 454 524 Z', coat);
  s += line(458, 496, 432, 522, coat, 9);
  s += line(488, 498, 512, 518, coat, 9);
  s += line(432, 522, 424, 556, '#5d6a80', 3.5);
  s += line(512, 518, 522, 550, '#5d6a80', 3.5);
  s += circle(474, 472, 13, '#f2c49b');
  s += path('M 461 470 Q 474 454 487 470 L 487 464 Q 474 458 461 464 Z', '#e4572e');
  s += path('M 462 486 q -22 4 -34 16', 'none', 'stroke="#e4572e" stroke-width="7" stroke-linecap="round" fill="none"');

  // Path lanterns and a frozen pond with skate marks.
  for (const x of [356, 430, 700]) {
    s += line(x, 540, x, 500, '#3c4a63', 4);
    s += circle(x, 494, 15, '#ffd873', 'opacity="0.3"');
    s += rrect(x - 7, 486, 14, 16, 3, '#ffd873', 'stroke="#3c4a63" stroke-width="2.5"');
  }
  s += ellipse(150, 572, 108, 20, '#bfe0f2');
  s += path('M 78 570 q 40 -12 78 0 q 38 10 72 -2', 'none', 'stroke="#ffffff" stroke-width="3.5" fill="none" opacity="0.85"');
  s += path('M 96 580 q 34 -8 66 0', 'none', 'stroke="#ffffff" stroke-width="3" fill="none" opacity="0.7"');
  // Falling snow.
  for (let i = 0; i < 70; i++) {
    s += circle(rand(3000 + i) * 800, rand(3100 + i) * 600, 1.6 + rand(3200 + i) * 2.2,
      '#ffffff', `opacity="${0.35 + rand(3300 + i) * 0.55}"`);
  }
  return s;
}
window.paintObservatory = paintObservatory;
})();
