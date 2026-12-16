// art-market.js — Scene 2, "Lantern Night Market".
// Same contract as every painter: paintMarket(changed, prefix) -> SVG innards.

(() => {
const { rect, rrect, circle, ellipse, line, path, poly, star, lantern, person, cat, rand, pick } = window.MMHelpers;

function awning(x, y, w, colors) {
  // Striped, scalloped stall awning.
  let out = '';
  const stripes = 8;
  const sw = w / stripes;
  for (let i = 0; i < stripes; i++) {
    out += poly(`${x + i * sw},${y + 36} ${x + i * sw + 5},${y + 2} ${x + (i + 1) * sw + 5},${y + 2} ${x + (i + 1) * sw},${y + 36}`, colors[i % colors.length]);
    out += circle(x + (i + 0.5) * sw, y + 37, sw / 2, colors[i % colors.length]);
  }
  out += line(x + 2, y + 2, x + w + 8, y + 2, 'rgba(0,0,0,0.28)', 4);
  out += line(x - 6, y + 36, x + w + 6, y + 36, 'rgba(0,0,0,0.25)', 3);
  return out;
}

function stall(x, w, awningColors, counter) {
  let out = '';
  out += rect(x + 8, 366, 10, 196, '#5d4630');
  out += rect(x + w - 18, 366, 10, 196, '#5d4630');
  out += rect(x + 14, 392, w - 28, 84, '#3a3350'); // shadowed interior
  out += awning(x, 322, w, awningColors);
  out += rrect(x, 472, w, 90, 6, counter);
  out += rect(x, 472, w, 14, 'rgba(255,255,255,0.16)');
  for (let i = 0; i < 5; i++) out += line(x + 14 + i * (w / 5), 492, x + 14 + i * (w / 5), 556, 'rgba(0,0,0,0.18)', 4);
  return out;
}

function fruitCrate(cx, cy, fruit, leaf) {
  let out = rrect(cx - 52, cy - 6, 104, 42, 5, '#8a5a3b');
  out += line(cx - 52, cy + 12, cx + 52, cy + 12, '#6b4632', 4);
  const rows = [[-36, -14], [-12, -16], [12, -16], [36, -14], [-24, -30], [0, -32], [24, -30], [0, -46]];
  for (const [dx, dy] of rows) {
    out += circle(cx + dx, cy + dy, 14, fruit);
    out += circle(cx + dx - 4, cy + dy - 5, 4.5, 'rgba(255,255,255,0.45)');
    out += ellipse(cx + dx + 6, cy + dy - 13, 6, 3.4, leaf, `transform="rotate(-24 ${cx + dx + 6} ${cy + dy - 13})"`);
  }
  return out;
}

function paintMarket(changed, p) {
  const has = (id) => changed.has(id);
  let s = '';
  s += `<defs>
    <linearGradient id="${p}-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1b2148"/><stop offset="0.6" stop-color="#33305e"/><stop offset="1" stop-color="#5b3a63"/>
    </linearGradient>
  </defs>`;
  s += rect(0, 0, 800, 600, `url(#${p}-sky)`);
  // Stars.
  for (let i = 0; i < 90; i++) {
    const x = rand(300 + i) * 800;
    const y = rand(400 + i) * 250;
    s += circle(x, y, 0.9 + rand(500 + i) * 1.7, '#fff6d8', `opacity="${0.35 + rand(600 + i) * 0.6}"`);
  }
  // Moon: the crescent shadow is a difference.
  s += circle(692, 92, 58, '#ffe9a8', 'opacity="0.18"');
  s += circle(692, 92, 37, '#fdf0c0');
  s += circle(680, 82, 7, '#ecd9a0');
  s += circle(704, 104, 5.5, '#ecd9a0');
  s += circle(700, 76, 4, '#ecd9a0');
  if (!has('moon-shadow')) s += circle(668, 80, 33, '#232a52', 'opacity="0.92"');

  // Rooftop skyline with lit windows.
  const roofs = [
    [0, 268, 120, 150], [108, 238, 104, 180], [200, 282, 128, 136], [316, 248, 112, 170],
    [416, 276, 124, 142], [528, 242, 108, 176], [624, 280, 96, 138], [708, 252, 92, 166],
  ];
  roofs.forEach(([x, y, w, h], bi) => {
    s += rect(x, y, w, h, bi % 2 ? '#2c2a4a' : '#353257');
    s += poly(`${x - 6},${y} ${x + w / 2},${y - 30} ${x + w + 6},${y}`, '#211f3d');
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const lit = rand(bi * 40 + r * 7 + c) > 0.45;
        s += rect(x + 14 + c * (w / 3.2), y + 22 + r * 40, 17, 23, lit ? '#ffd873' : '#45436e',
          lit ? 'opacity="0.92"' : '');
      }
    }
  });
  // Chimney and its smoke curl (a difference) above the middle roofs.
  s += rect(460, 224, 24, 38, '#4a4468');
  s += rect(456, 218, 32, 9, '#38345a');
  if (!has('chimney-smoke')) {
    s += path('M 472 214 q -16 -16 0 -30 q 16 -14 4 -30', 'none',
      'stroke="#cfc8e8" stroke-width="7" stroke-linecap="round" fill="none" opacity="0.8"');
    s += circle(478, 150, 9, '#cfc8e8', 'opacity="0.55"');
  }

  // Strings of lanterns sagging across the street.
  const stringA = [[64, 128], [140, 152], [252, 178], [330, 162], [402, 138]];
  const stringB = [[402, 138], [478, 172], [640, 196], [724, 168]];
  s += path('M 20 104 Q 210 196 402 122 Q 590 196 782 128', 'none',
    'stroke="#14122e" stroke-width="3.5" fill="none"');
  const lanternColors = ['#e4572e', '#f2a81d', '#d95d8f', '#e4572e', '#f2762e'];
  stringA.forEach(([x, y], i) => {
    const isDiff = x === 252;
    const color = isDiff && has('string-lantern') ? '#1a9a8c' : lanternColors[i % lanternColors.length];
    s += lantern(x, y, 21, color);
  });
  stringB.forEach(([x, y], i) => {
    s += lantern(x, y, 21, lanternColors[(i + 2) % lanternColors.length]);
  });
  // An extra lantern joins the second string in the twin.
  if (has('extra-lantern')) s += lantern(562, 208, 21, '#f2a81d');
  // Small bulb strings under the lanterns.
  for (let i = 0; i < 26; i++) {
    const t = i / 25;
    const x = 30 + t * 740;
    const y = 132 + Math.sin(t * Math.PI * 2.2) * 26 + t * 8;
    s += circle(x, y, 3.6, pick(800 + i, ['#ffd873', '#ffb52e', '#ffe9a8']), 'opacity="0.9"');
  }

  // Three stalls. The middle awning's stripes are a difference.
  s += stall(56, 212, ['#128091', '#fdf6e9'], '#7a4a5e');
  s += stall(296, 212, has('awning') ? ['#7a4a9e', '#fdf6e9'] : ['#e4572e', '#fdf6e9'], '#8a5a3b');
  s += stall(536, 212, ['#1e7d5a', '#fdf6e9'], '#5e4a7a');

  // Hanging sign over the fruit stall: star becomes moon.
  s += line(148, 322, 148, 276, '#14122e', 4);
  s += circle(148, 302, 31, '#fdf0c0', 'stroke="#8a5a1e" stroke-width="5"');
  if (has('hanging-sign')) {
    s += circle(152, 302, 17, '#f2a81d');
    s += circle(162, 296, 14, '#fdf0c0');
  } else {
    s += star(148, 302, 19, '#e4572e');
  }

  // Goods: fruit (a difference), jars and bread, fabric bolts.
  s += fruitCrate(172, 500, has('fruit-pile') ? '#7fb069' : '#f2762e', '#2c7a4b');
  s += fruitCrate(96, 512, '#d95d8f', '#2c7a4b');
  s += person(226, 470, 74, '#f2a81d', '#8a5a3b', '#e4572e'); // fruit seller
  for (let i = 0; i < 5; i++) {
    const x = 330 + i * 36;
    s += rrect(x, 424 - (i % 2) * 12, 26, 48 + (i % 2) * 12, 7, pick(900 + i, ['#d95d8f', '#128091', '#f2a81d', '#7fb069', '#e4572e']));
    s += rect(x + 3, 416 - (i % 2) * 12, 20, 10, '#5d4630');
    s += circle(x + 13, 448, 7, 'rgba(255,255,255,0.5)');
  }
  for (let i = 0; i < 4; i++) {
    s += ellipse(348 + i * 38, 486, 19, 11, '#e0aa6e');
    s += path(`M ${336 + i * 38} 482 q 12 -7 24 0`, 'none', 'stroke="#b97f42" stroke-width="3" fill="none"');
  }
  s += person(472, 470, 74, '#128091', '#f2c49b', null); // jar seller
  // Steam curling from a noodle pot on the middle counter.
  s += path('M 420 470 L 428 440 L 468 440 L 476 470 Z', '#45436e');
  s += ellipse(448, 440, 20, 6, '#ffd873');
  s += path('M 440 430 q -8 -12 2 -20 M 456 430 q 8 -12 -2 -20', 'none',
    'stroke="#ffffff" stroke-width="4" stroke-linecap="round" fill="none" opacity="0.75"');
  for (let i = 0; i < 5; i++) {
    const x = 566 + i * 34;
    s += rrect(x, 404, 26, 68, 5, pick(950 + i, ['#d95d8f', '#f2a81d', '#128091', '#7a4a9e', '#e4572e']));
    s += line(x, 424, x + 26, 424, 'rgba(255,255,255,0.45)', 4);
    s += line(x, 446, x + 26, 446, 'rgba(255,255,255,0.45)', 4);
  }
  s += lantern(716, 438, 17, '#e4572e');
  s += lantern(88, 438, 17, '#f2a81d');
  s += cat(700, 566, 0.95, '#45436e');

  // Cobblestone street.
  s += rect(0, 562, 800, 38, '#2c2a4a');
  for (let i = 0; i < 34; i++) {
    s += ellipse(rand(1000 + i) * 800, 570 + rand(1100 + i) * 24, 17, 5.5, '#3a3860');
  }
  s += ellipse(400, 578, 340, 16, '#ffd873', 'opacity="0.10"');

  // Shoppers in the street; one hat is a difference.
  s += person(300, 586, 104, '#3f7d9e', '#f2c49b', '#22304a');
  s += rrect(322, 528, 26, 34, 5, '#f2a81d'); // shopping bag
  s += person(612, 574, 102, '#c65b7a', '#c98a5e', has('shopper-hat') ? null : '#f2a81d');
  s += rrect(636, 520, 24, 32, 5, '#128091');
  s += person(150, 592, 92, '#5e7a4a', '#f2c49b', null);
  s += circle(168, 540, 13, '#f2762e'); // a pumpkin carried home
  s += path('M 168 528 q 3 -8 9 -9', 'none', 'stroke="#2c7a4b" stroke-width="4" fill="none"');
  return s;
}
window.paintMarket = paintMarket;
})();
