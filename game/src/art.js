// Twinlight Atelier — tiny canvas art toolkit.
// Every picture in the game is painted from code with these helpers; a seeded
// random generator makes decorative detail (speckles, stars, waves) identical
// in both copies of a scene, so the only differences are the planted ones.

export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function grad(g, x0, y0, x1, y1, stops) {
  const gr = g.createLinearGradient(x0, y0, x1, y1);
  for (const [at, col] of stops) gr.addColorStop(at, col);
  return gr;
}

export function circ(g, x, y, r, fill) {
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { g.fillStyle = fill; g.fill(); }
}

export function ell(g, x, y, rx, ry, fill, rot = 0) {
  g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { g.fillStyle = fill; g.fill(); }
}

export function rr(g, x, y, w, h, r, fill) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
}

export function poly(g, pts, fill) {
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
}

export function line(g, x0, y0, x1, y1, col, w = 2, cap = 'round') {
  g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1);
  g.strokeStyle = col; g.lineWidth = w; g.lineCap = cap; g.stroke();
}

export function curve(g, pts, col, w = 2) {
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i + 2 < pts.length; i += 2) {
    g.quadraticCurveTo(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
  }
  g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.stroke();
}

export function ring(g, x, y, r, col, w = 3) {
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2);
  g.strokeStyle = col; g.lineWidth = w; g.stroke();
}

/** Soft drop shadow ellipse under an object. */
export function shadow(g, x, y, rx, ry, alpha = 0.18) {
  ell(g, x, y, rx, ry, `rgba(20,16,40,${alpha})`);
}

/** Deterministic speckle texture inside a rectangle. */
export function speckle(g, seed, x, y, w, h, n, col, rMax = 2.2) {
  const r = rng(seed);
  g.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const px = x + r() * w, py = y + r() * h, pr = 0.6 + r() * rMax;
    g.beginPath(); g.arc(px, py, pr, 0, Math.PI * 2); g.fill();
  }
}

/** A puffy storybook cloud centred on (x, y). */
export function cloud(g, x, y, s, col) {
  ell(g, x, y, 34 * s, 15 * s, col);
  ell(g, x - 24 * s, y + 4 * s, 22 * s, 11 * s, col);
  ell(g, x + 25 * s, y + 4 * s, 24 * s, 12 * s, col);
  ell(g, x - 6 * s, y - 9 * s, 20 * s, 13 * s, col);
  ell(g, x + 13 * s, y - 7 * s, 16 * s, 11 * s, col);
}

/** Five-pointed star. */
export function star(g, x, y, r, col, rot = -Math.PI / 2) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = rot + (i * Math.PI) / 5;
    pts.push([x + Math.cos(a) * rad, y + Math.sin(a) * rad]);
  }
  poly(g, pts, col);
}

/** A simple round-canopy tree. */
export function tree(g, x, y, s, trunk, leaf, leafDark) {
  rr(g, x - 4 * s, y - 34 * s, 8 * s, 36 * s, 3 * s, trunk);
  circ(g, x, y - 62 * s, 30 * s, leafDark);
  circ(g, x - 22 * s, y - 44 * s, 21 * s, leaf);
  circ(g, x + 22 * s, y - 44 * s, 21 * s, leaf);
  circ(g, x, y - 74 * s, 24 * s, leaf);
  circ(g, x - 10 * s, y - 82 * s, 8 * s, 'rgba(255,255,255,0.20)');
}

/** A pine tree with layered boughs and a dusting of colour on top. */
export function pine(g, x, y, s, col, colDark, snowCol = null) {
  rr(g, x - 3.5 * s, y - 16 * s, 7 * s, 18 * s, 2 * s, '#5b3a26');
  const tiers = [[46, 0], [38, 30], [29, 58], [19, 84]];
  tiers.forEach(([w, up], i) => {
    poly(g, [[x - w * s, y - up * s], [x + w * s, y - up * s], [x, y - (up + 44) * s]], i % 2 ? col : colDark);
    if (snowCol) {
      poly(g, [[x - w * 0.45 * s, y - (up + 22) * s], [x + w * 0.45 * s, y - (up + 22) * s], [x, y - (up + 44) * s]], snowCol);
    }
  });
}

/** Vignette + warm paper grain over a finished picture. */
export function finish(g, W, H, seed) {
  const v = g.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(24,14,38,0.20)');
  g.fillStyle = v; g.fillRect(0, 0, W, H);
  speckle(g, seed, 0, 0, W, H, 260, 'rgba(255,250,235,0.05)', 1.4);
}
