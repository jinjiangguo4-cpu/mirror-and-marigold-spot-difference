// svg-helpers.js — tiny string builders every scene painter shares.
// Scenes are drawn as inline SVG in an 800x600 viewBox, so a difference
// has one stable coordinate pair no matter how large the panel renders.
// Classic script (not a module) so the game also runs from file://.

window.MMHelpers = (() => {
  const W = 800;
  const H = 600;

  /** Deterministic pseudo-random in [0,1) from an integer seed.
   *  Both twins call it with the same seeds, so decoration (stars, windows,
   *  flowers) lands identically and only the planted differences disagree. */
  function rand(seed) {
    let x = (seed * 2654435761) >>> 0;
    x ^= x >> 15;
    x = (x * 2246822519) >>> 0;
    x ^= x >> 13;
    return (x >>> 0) / 4294967296;
  }

  /** Pick from a palette by seed, deterministically. */
  function pick(seed, palette) {
    return palette[Math.floor(rand(seed) * palette.length) % palette.length];
  }

  const num = (v) => Math.round(v * 10) / 10;

  function rect(x, y, w, h, fill, extra = '') {
    return `<rect x="${num(x)}" y="${num(y)}" width="${num(w)}" height="${num(h)}" fill="${fill}" ${extra}/>`;
  }
  function rrect(x, y, w, h, r, fill, extra = '') {
    return `<rect x="${num(x)}" y="${num(y)}" width="${num(w)}" height="${num(h)}" rx="${r}" fill="${fill}" ${extra}/>`;
  }
  function circle(cx, cy, r, fill, extra = '') {
    return `<circle cx="${num(cx)}" cy="${num(cy)}" r="${num(r)}" fill="${fill}" ${extra}/>`;
  }
  function ellipse(cx, cy, rx, ry, fill, extra = '') {
    return `<ellipse cx="${num(cx)}" cy="${num(cy)}" rx="${num(rx)}" ry="${num(ry)}" fill="${fill}" ${extra}/>`;
  }
  function line(x1, y1, x2, y2, stroke, width = 3, extra = '') {
    return `<line x1="${num(x1)}" y1="${num(y1)}" x2="${num(x2)}" y2="${num(y2)}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" ${extra}/>`;
  }
  function path(d, fill, extra = '') {
    return `<path d="${d}" fill="${fill}" ${extra}/>`;
  }
  function poly(points, fill, extra = '') {
    return `<polygon points="${points}" fill="${fill}" ${extra}/>`;
  }
  function group(inner, extra = '') {
    return `<g ${extra}>${inner}</g>`;
  }
  function text(x, y, str, size, fill, extra = '') {
    return `<text x="${num(x)}" y="${num(y)}" font-size="${size}" fill="${fill}" font-family="Georgia, serif" ${extra}>${str}</text>`;
  }

  /** A soft cloud made of overlapping ellipses. */
  function cloud(cx, cy, scale, fill, opacity = 0.92) {
    const s = scale;
    return group(
      ellipse(cx, cy, 52 * s, 20 * s, fill) +
      ellipse(cx - 34 * s, cy + 6 * s, 34 * s, 15 * s, fill) +
      ellipse(cx + 36 * s, cy + 7 * s, 38 * s, 16 * s, fill) +
      ellipse(cx + 4 * s, cy - 13 * s, 34 * s, 18 * s, fill),
      `opacity="${opacity}"`,
    );
  }

  /** A little bird: two arcs. flip mirrors it. */
  function bird(x, y, scale, stroke, flip = 1) {
    const s = scale * flip;
    return path(
      `M ${x - 16 * s} ${y} Q ${x - 6 * s} ${y - 10 * scale} ${x} ${y} Q ${x + 6 * s} ${y - 10 * scale} ${x + 16 * s} ${y}`,
      'none', `stroke="${stroke}" stroke-width="${3 * scale}" stroke-linecap="round" fill="none"`,
    );
  }

  /** A five-point star centred on (cx, cy). */
  function star(cx, cy, r, fill, extra = '') {
    let pts = '';
    for (let i = 0; i < 10; i++) {
      const rad = i % 2 === 0 ? r : r * 0.45;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      pts += `${num(cx + rad * Math.cos(a))},${num(cy + rad * Math.sin(a))} `;
    }
    return poly(pts.trim(), fill, extra);
  }

  /** A pine tree: trunk plus three stacked triangles. */
  function pine(x, baseY, h, greens = ['#1d6b4f', '#23805e', '#2c9468']) {
    const w = h * 0.42;
    let out = rect(x - h * 0.035, baseY - h * 0.14, h * 0.07, h * 0.14, '#6b4632');
    for (let i = 0; i < 3; i++) {
      const ty = baseY - h * (0.1 + i * 0.3);
      const tw = w * (1 - i * 0.24);
      out += poly(`${x - tw / 2},${ty} ${x + tw / 2},${ty} ${x},${ty - h * 0.42}`, greens[i % greens.length]);
    }
    return out;
  }

  /** A round-canopy tree with a few fruit dots. */
  function roundTree(x, baseY, h, canopy, fruit, seed = 1) {
    let out = path(`M ${x - 6} ${baseY} Q ${x} ${baseY - h * 0.45} ${x + 5} ${baseY} Z`, '#7a5238');
    out += line(x, baseY - h * 0.34, x - h * 0.2, baseY - h * 0.55, '#7a5238', 6);
    out += line(x, baseY - h * 0.38, x + h * 0.22, baseY - h * 0.58, '#7a5238', 6);
    const cy = baseY - h * 0.72;
    out += circle(x, cy, h * 0.34, canopy);
    out += circle(x - h * 0.26, cy + h * 0.1, h * 0.24, canopy);
    out += circle(x + h * 0.26, cy + h * 0.1, h * 0.24, canopy);
    for (let i = 0; i < 9; i++) {
      const a = rand(seed * 31 + i) * Math.PI * 2;
      const d = h * (0.1 + rand(seed * 57 + i) * 0.26);
      out += circle(x + Math.cos(a) * d, cy + Math.sin(a) * d * 0.85, 5.5, fruit);
    }
    return out;
  }

  /** A person seen simply: head, coat, legs. coat/hat colours vary. */
  function person(x, baseY, h, coat, skin = '#f2c49b', hat = null) {
    const headR = h * 0.11;
    const headY = baseY - h + headR;
    let out = '';
    out += line(x - h * 0.07, baseY - h * 0.34, x - h * 0.09, baseY, '#3c4a63', h * 0.075);
    out += line(x + h * 0.07, baseY - h * 0.34, x + h * 0.1, baseY, '#3c4a63', h * 0.075);
    out += path(`M ${x - h * 0.16} ${baseY - h * 0.3} L ${x - h * 0.12} ${baseY - h * 0.74} Q ${x} ${baseY - h * 0.82} ${x + h * 0.12} ${baseY - h * 0.74} L ${x + h * 0.16} ${baseY - h * 0.3} Z`, coat);
    out += line(x - h * 0.12, baseY - h * 0.7, x - h * 0.24, baseY - h * 0.42, coat, h * 0.07);
    out += line(x + h * 0.12, baseY - h * 0.7, x + h * 0.24, baseY - h * 0.46, coat, h * 0.07);
    out += circle(x, headY, headR, skin);
    if (hat) {
      out += ellipse(x, headY - headR * 0.55, headR * 1.5, headR * 0.42, hat);
      out += path(`M ${x - headR} ${headY - headR * 0.5} Q ${x} ${headY - headR * 2.1} ${x + headR} ${headY - headR * 0.5} Z`, hat);
    }
    return out;
  }

  /** A cat sitting, tail curled. */
  function cat(x, baseY, s, fur) {
    let out = '';
    out += path(`M ${x + 16 * s} ${baseY} Q ${x + 34 * s} ${baseY - 4 * s} ${x + 30 * s} ${baseY - 22 * s}`, 'none',
      `stroke="${fur}" stroke-width="${6 * s}" stroke-linecap="round" fill="none"`);
    out += ellipse(x, baseY - 14 * s, 17 * s, 15 * s, fur);
    out += circle(x - 4 * s, baseY - 34 * s, 12 * s, fur);
    out += poly(`${x - 15 * s},${baseY - 42 * s} ${x - 11 * s},${baseY - 54 * s} ${x - 5 * s},${baseY - 44 * s}`, fur);
    out += poly(`${x - 2 * s},${baseY - 45 * s} ${x + 4 * s},${baseY - 55 * s} ${x + 7 * s},${baseY - 42 * s}`, fur);
    out += circle(x - 8 * s, baseY - 35 * s, 1.8 * s, '#22304a');
    out += circle(x + 1 * s, baseY - 35 * s, 1.8 * s, '#22304a');
    return out;
  }

  /** A hanging lantern with a warm glow. */
  function lantern(x, y, r, body, glow = true) {
    let out = '';
    if (glow) out += circle(x, y, r * 1.55, '#ffd873', 'opacity="0.13"');
    out += line(x, y - r * 1.9, x, y - r * 0.95, '#2c2c3a', 2.5);
    out += ellipse(x, y, r * 0.82, r, body);
    out += ellipse(x, y, r * 0.45, r * 0.96, 'none', 'stroke="rgba(0,0,0,0.18)" stroke-width="2" fill="none"');
    out += rect(x - r * 0.34, y - r * 1.12, r * 0.68, r * 0.24, '#8a5a1e');
    out += rect(x - r * 0.34, y + r * 0.9, r * 0.68, r * 0.24, '#8a5a1e');
    out += line(x, y + r * 1.14, x, y + r * 1.55, '#c0392b', 3);
    return out;
  }

  /** A window with frame, cross bars and optional warm light. */
  function windowPane(x, y, w, h, lit, frame = '#5d4630') {
    let out = rect(x - 3, y - 3, w + 6, h + 6, frame);
    out += rect(x, y, w, h, lit ? '#ffd873' : '#9fc6d4');
    out += line(x + w / 2, y, x + w / 2, y + h, frame, 3);
    out += line(x, y + h / 2, x + w, y + h / 2, frame, 3);
    if (lit) out += rect(x, y, w, h, '#fff3c4', 'opacity="0.35"');
    return out;
  }

  return {
    W, H, rand, pick, rect, rrect, circle, ellipse, line, path, poly,
    group, text, cloud, bird, star, pine, roundTree, person, cat,
    lantern, windowPane,
  };
})();
