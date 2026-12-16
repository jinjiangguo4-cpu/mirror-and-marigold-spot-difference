// art-glasshouse.js — Scene 4, "The Glasshouse".
// paintGlasshouse(changed, prefix) -> SVG innards for one panel.

(() => {
const { rect, rrect, circle, ellipse, line, path, poly, text, rand, pick } = window.MMHelpers;

function palm(x, baseY, h, lean) {
  let out = path(`M ${x - 7} ${baseY} Q ${x + lean * 0.4} ${baseY - h * 0.6} ${x + lean} ${baseY - h} L ${x + lean + 10} ${baseY - h} Q ${x + lean * 0.5} ${baseY - h * 0.55} ${x + 8} ${baseY} Z`, '#8a6a48');
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (0.08 + i * 0.14);
    const tx = x + lean + 5 + Math.cos(a) * h * 0.52;
    const ty = baseY - h - Math.sin(a) * h * 0.3 + Math.abs(i - 3) * 9;
    out += path(`M ${x + lean + 5} ${baseY - h} Q ${(x + lean + tx) / 2} ${ty - 26} ${tx} ${ty + 22}`,
      'none', `stroke="${i % 2 ? '#2c9468' : '#1e7d5a'}" stroke-width="9" stroke-linecap="round" fill="none"`);
  }
  out += circle(x + lean - 4, baseY - h + 8, 8, '#6b8e3c');
  out += circle(x + lean + 12, baseY - h + 10, 7, '#7fa34a');
  return out;
}

function flowerCluster(cx, cy, w, petal, seed) {
  let out = ellipse(cx, cy + 16, w / 2, 24, '#2c7a4b');
  for (let i = 0; i < 26; i++) {
    const x = cx + (rand(seed + i * 3) - 0.5) * w;
    const y = cy + (rand(seed + i * 7) - 0.5) * 38;
    out += circle(x, y, 8.5, petal);
    out += circle(x, y, 3.4, '#fff3c4');
  }
  for (let i = 0; i < 14; i++) {
    const x = cx + (rand(seed + 200 + i) - 0.5) * w;
    out += ellipse(x, cy + 12 + rand(seed + 300 + i) * 16, 11, 5, '#3da35d',
      `transform="rotate(${-30 + rand(seed + i) * 60} ${x} ${cy + 16})"`);
  }
  return out;
}

function hangingBasket(x, y) {
  let out = line(x, y - 92, x, y - 18, '#5d6a4a', 3);
  out += line(x, y - 60, x - 26, y - 14, '#5d6a4a', 2.4);
  out += line(x, y - 60, x + 26, y - 14, '#5d6a4a', 2.4);
  out += path(`M ${x - 34} ${y - 16} Q ${x} ${y + 26} ${x + 34} ${y - 16} Z`, '#a84a32');
  out += ellipse(x, y - 16, 34, 9, '#7d3a28');
  for (let i = 0; i < 9; i++) {
    const fx = x - 28 + i * 7;
    out += circle(fx, y - 24 - (i % 3) * 5, 7.5, pick(4000 + i, ['#d95d8f', '#f2a81d', '#e4572e']));
    out += circle(fx, y - 24 - (i % 3) * 5, 2.8, '#fff3c4');
  }
  for (let i = 0; i < 5; i++) {
    const vx = x - 26 + i * 13;
    out += path(`M ${vx} ${y - 12} q ${i % 2 ? 8 : -8} 22 0 40`, 'none',
      'stroke="#2c7a4b" stroke-width="4" stroke-linecap="round" fill="none"');
  }
  return out;
}

function paintGlasshouse(changed, p) {
  const has = (id) => changed.has(id);
  let s = '';
  s += `<defs>
    <linearGradient id="${p}-air" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#dff3e4"/><stop offset="0.55" stop-color="#f4f7dc"/><stop offset="1" stop-color="#e9f0c8"/>
    </linearGradient>
    <clipPath id="${p}-dome"><path d="M 56 566 L 56 330 A 344 300 0 0 1 744 330 L 744 566 Z"/></clipPath>
  </defs>`;
  s += rect(0, 0, 800, 600, '#cfe8d8');
  s += path('M 56 566 L 56 330 A 344 300 0 0 1 744 330 L 744 566 Z', `url(#${p}-air)`);
  // Sun rays slanting through the glass.
  s += sunRays();
  function sunRays() {
    let out = `<g clip-path="url(#${p}-dome)">`;
    for (let i = 0; i < 5; i++) {
      out += poly(`${150 + i * 130},40 ${215 + i * 130},40 ${60 + i * 130},566 ${-10 + i * 130},566`,
        '#fff3c4', 'opacity="0.20"');
    }
    return out + '</g>';
  }
  // One glass pane catches a teal tint in the twin.
  if (has('glass-pane')) {
    s += poly('356,66 448,66 466,168 338,168', '#37b8c8', 'opacity="0.42"');
  }
  // Glass ribs and horizontal arcs.
  s += `<g clip-path="url(#${p}-dome)" fill="none" stroke="#7fae9d" stroke-width="4" opacity="0.75">`;
  for (let i = -3; i <= 3; i++) {
    s += `<path d="M 400 44 Q ${400 + i * 128} 300 ${400 + i * 118} 566"/>`;
  }
  for (const [y, rx] of [[150, 318], [238, 344], [330, 350], [428, 350]]) {
    s += `<path d="M ${400 - rx} ${y} Q 400 ${y - 56} ${400 + rx} ${y}"/>`;
  }
  s += '</g>';
  s += path('M 56 566 L 56 330 A 344 300 0 0 1 744 330 L 744 566', 'none',
    'stroke="#4a7d6b" stroke-width="9" fill="none"');
  s += circle(400, 42, 13, '#f2a81d', 'stroke="#4a7d6b" stroke-width="5"');

  // Hanging baskets; the right one is a difference.
  s += hangingBasket(178, 196);
  if (!has('hanging-basket')) s += hangingBasket(622, 196);
  // Trailing vines from the ribs.
  for (const [x, len] of [[300, 90], [500, 110], [400, 70]]) {
    s += path(`M ${x} 96 q -14 ${len / 2} 0 ${len}`, 'none',
      'stroke="#2c7a4b" stroke-width="4.5" stroke-linecap="round" fill="none"');
    for (let i = 0; i < 5; i++) {
      s += ellipse(x + (i % 2 ? 11 : -11), 116 + i * (len / 5), 10, 5.5, '#3da35d',
        `transform="rotate(${i % 2 ? 32 : -32} ${x} ${116 + i * (len / 5)})"`);
    }
  }
  // Butterfly: its wing colour is a difference.
  const wing = has('butterfly') ? '#7a4a9e' : '#f2762e';
  s += ellipse(302, 188, 19, 12, wing, 'transform="rotate(-32 302 188)"');
  s += ellipse(334, 188, 19, 12, wing, 'transform="rotate(32 334 188)"');
  s += ellipse(306, 210, 14, 9, wing, 'transform="rotate(28 306 210)" opacity="0.85"');
  s += ellipse(330, 210, 14, 9, wing, 'transform="rotate(-28 330 210)" opacity="0.85"');
  s += ellipse(318, 200, 5, 17, '#3c2a4a');
  s += path('M 316 186 q -10 -14 -20 -16 M 320 186 q 10 -14 20 -16', 'none',
    'stroke="#3c2a4a" stroke-width="2.6" fill="none"');
  s += circle(302, 186, 4, '#fff3c4');
  s += circle(334, 186, 4, '#fff3c4');
  // Bees.
  for (const [x, y] of [[320, 250], [548, 226], [452, 286]]) {
    s += ellipse(x, y, 10, 7.5, '#f2c81d');
    s += line(x - 3, y - 7, x - 3, y + 7, '#3c2a1a', 3.4);
    s += line(x + 3, y - 7, x + 3, y + 7, '#3c2a1a', 3.4);
    s += ellipse(x - 2, y - 11, 8, 4.5, '#ffffff', 'opacity="0.75"');
  }

  // Palms and back planting.
  s += palm(118, 512, 252, 34);
  s += palm(692, 512, 238, -30);
  s += flowerCluster(268, 486, 150, '#d95d8f', 4100);
  s += flowerCluster(540, 486, 150, '#f2a81d', 4200);
  // The left flower bed changes colour.
  s += flowerCluster(208, 448, 158, has('flower-bed') ? '#f2c81d' : '#e4579a', 4300);
  s += flowerCluster(656, 440, 150, '#9a6ae0', 4400);

  // Path to the fountain.
  s += poly('352,600 448,600 424,516 376,516', '#e3d3ab');
  for (let i = 0; i < 4; i++) {
    s += ellipse(400, 586 - i * 22, 40 - i * 5, 9, '#cbb27f');
  }
  s += rect(0, 556, 800, 44, '#7fb069');
  s += poly('352,600 448,600 424,516 376,516', '#e8d9b8');
  for (let i = 0; i < 40; i++) {
    s += line(rand(4500 + i) * 800, 600, rand(4500 + i) * 800 + 4, 584 + rand(4600 + i) * 10, '#5e9450', 3);
  }

  // Fountain: one water arc is a difference.
  s += ellipse(400, 534, 104, 16, '#8a97a8');
  s += path('M 302 516 Q 400 548 498 516 L 488 540 Q 400 564 312 540 Z', '#aebdd2');
  s += ellipse(400, 516, 98, 15, '#7fd4e6');
  s += ellipse(400, 516, 70, 10, '#a8e6f2');
  s += rect(390, 446, 20, 66, '#8a97a8');
  s += ellipse(400, 448, 44, 10, '#aebdd2');
  s += ellipse(400, 446, 36, 8, '#7fd4e6');
  s += rect(394, 398, 12, 48, '#8a97a8');
  s += circle(400, 390, 13, '#aebdd2');
  s += circle(400, 368, 7, '#7fd4e6');
  // Arcs of water from the crown to both basins.
  s += path('M 400 374 Q 356 402 366 444', 'none', 'stroke="#5fc4de" stroke-width="5" stroke-linecap="round" fill="none" opacity="0.9"');
  if (!has('fountain-arc')) {
    s += path('M 400 374 Q 444 402 434 444', 'none', 'stroke="#5fc4de" stroke-width="5" stroke-linecap="round" fill="none" opacity="0.9"');
  }
  s += path('M 366 452 Q 336 484 344 514', 'none', 'stroke="#5fc4de" stroke-width="4.5" stroke-linecap="round" fill="none" opacity="0.85"');
  s += path('M 434 452 Q 464 484 456 514', 'none', 'stroke="#5fc4de" stroke-width="4.5" stroke-linecap="round" fill="none" opacity="0.85"');
  for (const [x, y] of [[356, 438], [446, 438], [340, 508], [462, 508], [400, 352]]) {
    s += circle(x, y, 4, '#cdeef8');
  }
  // A robin on the fountain rim.
  s += ellipse(470, 502, 15, 11, '#8a6a48');
  s += circle(482, 494, 8.5, '#8a6a48');
  s += circle(482, 498, 6, '#e4572e');
  s += poly('490,494 501,497 490,500', '#f2a81d');
  s += circle(484, 492, 2, '#22304a');
  s += poly('456,500 440,508 458,510', '#6b5236');

  // Fern sign: its arrow flips.
  s += rect(518, 302, 8, 74, '#6b4632');
  const arrowRight = !has('sign-arrow');
  if (arrowRight) {
    s += poly('484,284 548,284 566,302 548,320 484,320', '#8a5a3b');
  } else {
    s += poly('560,284 496,284 478,302 496,320 560,320', '#8a5a3b');
  }
  s += text(522, 309, 'FERNS', 17, '#fff3c4', 'text-anchor="middle" font-weight="bold" letter-spacing="2"');

  // Bench with a book whose cover changes.
  s += rect(196, 512, 112, 10, '#8a5a3b');
  s += rect(196, 488, 112, 9, '#a8744a');
  s += rect(196, 472, 112, 9, '#a8744a');
  s += rect(204, 522, 10, 34, '#5d4630');
  s += rect(290, 522, 10, 34, '#5d4630');
  s += rrect(232, 496, 40, 15, 3, has('bench-book') ? '#128091' : '#c0392b',
    'transform="rotate(-6 252 503)"');
  s += rect(236, 499, 32, 4, '#fff8ea', 'transform="rotate(-6 252 503)"');

  // Watering can: its colour is a difference.
  const can = has('watering-can') ? '#e4572e' : '#128091';
  s += rrect(540, 506, 46, 34, 7, can);
  s += path('M 586 514 L 618 496 L 624 506 L 590 528 Z', can);
  s += ellipse(622, 500, 9, 6, can, 'transform="rotate(-30 622 500)"');
  s += path('M 542 512 Q 522 506 526 490', 'none', `stroke="${can}" stroke-width="7" stroke-linecap="round" fill="none"`);
  s += path('M 548 506 Q 562 486 580 506', 'none', `stroke="${can}" stroke-width="6" fill="none"`);
  for (let i = 0; i < 5; i++) s += circle(624 + i * 4, 516 + i * 7, 2.8, '#5fc4de', 'opacity="0.85"');

  // Peacock showing off; one tail eye is a difference.
  const tailCx = 662;
  const tailCy = 508;
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * (1.08 + i * 0.105);
    const ex = tailCx + Math.cos(a) * 86;
    const ey = tailCy + Math.sin(a) * 86;
    s += line(tailCx, tailCy - 8, ex, ey, '#1e7d5a', 5);
    s += ellipse(ex, ey, 15, 20, '#2c9468', `transform="rotate(${(a * 180) / Math.PI + 90} ${ex} ${ey})"`);
    const isLostEye = i === 4;
    if (!(isLostEye && has('peacock-eye'))) {
      s += ellipse(ex, ey, 9, 13, '#128091', `transform="rotate(${(a * 180) / Math.PI + 90} ${ex} ${ey})"`);
      s += ellipse(ex, ey, 5, 8, '#f2a81d', `transform="rotate(${(a * 180) / Math.PI + 90} ${ex} ${ey})"`);
      s += ellipse(ex, ey, 2.6, 4.4, '#22304a', `transform="rotate(${(a * 180) / Math.PI + 90} ${ex} ${ey})"`);
    }
  }
  s += ellipse(tailCx, tailCy, 27, 34, '#155e8c');
  s += path(`M ${tailCx - 6} ${tailCy - 26} Q ${tailCx - 2} ${tailCy - 62} ${tailCx + 8} ${tailCy - 72}`, 'none',
    'stroke="#155e8c" stroke-width="13" stroke-linecap="round" fill="none"');
  s += circle(tailCx + 10, tailCy - 76, 12, '#1a76a8');
  s += poly(`${tailCx + 20},${tailCy - 78} ${tailCx + 34},${tailCy - 73} ${tailCx + 20},${tailCy - 69}`, '#5d4630');
  s += circle(tailCx + 13, tailCy - 79, 2.6, '#ffffff');
  for (let i = -1; i <= 1; i++) {
    s += line(tailCx + 10, tailCy - 87, tailCx + 10 + i * 9, tailCy - 104, '#1a76a8', 2.6);
    s += circle(tailCx + 10 + i * 9, tailCy - 106, 4.4, '#37b8c8');
  }
  s += line(tailCx - 9, tailCy + 30, tailCx - 11, tailCy + 52, '#5d4630', 4.5);
  s += line(tailCx + 9, tailCy + 30, tailCx + 12, tailCy + 52, '#5d4630', 4.5);

  // Big plant pot, lower left; its stripe is a difference.
  s += path('M 52 500 L 132 500 L 120 566 L 64 566 Z', '#b85c38');
  s += rect(46, 486, 92, 18, '#a84a32');
  if (!has('pot-stripe')) s += rect(57, 522, 70, 12, '#fdf0c0');
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (0.12 + i * 0.13);
    const tx = 92 + Math.cos(a) * 62;
    const ty = 492 - Math.sin(a) * 74;
    s += path(`M 92 492 Q ${(92 + tx) / 2} ${ty - 18} ${tx} ${ty}`, 'none',
      `stroke="${i % 2 ? '#2c9468' : '#1e7d5a'}" stroke-width="8" stroke-linecap="round" fill="none"`);
    s += ellipse(tx, ty, 13, 6.5, '#3da35d', `transform="rotate(${-40 + i * 14} ${tx} ${ty})"`);
  }
  // Small pots along the path.
  for (const [x, flower] of [[330, '#d95d8f'], [486, '#f2a81d']]) {
    s += path(`M ${x - 17} 540 L ${x + 17} 540 L ${x + 12} 570 L ${x - 12} 570 Z`, '#a84a32');
    s += circle(x, 528, 13, '#2c7a4b');
    s += circle(x - 7, 520, 6.5, flower);
    s += circle(x + 8, 522, 6.5, flower);
    s += circle(x, 514, 6.5, flower);
  }
  return s;
}
window.paintGlasshouse = paintGlasshouse;
})();
