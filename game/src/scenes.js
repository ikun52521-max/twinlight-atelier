// Twinlight Atelier — the four painted scenes.
// Each scene is a function draw(g, W, H, v): g is a 2D canvas context, the
// picture is 600x450, and v maps difference ids to true in the altered twin.
// The original is drawn with v = {}; the twin with every id true. Decorative
// detail comes from seeded generators, so both copies match pixel for pixel
// except at the planted differences listed beside each scene.

import { rng, grad, circ, ell, rr, poly, line, curve, ring, shadow, speckle, cloud, star, tree, pine, finish } from './art.js';

/* ------------------------------------------------------------------ */
/* Scene 1 — Harbor at Dusk                                            */
/* ------------------------------------------------------------------ */

function drawHarbor(g, W, H, v) {
  // Sky: apricot melting into violet.
  g.fillStyle = grad(g, 0, 0, 0, 280, [[0, '#3d3a6e'], [0.42, '#8a5a8e'], [0.75, '#e8836b'], [1, '#f7b267']]);
  g.fillRect(0, 0, W, 282);
  const r = rng(7101);
  for (let i = 0; i < 46; i++) circ(g, r() * W, r() * 120, 0.8 + r() * 1.3, `rgba(255,244,214,${0.25 + r() * 0.55})`);

  // The low sun, with a halo. In the twin a cloud has drifted across it.
  const sunX = 472, sunY = 86;
  const halo = g.createRadialGradient(sunX, sunY, 8, sunX, sunY, 105);
  halo.addColorStop(0, 'rgba(255,214,140,0.85)');
  halo.addColorStop(0.45, 'rgba(255,170,110,0.35)');
  halo.addColorStop(1, 'rgba(255,170,110,0)');
  g.fillStyle = halo; g.fillRect(sunX - 110, sunY - 110, 220, 220);
  circ(g, sunX, sunY, 34, '#ffd98a');
  circ(g, sunX, sunY, 28, '#ffe9b0');
  cloud(g, 150, 66, 0.9, 'rgba(90,64,110,0.75)');
  cloud(g, 330, 44, 0.65, 'rgba(110,74,116,0.65)');
  cloud(g, 545, 150, 0.7, 'rgba(150,84,104,0.55)');
  if (v.suncloud) {
    cloud(g, sunX - 4, sunY + 6, 1.25, 'rgba(84,58,104,0.92)');
    cloud(g, sunX + 30, sunY - 14, 0.8, 'rgba(104,70,118,0.9)');
  }

  // Gulls wheeling over the water; one is missing from the twin.
  const gull = (x, y, s, flap) => {
    curve(g, [[x - 13 * s, y + flap * s], [x - 5 * s, y - 6 * s], [x, y], [x + 5 * s, y - 6 * s], [x + 13 * s, y + flap * s]], '#2e2a4a', 2.6 * s);
  };
  gull(238, 96, 1, 3); gull(292, 74, 0.8, 5); gull(352, 128, 0.9, 2); gull(196, 140, 0.7, 4);
  if (!v.gull) gull(392, 92, 1.05, 4);

  // Far headland and the harbour town along the shore.
  poly(g, [[0, 282], [0, 238], [90, 214], [190, 232], [300, 250], [430, 244], [600, 262], [600, 282]], '#4a3a63');
  const house = (x, y, w, h, wall, roof) => {
    rr(g, x, y - h, w, h, 2, wall);
    poly(g, [[x - 4, y - h], [x + w + 4, y - h], [x + w / 2, y - h - 17]], roof);
  };
  house(150, 282, 46, 40, '#e8d8c8', '#7a4458');
  house(202, 282, 54, 52, '#f2e3ce', '#8c4a52');
  house(262, 282, 42, 34, '#e2cdb4', '#6e3f56');
  house(310, 282, 50, 44, '#eeddc6', '#7a4458');
  house(366, 282, 40, 30, '#e8d8c8', '#8c4a52');
  // Windows; the tall house's middle window goes dark in the twin.
  const win = (x, y, lit) => { rr(g, x, y, 9, 12, 2, lit ? '#ffd166' : '#3a3358'); if (lit) rr(g, x + 1, y + 1, 3, 4, 1, '#fff3c4'); };
  win(160, 256, true); win(178, 256, false); win(214, 242, true); win(238, 242, true);
  win(226, 260, !v.window);
  win(274, 258, true); win(322, 250, false); win(340, 250, true); win(378, 260, true);
  rr(g, 222, 268, 11, 14, 3, '#5b3a4a');

  // Sea.
  g.fillStyle = grad(g, 0, 282, 0, H, [[0, '#7a5a86'], [0.25, '#5d4a7e'], [1, '#2e2a56']]);
  g.fillRect(0, 282, W, H - 282);
  // Sun path glittering on the water.
  const rs = rng(7102);
  for (let i = 0; i < 90; i++) {
    const y = 290 + rs() * 145, spread = 14 + (y - 282) * 0.55;
    const x = sunX + (rs() - 0.5) * 2 * spread;
    line(g, x - 4 - rs() * 9, y, x + 4 + rs() * 9, y, `rgba(255,${190 + (rs() * 40) | 0},120,${0.35 + rs() * 0.45})`, 2);
  }
  const rw = rng(7103);
  for (let i = 0; i < 70; i++) {
    const x = rw() * W, y = 292 + rw() * 148;
    curve(g, [[x, y], [x + 8, y - 3], [x + 16, y]], 'rgba(200,190,235,0.28)', 1.8);
  }

  // Rocky point and lighthouse on the left.
  poly(g, [[0, 450], [0, 330], [38, 300], [96, 292], [140, 318], [152, 450]], '#39304f');
  poly(g, [[0, 450], [0, 368], [60, 340], [120, 356], [140, 450]], '#2e2745');
  speckle(g, 7104, 0, 300, 150, 150, 90, 'rgba(210,190,225,0.16)', 2.4);
  const lx = 82;
  shadow(g, lx, 306, 34, 7, 0.3);
  // Tower with coral bands.
  poly(g, [[lx - 21, 304], [lx + 21, 304], [lx + 14, 168], [lx - 14, 168]], '#f4ead8');
  g.save();
  g.beginPath(); g.moveTo(lx - 21, 304); g.lineTo(lx + 21, 304); g.lineTo(lx + 14, 168); g.lineTo(lx - 14, 168); g.closePath(); g.clip();
  g.fillStyle = '#d9574f';
  g.fillRect(lx - 24, 188, 48, 26); g.fillRect(lx - 24, 240, 48, 28);
  g.fillStyle = 'rgba(70,40,70,0.18)'; g.fillRect(lx + 4, 160, 20, 150);
  g.restore();
  rr(g, lx - 5, 262, 10, 15, 4, '#4a3550');
  circ(g, lx, 224, 4.5, '#ffd166');
  // Gallery, lamp room and cap.
  rr(g, lx - 19, 158, 38, 8, 3, '#3a3358');
  rr(g, lx - 12, 132, 24, 27, 3, v.lamp ? '#4a4470' : '#ffe6a3');
  line(g, lx - 12, 132, lx - 12, 159, '#3a3358', 3); line(g, lx + 12, 132, lx + 12, 159, '#3a3358', 3);
  line(g, lx, 132, lx, 159, '#3a3358', 2);
  poly(g, [[lx - 16, 132], [lx + 16, 132], [lx, 112]], '#b8433f');
  circ(g, lx, 110, 3.5, '#3a3358');
  // The beam sweeps out over the harbour — absent in the twin.
  if (!v.lamp) {
    const beam = g.createLinearGradient(lx, 145, 430, 215);
    beam.addColorStop(0, 'rgba(255,232,160,0.5)');
    beam.addColorStop(1, 'rgba(255,232,160,0)');
    poly(g, [[lx + 10, 138], [438, 196], [438, 252], [lx + 10, 154]], beam);
    circ(g, lx, 145, 7, '#fff6cf');
  }

  // Fishing boat with a striped sail at centre; its pennant vanishes in the twin.
  const bx = 302, by = 356;
  shadow(g, bx, by + 26, 62, 8, 0.25);
  line(g, bx, by - 108, bx, by + 6, '#4a2f28', 4);
  poly(g, [[bx + 4, by - 104], [bx + 4, by - 12], [bx + 52, by - 12]], '#f6ecd9');
  g.save();
  g.beginPath(); g.moveTo(bx + 4, by - 104); g.lineTo(bx + 4, by - 12); g.lineTo(bx + 52, by - 12); g.closePath(); g.clip();
  g.fillStyle = '#e2725b';
  for (let i = 0; i < 4; i++) g.fillRect(bx, by - 96 + i * 24, 58, 10);
  g.restore();
  poly(g, [[bx - 4, by - 92], [bx - 4, by - 12], [bx - 38, by - 12]], '#e9dcc4');
  if (!v.flag) poly(g, [[bx, by - 108], [bx + 26, by - 101], [bx, by - 94]], '#ffd166');
  poly(g, [[bx - 58, by], [bx + 62, by], [bx + 44, by + 24], [bx - 40, by + 24]], '#8c4a3a');
  poly(g, [[bx - 58, by], [bx + 62, by], [bx + 56, by + 9], [bx - 50, by + 9]], '#a85a44');
  circ(g, bx - 24, by + 13, 4, '#f4ead8'); circ(g, bx + 2, by + 13, 4, '#f4ead8'); circ(g, bx + 28, by + 13, 4, '#f4ead8');
  rr(g, bx - 34, by - 16, 20, 16, 3, '#6e3f30');
  circ(g, bx + 30, by - 8, 7, '#d9574f'); ring(g, bx + 30, by - 8, 7, '#f4ead8', 2.4);

  // Small rowboat, right.
  const rx2 = 452, ry2 = 402;
  shadow(g, rx2, ry2 + 16, 44, 6, 0.25);
  poly(g, [[rx2 - 42, ry2], [rx2 + 44, ry2], [rx2 + 30, ry2 + 16], [rx2 - 28, ry2 + 16]], '#3f6d7a');
  poly(g, [[rx2 - 42, ry2], [rx2 + 44, ry2], [rx2 + 39, ry2 + 6], [rx2 - 36, ry2 + 6]], '#4f8694');
  line(g, rx2 - 6, ry2 - 2, rx2 - 34, ry2 - 20, '#7a5238', 3.5);
  ell(g, rx2 - 38, ry2 - 23, 8, 4, '#96683f', -0.6);

  // Channel buoy — coral in the original, teal in the twin.
  const ux = 534, uy = 338;
  ell(g, ux, uy + 14, 20, 4.5, 'rgba(220,205,245,0.35)');
  poly(g, [[ux - 13, uy + 12], [ux + 13, uy + 12], [ux + 8, uy - 12], [ux - 8, uy - 12]], v.buoy ? '#2a9d8f' : '#e4572e');
  rr(g, ux - 10, uy - 2, 20, 6, 2, '#f4ead8');
  line(g, ux, uy - 12, ux, uy - 26, '#3a3358', 3);
  circ(g, ux, uy - 30, 5, '#ffd166');

  // Wooden dock along the bottom right, lantern post, crates, and the harbour cat.
  g.fillStyle = '#5b4034'; g.fillRect(392, 424, 208, 26);
  g.fillStyle = '#6e4e3e';
  for (let x = 398; x < 600; x += 26) g.fillRect(x, 424, 3, 26);
  g.fillRect(392, 424, 208, 5);
  rr(g, 402, 398, 30, 26, 3, '#8a623f'); rr(g, 402, 398, 30, 6, 3, '#a1784f');
  line(g, 402, 411, 432, 411, '#6e4a2c', 2);
  rr(g, 562, 404, 26, 20, 3, '#7a5636');
  line(g, 556, 424, 556, 366, '#3a2c30', 4);
  curve(g, [[556, 366], [556, 354], [544, 352]], '#3a2c30', 4);
  circ(g, 541, 358, 9, 'rgba(255,209,102,0.35)');
  rr(g, 535, 350, 12, 15, 3, '#ffd166'); rr(g, 533, 347, 16, 4, 2, '#3a2c30');
  if (!v.cat) {
    const cx = 478, cy = 424;
    ell(g, cx, cy - 8, 13, 10, '#2c2742');
    circ(g, cx + 10, cy - 19, 8, '#2c2742');
    poly(g, [[cx + 4, cy - 25], [cx + 6, cy - 33], [cx + 10, cy - 26]], '#2c2742');
    poly(g, [[cx + 12, cy - 26], [cx + 16, cy - 33], [cx + 18, cy - 24]], '#2c2742');
    curve(g, [[cx - 12, cy - 6], [cx - 24, cy - 10], [cx - 22, cy - 24]], '#2c2742', 4.5);
    circ(g, cx + 13, cy - 20, 1.6, '#ffd166');
  }
  finish(g, W, H, 7105);
}

/* ------------------------------------------------------------------ */
/* Scene 2 — Alpine Cabin                                              */
/* ------------------------------------------------------------------ */

function drawAlpine(g, W, H, v) {
  g.fillStyle = grad(g, 0, 0, 0, 320, [[0, '#141b3d'], [0.55, '#2b3766'], [1, '#5a6aa8']]);
  g.fillRect(0, 0, W, H);
  const r = rng(8201);
  for (let i = 0; i < 130; i++) {
    const x = r() * W, y = r() * 240, s = 0.7 + r() * 1.6;
    circ(g, x, y, s, `rgba(235,242,255,${0.35 + r() * 0.6})`);
  }
  // One bright named star winks out in the twin.
  if (!v.brightstar) {
    star(g, 148, 62, 9, '#fff6cf');
    line(g, 148, 44, 148, 80, 'rgba(255,246,207,0.5)', 1.6);
    line(g, 130, 62, 166, 62, 'rgba(255,246,207,0.5)', 1.6);
  }
  // Aurora ribbons.
  for (let band = 0; band < 3; band++) {
    g.beginPath();
    for (let x = 0; x <= W; x += 12) {
      const y = 58 + band * 26 + Math.sin(x / 95 + band * 1.7) * 20;
      if (x === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    for (let x = W; x >= 0; x -= 12) {
      const y = 92 + band * 26 + Math.sin(x / 95 + band * 1.7) * 20;
      g.lineTo(x, y);
    }
    g.closePath();
    g.fillStyle = ['rgba(94,234,190,0.13)', 'rgba(110,200,250,0.10)', 'rgba(190,140,255,0.08)'][band];
    g.fill();
  }
  // Moon: full in the original, a crescent in the twin.
  const mx = 508, my = 74;
  const glow = g.createRadialGradient(mx, my, 6, mx, my, 80);
  glow.addColorStop(0, 'rgba(240,244,255,0.55)'); glow.addColorStop(1, 'rgba(240,244,255,0)');
  g.fillStyle = glow; g.fillRect(mx - 85, my - 85, 170, 170);
  circ(g, mx, my, 27, '#f2f0dc');
  circ(g, mx - 9, my - 6, 5, '#ddd8bc'); circ(g, mx + 8, my + 10, 4, '#e3dec4'); circ(g, mx + 12, my - 12, 3, '#ddd8bc');
  if (v.moon) circ(g, mx + 15, my - 7, 23, '#232c56');

  // Mountain ranges, snow-capped.
  const ridge = (pts, col, snow) => {
    poly(g, pts, col);
    for (let i = 1; i < pts.length - 1; i += 2) {
      const [px, py] = pts[i];
      poly(g, [[px - 26, py + 34], [px, py], [px + 26, py + 34], [px + 10, py + 26], [px, py + 36], [px - 12, py + 25]], snow);
    }
  };
  ridge([[0, 300], [80, 168], [150, 252], [238, 138], [330, 258], [420, 176], [500, 262], [600, 196], [600, 300]], '#3d4a7d', '#cdd9f2');
  ridge([[0, 330], [60, 238], [140, 310], [300, 300], [470, 252], [600, 316], [600, 330]], '#2e3a66', '#aebfe4');

  // Snowfield.
  g.fillStyle = grad(g, 0, 318, 0, H, [[0, '#dfe9fa'], [1, '#aebfe0']]);
  g.beginPath();
  g.moveTo(0, 332);
  g.quadraticCurveTo(160, 312, 330, 330);
  g.quadraticCurveTo(480, 346, 600, 330);
  g.lineTo(600, H); g.lineTo(0, H); g.closePath(); g.fill();
  speckle(g, 8202, 0, 330, W, 120, 200, 'rgba(255,255,255,0.75)', 1.8);
  speckle(g, 8203, 0, 340, W, 110, 90, 'rgba(140,165,215,0.35)', 2);

  // Pine forest flanks.
  pine(g, 36, 372, 1.05, '#1f4d46', '#173c38', 'rgba(230,240,255,0.85)');
  pine(g, 84, 392, 0.8, '#256055', '#1c4a42', 'rgba(230,240,255,0.8)');
  pine(g, 566, 380, 1.0, '#1f4d46', '#173c38', 'rgba(230,240,255,0.85)');
  pine(g, 522, 402, 0.72, '#256055', '#1c4a42', 'rgba(230,240,255,0.8)');
  pine(g, 392, 356, 0.62, '#256055', '#1c4a42', 'rgba(230,240,255,0.75)');
  pine(g, 120, 352, 0.58, '#256055', '#1c4a42', 'rgba(230,240,255,0.75)');

  // The owl on its branch, top left — gone in the twin.
  line(g, 0, 150, 118, 132, '#4a3428', 7);
  line(g, 52, 143, 84, 118, '#4a3428', 4);
  ell(g, 96, 128, 16, 5, 'rgba(235,243,255,0.9)');
  if (!v.owl) {
    const ox = 88, oy = 104;
    ell(g, ox, oy + 8, 15, 19, '#7a5a40');
    ell(g, ox, oy + 13, 9, 12, '#c8a87e');
    circ(g, ox, oy - 12, 13, '#8a684a');
    poly(g, [[ox - 12, oy - 20], [ox - 8, oy - 30], [ox - 3, oy - 21]], '#7a5a40');
    poly(g, [[ox + 12, oy - 20], [ox + 8, oy - 30], [ox + 3, oy - 21]], '#7a5a40');
    circ(g, ox - 5.5, oy - 13, 4.6, '#fff6e0'); circ(g, ox + 5.5, oy - 13, 4.6, '#fff6e0');
    circ(g, ox - 5.5, oy - 13, 2.2, '#241a12'); circ(g, ox + 5.5, oy - 13, 2.2, '#241a12');
    poly(g, [[ox - 3, oy - 7], [ox + 3, oy - 7], [ox, oy - 2]], '#e8a13a');
    ell(g, ox - 14, oy + 8, 5, 12, '#6b4c34', 0.25); ell(g, ox + 14, oy + 8, 5, 12, '#6b4c34', -0.25);
  }

  // Log cabin, centre left.
  const cx = 238, cy = 372;
  shadow(g, cx, cy + 4, 96, 10, 0.22);
  rr(g, cx - 78, cy - 78, 156, 78, 4, '#7a5238');
  for (let i = 0; i < 6; i++) line(g, cx - 78, cy - 66 + i * 13, cx + 78, cy - 66 + i * 13, 'rgba(60,36,22,0.55)', 2.4);
  for (let i = 0; i < 6; i++) { circ(g, cx - 78, cy - 72 + i * 13, 4, '#96683f'); circ(g, cx + 78, cy - 72 + i * 13, 4, '#96683f'); }
  // Roof with snow blanket and icicles.
  poly(g, [[cx - 94, cy - 74], [cx + 94, cy - 74], [cx, cy - 138]], '#5b3a2c');
  poly(g, [[cx - 94, cy - 74], [cx + 94, cy - 74], [cx + 78, cy - 86], [cx - 78, cy - 86]], '#eef4ff');
  poly(g, [[cx - 46, cy - 108], [cx + 46, cy - 108], [cx, cy - 138]], '#f4f9ff');
  const ri = rng(8204);
  for (let i = 0; i < 9; i++) {
    const x = cx - 84 + i * 21 + ri() * 6, len = 9 + ri() * 12;
    poly(g, [[x, cy - 74], [x + 5, cy - 74], [x + 2.5, cy - 74 + len]], 'rgba(205,228,252,0.92)');
  }
  // Chimney and its smoke curls — still air in the twin.
  rr(g, cx + 42, cy - 128, 20, 34, 3, '#8a6a58');
  rr(g, cx + 39, cy - 133, 26, 8, 3, '#eef4ff');
  if (!v.smoke) {
    circ(g, cx + 54, cy - 146, 8, 'rgba(232,238,250,0.85)');
    circ(g, cx + 64, cy - 162, 11, 'rgba(232,238,250,0.7)');
    circ(g, cx + 78, cy - 180, 14, 'rgba(232,238,250,0.5)');
    circ(g, cx + 96, cy - 196, 17, 'rgba(232,238,250,0.32)');
  }
  // Door, wreath, windows with curtains (curtain colour changes in the twin).
  rr(g, cx - 16, cy - 58, 34, 58, 4, '#5b3a26');
  rr(g, cx - 12, cy - 54, 26, 50, 3, '#6e4630');
  circ(g, cx + 9, cy - 28, 3, '#ffd166');
  if (!v.wreath) {
    ring(g, cx + 1, cy - 42, 10, '#2e7d5b', 6);
    circ(g, cx - 7, cy - 49, 2.6, '#e4572e'); circ(g, cx + 9, cy - 48, 2.6, '#e4572e'); circ(g, cx + 1, cy - 33, 2.6, '#ffd166');
    poly(g, [[cx + 1, cy - 31], [cx - 6, cy - 25], [cx + 8, cy - 25]], '#c73e3a');
  }
  const cabinWin = (x, y) => {
    rr(g, x - 17, y - 17, 34, 34, 4, '#4a2f20');
    rr(g, x - 13, y - 13, 26, 26, 3, '#ffd98a');
    const curt = v.curtain ? '#7a5aa8' : '#c73e3a';
    poly(g, [[x - 13, y - 13], [x - 2, y - 13], [x - 13, y + 6]], curt);
    poly(g, [[x + 13, y - 13], [x + 2, y - 13], [x + 13, y + 6]], curt);
    line(g, x, y - 13, x, y + 13, '#4a2f20', 2.4);
    ell(g, x, y + 19, 20, 4, 'rgba(238,244,255,0.95)');
  };
  cabinWin(cx - 48, cy - 44);
  cabinWin(cx + 50, cy - 44);
  // Firewood stack and lantern by the door.
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3 - (i === 2 ? 1 : 0); j++) {
    circ(g, cx + 92 + j * 13 - i * 6, cy - 7 - i * 12, 6, '#a1784f');
    circ(g, cx + 92 + j * 13 - i * 6, cy - 7 - i * 12, 3, '#c8a87e');
  }
  line(g, cx - 92, cy, cx - 92, cy - 52, '#3c2a20', 4);
  circ(g, cx - 92, cy - 58, 12, 'rgba(255,209,102,0.3)');
  rr(g, cx - 98, cy - 66, 12, 15, 3, '#ffd166'); poly(g, [[cx - 100, cy - 66], [cx - 84, cy - 66], [cx - 92, cy - 74]], '#3c2a20');

  // Snowman with carrot nose; scarf swaps crimson for teal in the twin.
  const sx = 462, sy = 398;
  shadow(g, sx, sy + 2, 42, 7, 0.2);
  circ(g, sx, sy - 26, 30, '#f4f8ff');
  circ(g, sx, sy - 70, 21, '#fbfdff');
  circ(g, sx, sy - 102, 15, '#ffffff');
  circ(g, sx - 5, sy - 106, 2.2, '#241a2e'); circ(g, sx + 5, sy - 106, 2.2, '#241a2e');
  poly(g, [[sx, sy - 101], [sx + 20, sy - 97], [sx, sy - 94]], '#e87e2e');
  curve(g, [[sx - 6, sy - 92], [sx, sy - 88], [sx + 7, sy - 93]], '#8a7a9e', 2);
  circ(g, sx, sy - 74, 2.6, '#3a3358'); circ(g, sx, sy - 62, 2.6, '#3a3358'); circ(g, sx, sy - 34, 2.6, '#3a3358');
  line(g, sx - 18, sy - 76, sx - 44, sy - 96, '#5b3a26', 4);
  line(g, sx - 36, sy - 89, sx - 42, sy - 102, '#5b3a26', 3);
  line(g, sx + 18, sy - 76, sx + 42, sy - 62, '#5b3a26', 4);
  const scarf = v.scarf ? '#2a9d8f' : '#c73e3a';
  rr(g, sx - 14, sy - 92, 28, 9, 4, scarf);
  poly(g, [[sx + 6, sy - 84], [sx + 16, sy - 84], [sx + 13, sy - 56], [sx + 4, sy - 58]], scarf);
  line(g, sx + 5, sy - 66, sx + 15, sy - 65, 'rgba(255,255,255,0.55)', 2.4);
  // Top hat.
  rr(g, sx - 16, sy - 118, 32, 5, 2, '#2c2742');
  rr(g, sx - 11, sy - 140, 22, 23, 3, '#38304f');
  rr(g, sx - 11, sy - 123, 22, 6, 2, '#c73e3a');

  // Wooden sled in the foreground — painted red, repainted blue in the twin.
  const dx = 352, dy = 424;
  shadow(g, dx, dy + 8, 52, 6, 0.2);
  const sledCol = v.sled ? '#3a6ea8' : '#c0392b';
  curve(g, [[dx - 48, dy + 6], [dx + 34, dy + 6], [dx + 52, dy - 8]], '#6e4a2c', 4);
  rr(g, dx - 46, dy - 10, 82, 6, 3, sledCol);
  rr(g, dx - 42, dy - 19, 74, 5, 2, sledCol);
  rr(g, dx - 38, dy - 27, 64, 5, 2, sledCol);
  line(g, dx - 34, dy - 4, dx - 34, dy + 5, '#6e4a2c', 4);
  line(g, dx + 24, dy - 4, dx + 24, dy + 5, '#6e4a2c', 4);
  curve(g, [[dx + 36, dy - 12], [dx + 58, dy - 20], [dx + 66, dy - 8]], '#c8a87e', 2.6);

  // Frozen pond glints and footprints to the door.
  ell(g, 120, 424, 74, 15, 'rgba(170,205,245,0.55)');
  ell(g, 104, 420, 40, 8, 'rgba(230,244,255,0.6)');
  const rf = rng(8205);
  for (let i = 0; i < 7; i++) ell(g, 300 + i * 17 + rf() * 5, 428 - i * 7, 5, 2.6, 'rgba(120,150,205,0.5)', 0.4);
  finish(g, W, H, 8206);
}

/* ------------------------------------------------------------------ */
/* Scene 3 — Market Morning                                            */
/* ------------------------------------------------------------------ */

function drawMarket(g, W, H, v) {
  g.fillStyle = grad(g, 0, 0, 0, 300, [[0, '#7ec8e3'], [0.6, '#b8e2ee'], [1, '#fdeecb']]);
  g.fillRect(0, 0, W, H);
  circ(g, 66, 58, 26, '#fff3b0'); circ(g, 66, 58, 20, '#ffec8a');
  const sunGlow = g.createRadialGradient(66, 58, 10, 66, 58, 90);
  sunGlow.addColorStop(0, 'rgba(255,240,170,0.7)'); sunGlow.addColorStop(1, 'rgba(255,240,170,0)');
  g.fillStyle = sunGlow; g.fillRect(-30, -30, 200, 200);
  cloud(g, 196, 52, 0.85, 'rgba(255,255,255,0.92)');
  cloud(g, 452, 40, 0.7, 'rgba(255,255,255,0.88)');
  cloud(g, 548, 96, 0.55, 'rgba(255,255,255,0.8)');

  // Town houses behind the square.
  const house = (x, y, w, h, wall, roof) => {
    rr(g, x, y - h, w, h, 3, wall);
    poly(g, [[x - 5, y - h], [x + w + 5, y - h], [x + w / 2, y - h - 24]], roof);
    rr(g, x + w / 2 - 6, y - 26, 12, 26, 5, '#6e4a3a');
  };
  house(8, 300, 92, 118, '#f6dfc0', '#c96f4a');
  house(468, 300, 96, 128, '#f2d3b8', '#b85c48');
  house(392, 300, 72, 92, '#fbe8cc', '#d98a5a');
  house(108, 300, 66, 84, '#fbe8cc', '#c96f4a');
  const mwin = (x, y) => {
    rr(g, x, y, 16, 22, 3, '#5a7a8c'); rr(g, x + 2, y + 2, 5, 8, 2, '#cfe8f2');
    rr(g, x - 3, y + 22, 22, 5, 2, '#a85a44');
    circ(g, x + 3, y + 21, 3, '#e4572e'); circ(g, x + 11, y + 20, 3, '#ffd166'); circ(g, x + 18, y + 21, 3, '#e88bb0');
  };
  mwin(30, 214); mwin(62, 214); mwin(492, 206); mwin(528, 206); mwin(414, 236); mwin(128, 240);

  // Clock tower at centre; the hands tell a different hour in the twin.
  const tx = 300;
  rr(g, tx - 34, 168, 68, 140, 4, '#f0d9b8');
  rr(g, tx - 34, 168, 12, 140, 4, 'rgba(160,110,70,0.25)');
  poly(g, [[tx - 44, 172], [tx + 44, 172], [tx, 104]], '#3f7d8c');
  poly(g, [[tx - 44, 172], [tx, 104], [tx, 172]], '#4f93a4');
  circ(g, tx, 100, 6, '#ffd166'); line(g, tx, 104, tx, 92, '#8a6a3a', 3);
  circ(g, tx, 138, 27, '#fff8e8'); ring(g, tx, 138, 27, '#8a6a3a', 4);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    line(g, tx + Math.cos(a) * 21, 138 + Math.sin(a) * 21, tx + Math.cos(a) * 24, 138 + Math.sin(a) * 24, '#8a6a3a', 2);
  }
  const hourA = v.clock ? -Math.PI / 2 + (4.15 * Math.PI) / 6 : -Math.PI / 2 + (9.15 * Math.PI) / 6;
  const minA = -Math.PI / 2 + (0.15 * Math.PI) / 3;
  line(g, tx, 138, tx + Math.cos(hourA) * 14, 138 + Math.sin(hourA) * 14, '#3a2c20', 4.5);
  line(g, tx, 138, tx + Math.cos(minA) * 20, 138 + Math.sin(minA) * 20, '#3a2c20', 3);
  circ(g, tx, 138, 3.4, '#c73e3a');
  rr(g, tx - 11, 216, 22, 34, 10, '#5a7a8c');
  rr(g, tx - 14, 268, 28, 40, 12, '#6e4a3a');

  // Cobblestone square.
  g.fillStyle = grad(g, 0, 300, 0, H, [[0, '#e8d3ae'], [1, '#cdb088']]);
  g.fillRect(0, 300, W, H - 300);
  const rc = rng(9301);
  for (let i = 0; i < 130; i++) {
    const x = rc() * W, y = 306 + rc() * 138, s = 5 + rc() * 9;
    ell(g, x, y, s, s * 0.42, `rgba(150,118,80,${0.14 + rc() * 0.16})`);
  }

  // Bunting strung across the square; one flag changes colour in the twin.
  const bunt = (x0, y0, x1, y1, sag, seedOff) => {
    const cols = ['#e4572e', '#ffd166', '#2a9d8f', '#e88bb0', '#4f93a4'];
    curve(g, [[x0, y0], [(x0 + x1) / 2, Math.max(y0, y1) + sag], [x1, y1]], 'rgba(90,64,44,0.8)', 2);
    for (let i = 1; i < 9; i++) {
      const t = i / 9;
      const x = x0 + (x1 - x0) * t;
      const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (Math.max(y0, y1) + sag) + t * t * y1;
      let col = cols[(i + seedOff) % cols.length];
      if (v.bunting && seedOff === 0 && i === 4) col = '#7a5aa8';
      poly(g, [[x - 9, y], [x + 9, y], [x, y + 20]], col);
    }
  };
  bunt(24, 168, 266, 196, 34, 0);
  bunt(334, 196, 578, 164, 34, 2);

  // A market stall: striped awning, counter, goods.
  const stall = (x, y, awnA, awnB, sign) => {
    shadow(g, x + 78, y + 8, 92, 9, 0.2);
    line(g, x + 6, y, x + 6, y - 108, '#7a5238', 6);
    line(g, x + 150, y, x + 150, y - 108, '#7a5238', 6);
    rr(g, x - 2, y - 52, 160, 52, 4, '#9a6a44');
    for (let i = 0; i < 5; i++) line(g, x + 14 + i * 32, y - 52, x + 14 + i * 32, y, 'rgba(90,58,34,0.5)', 2.4);
    rr(g, x - 8, y - 62, 172, 12, 4, '#b07c4e');
    // Awning with scalloped edge.
    for (let i = 0; i < 8; i++) {
      poly(g, [[x - 12 + i * 23, y - 108], [x + 11 + i * 23, y - 108], [x + 17 + i * 23, y - 142], [x - 6 + i * 23, y - 142]], i % 2 ? awnA : awnB);
      circ(g, x - 0.5 + i * 23, y - 107, 11.5, i % 2 ? awnA : awnB);
    }
    rr(g, x + 52, y - 96, 52, 26, 4, '#fff4dc');
    ring(g, x + 78, y - 83, 9, '#c8a87e', 2);
    sign(x + 78, y - 83);
  };
  // Left stall: fruit. Its awning swaps coral for violet in the twin, and the
  // crate of apples becomes oranges. The sign's sun becomes a moon.
  stall(28, 392, v.awning ? '#7a5aa8' : '#e4572e', '#fff4dc', (x, y) => {
    if (v.sign) {
      circ(g, x, y, 7, '#5a6aa8'); circ(g, x + 4, y - 2, 6, '#fff4dc');
    } else {
      circ(g, x, y, 6, '#f2a03a');
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        line(g, x + Math.cos(a) * 8, y + Math.sin(a) * 8, x + Math.cos(a) * 11, y + Math.sin(a) * 11, '#f2a03a', 2.2);
      }
    }
  });
  const crate = (x, y, fruit, leafCol) => {
    rr(g, x, y, 56, 30, 3, '#a1784f');
    line(g, x, y + 10, x + 56, y + 10, '#7a5636', 2.4); line(g, x, y + 20, x + 56, y + 20, '#7a5636', 2.4);
    const spots = [[12, -4], [28, -7], [44, -4], [20, -13], [36, -13], [28, -20]];
    for (const [dx, dy] of spots) {
      circ(g, x + dx, y + dy, 8.5, fruit);
      circ(g, x + dx - 2.5, y + dy - 2.5, 2.6, 'rgba(255,255,255,0.5)');
      ell(g, x + dx + 4, y + dy - 8, 4.5, 2.2, leafCol, -0.5);
    }
  };
  crate(44, 356, v.apples ? '#f28c28' : '#d93a3a', '#3e8e5a');
  crate(112, 356, '#f2c53a', '#3e8e5a');
  // Scales and jars on the counter.
  line(g, 196, 330, 196, 304, '#8a6a3a', 3);
  line(g, 176, 308, 216, 308, '#8a6a3a', 3);
  poly(g, [[164, 322], [188, 322], [176, 308]], '#c8a87e');
  poly(g, [[204, 322], [228, 322], [216, 308]], '#c8a87e');
  circ(g, 176, 318, 6, '#d93a3a'); circ(g, 168, 320, 5, '#d93a3a');
  rr(g, 52, 306, 16, 24, 4, '#e88bb0'); rr(g, 52, 302, 16, 6, 3, '#b85c7e');
  rr(g, 74, 310, 14, 20, 4, '#ffd166'); rr(g, 74, 306, 14, 6, 3, '#c8963a');

  // Right stall: bread and flowers. One loaf is missing in the twin.
  stall(416, 392, '#2a9d8f', '#fff4dc', (x, y) => {
    circ(g, x, y - 2, 5, '#e88bb0');
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ell(g, x + Math.cos(a) * 7, y - 2 + Math.sin(a) * 7, 4, 2.6, '#f4b8d0', a);
    }
    line(g, x, y + 4, x, y + 11, '#3e8e5a', 2.4);
  });
  const loaf = (x, y, s) => {
    ell(g, x, y, 17 * s, 9 * s, '#d99a4e');
    ell(g, x, y - 3 * s, 14 * s, 6 * s, '#eab26a');
    line(g, x - 8 * s, y - 6 * s, x - 3 * s, y - 2 * s, '#b87a34', 2);
    line(g, x, y - 7 * s, x + 5 * s, y - 3 * s, '#b87a34', 2);
  };
  loaf(452, 322, 1); loaf(492, 322, 1); loaf(532, 322, 1);
  loaf(472, 306, 0.92);
  if (!v.bread) loaf(512, 306, 0.92);
  // Flower buckets in front.
  const bucket = (x, y, cols) => {
    poly(g, [[x - 15, y], [x + 15, y], [x + 11, y + 30], [x - 11, y + 30]], '#7a8a99');
    poly(g, [[x - 15, y], [x + 15, y], [x + 14, y + 7], [x - 14, y + 7]], '#93a5b5');
    const r = rng(x * 7 + y);
    for (let i = 0; i < 9; i++) {
      const fx = x - 13 + r() * 26, fy = y - 6 - r() * 20;
      line(g, x, y, fx, fy, '#3e8e5a', 2);
      circ(g, fx, fy, 5.5, cols[i % cols.length]);
      circ(g, fx, fy, 2.2, '#fff3b0');
    }
  };
  bucket(448, 398, ['#e4572e', '#ffd166', '#e88bb0']);
  bucket(540, 398, ['#b388e8', '#f4b8d0', '#ffffff']);
  // Potted herb by the right stall; its blooms turn blue in the twin.
  poly(g, [[372, 404], [398, 404], [393, 432], [377, 432]], '#c96f4a');
  rr(g, 370, 398, 30, 8, 3, '#b85c3a');
  ell(g, 385, 388, 17, 13, '#3e8e5a');
  ell(g, 374, 394, 11, 9, '#4da86e'); ell(g, 396, 394, 11, 9, '#4da86e');
  const bloom = v.herb ? '#5a8ce8' : '#e88bb0';
  circ(g, 376, 384, 4.5, bloom); circ(g, 390, 378, 4.5, bloom); circ(g, 398, 390, 4.5, bloom); circ(g, 384, 392, 4, bloom);

  // Bicycle leaning at centre, basket of baguettes.
  const bx = 300, by = 410;
  shadow(g, bx, by + 24, 66, 7, 0.2);
  ring(g, bx - 44, by, 23, '#3a3a4a', 4); ring(g, bx + 46, by, 23, '#3a3a4a', 4);
  ring(g, bx - 44, by, 4, '#8a8a99', 3); ring(g, bx + 46, by, 4, '#8a8a99', 3);
  const spoke = (cx2) => { for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; line(g, cx2, by, cx2 + Math.cos(a) * 21, by + Math.sin(a) * 21, 'rgba(120,120,140,0.7)', 1.4); } };
  spoke(bx - 44); spoke(bx + 46);
  line(g, bx - 44, by, bx - 12, by - 34, '#c73e3a', 4.5);
  line(g, bx - 12, by - 34, bx + 30, by - 36, '#c73e3a', 4.5);
  line(g, bx + 30, by - 36, bx + 46, by, '#c73e3a', 4.5);
  line(g, bx - 12, by - 34, bx + 2, by + 2, '#c73e3a', 4.5);
  line(g, bx + 2, by + 2, bx - 44, by, '#c73e3a', 4);
  line(g, bx + 2, by + 2, bx + 30, by - 36, '#a83230', 4);
  circ(g, bx + 2, by + 2, 6, '#8a8a99');
  line(g, bx - 16, by - 34, bx - 18, by - 44, '#3a3a4a', 4);
  ell(g, bx - 19, by - 46, 11, 4, '#5b3a26');
  line(g, bx + 30, by - 36, bx + 36, by - 50, '#3a3a4a', 4);
  curve(g, [[bx + 28, by - 52], [bx + 38, by - 56], [bx + 44, by - 50]], '#3a3a4a', 4);
  // Basket with baguettes at the handlebars.
  poly(g, [[bx + 34, by - 44], [bx + 66, by - 44], [bx + 60, by - 18], [bx + 40, by - 18]], '#b07c4e');
  for (let i = 0; i < 3; i++) line(g, bx + 38 + i * 8, by - 44, bx + 42 + i * 7, by - 18, '#8a623f', 2);
  ell(g, bx + 44, by - 56, 5, 17, '#eab26a', 0.35);
  ell(g, bx + 56, by - 54, 5, 16, '#d99a4e', 0.5);

  // Balloon seller's bunch at the right edge; the red balloon floats away in the twin.
  const balloons = [
    [540, 150, '#2a9d8f'], [566, 132, '#ffd166'], [520, 122, '#e88bb0'], [552, 104, '#4f93a4'],
  ];
  if (!v.balloon) balloons.push([528, 160, '#e4572e']);
  for (const [x, y, col] of balloons) {
    curve(g, [[556, 262], [x + 8, (y + 262) / 2], [x, y + 24]], 'rgba(90,64,44,0.65)', 1.6);
    ell(g, x, y, 17, 21, col);
    ell(g, x - 6, y - 8, 5, 8, 'rgba(255,255,255,0.55)', -0.4);
    poly(g, [[x - 3, y + 21], [x + 3, y + 21], [x, y + 26]], col);
  }
  circ(g, 556, 266, 5, '#8a6a3a');

  // Cat asleep on a crate, left foreground, and scattered petals.
  rr(g, 196, 404, 48, 30, 3, '#a1784f');
  line(g, 196, 419, 244, 419, '#7a5636', 2.4);
  ell(g, 220, 400, 19, 9, '#e8e2d4');
  circ(g, 237, 396, 8, '#e8e2d4');
  poly(g, [[232, 390], [233, 383], [237, 389]], '#e8e2d4');
  poly(g, [[240, 389], [244, 383], [245, 390]], '#e8e2d4');
  curve(g, [[203, 402], [192, 398], [194, 388]], '#d8d0be', 4.5);
  curve(g, [[234, 396], [237, 398], [240, 396]], '#8a7a6a', 1.8);
  const rp = rng(9302);
  for (let i = 0; i < 26; i++) ell(g, 400 + rp() * 190, 420 + rp() * 24, 3.4, 1.8, ['#e88bb0', '#ffd166', '#ffffff'][i % 3], rp() * 3);
  finish(g, W, H, 9303);
}

/* ------------------------------------------------------------------ */
/* Scene 4 — Coral Reef                                                */
/* ------------------------------------------------------------------ */

function drawReef(g, W, H, v) {
  g.fillStyle = grad(g, 0, 0, 0, H, [[0, '#2e8fb8'], [0.45, '#1f6f9e'], [1, '#144a75']]);
  g.fillRect(0, 0, W, H);
  // God rays from the surface.
  for (let i = 0; i < 5; i++) {
    const x = 40 + i * 125;
    poly(g, [[x, 0], [x + 46, 0], [x + 118, H], [x + 30, H]], 'rgba(190,235,255,0.07)');
  }
  ell(g, 300, -26, 340, 52, 'rgba(210,245,255,0.35)');
  // Distant reef silhouettes.
  poly(g, [[0, 450], [0, 330], [70, 296], [140, 336], [210, 310], [300, 352], [420, 318], [520, 348], [600, 322], [600, 450]], 'rgba(18,70,105,0.55)');
  // Sandy floor.
  g.fillStyle = grad(g, 0, 384, 0, H, [[0, '#e8d9ae'], [1, '#c9b183']]);
  g.beginPath();
  g.moveTo(0, 402);
  g.quadraticCurveTo(180, 382, 360, 398);
  g.quadraticCurveTo(500, 410, 600, 396);
  g.lineTo(600, H); g.lineTo(0, H); g.closePath(); g.fill();
  speckle(g, 10401, 0, 398, W, 52, 150, 'rgba(160,130,85,0.4)', 1.8);
  speckle(g, 10402, 0, 0, W, 380, 170, 'rgba(220,245,255,0.35)', 1.5);

  // Seaweed fronds swaying (frozen identically in both copies).
  const weed = (x, y, h, col, seed) => {
    const r = rng(seed);
    for (let i = 0; i < 5; i++) {
      const bx = x + (r() - 0.5) * 26, lean = (r() - 0.5) * 44, hh = h * (0.7 + r() * 0.45);
      g.beginPath();
      g.moveTo(bx - 4, y);
      g.quadraticCurveTo(bx - 6 + lean * 0.4, y - hh * 0.55, bx + lean, y - hh);
      g.quadraticCurveTo(bx + 6 + lean * 0.4, y - hh * 0.55, bx + 4, y);
      g.closePath(); g.fillStyle = col; g.fill();
    }
  };
  weed(48, 420, 150, '#2e8e6e', 10403);
  weed(566, 424, 168, '#27805f', 10404);
  weed(196, 430, 84, '#35a07c', 10405);

  // Branching coral, left and right.
  const coral = (x, y, s, col, colDark, seed) => {
    const r = rng(seed);
    const branch = (bx, by, ang, len, w, depth) => {
      const ex = bx + Math.cos(ang) * len, ey = by + Math.sin(ang) * len;
      line(g, bx, by, ex, ey, depth % 2 ? col : colDark, w);
      circ(g, ex, ey, w * 0.62, col);
      if (depth === 0) return;
      branch(ex, ey, ang - 0.42 - r() * 0.25, len * 0.74, w * 0.72, depth - 1);
      branch(ex, ey, ang + 0.38 + r() * 0.25, len * 0.7, w * 0.7, depth - 1);
      if (r() > 0.55) branch(ex, ey, ang + (r() - 0.5) * 0.3, len * 0.62, w * 0.6, depth - 1);
    };
    branch(x, y, -Math.PI / 2, 44 * s, 11 * s, 4);
  };
  coral(96, 428, 1.05, '#f28ba8', '#d96a8c', 10406);
  coral(516, 432, 0.9, '#f2a65a', '#d98a3e', 10407);
  coral(262, 436, 0.55, '#b388e8', '#9670cc', 10408);
  // Brain coral domes and tube sponges.
  ell(g, 168, 428, 34, 20, '#e8b04a');
  for (let i = 0; i < 4; i++) curve(g, [[142 + i * 6, 424 - i * 3], [168, 408 - i * 2], [194 - i * 6, 424 - i * 3]], '#c98f2e', 2.4);
  const sponge = (x, y, h, col) => {
    poly(g, [[x - 9, y], [x + 9, y], [x + 7, y - h], [x - 7, y - h]], col);
    ell(g, x, y - h, 7, 3.4, '#5a3a6e');
  };
  sponge(356, 434, 44, '#9a6ae0'); sponge(378, 436, 32, '#b388e8'); sponge(338, 436, 26, '#8a5ad0');

  // Anemone with a clownfish; the fish loses a white stripe in the twin.
  const ax = 214, ay = 150;
  ell(g, ax, ay + 66, 44, 30, '#7a5a9e');
  ell(g, ax, ay + 52, 40, 24, '#8f6cb5');
  const ra = rng(10409);
  for (let i = 0; i < 42; i++) {
    const ang = ra() * Math.PI * 2, rad = 8 + ra() * 30;
    const ex = ax + Math.cos(ang) * rad, ey = ay + 44 + Math.sin(ang) * rad * 0.45;
    curve(g, [[ax + Math.cos(ang) * rad * 0.4, ay + 52], [ex, ey - 12], [ex + (ra() - 0.5) * 10, ey - 24 - ra() * 12]], i % 3 ? '#c99ae8' : '#e8b8f2', 4);
    circ(g, ex, ey - 26 - ra() * 10, 3, '#f2d0fa');
  }
  const fish = (x, y, s, body, stripeCount, flip = 1) => {
    g.save(); g.translate(x, y); g.scale(flip * s, s);
    poly(g, [[-26, 0], [-42, -13], [-42, 13]], body);
    ell(g, 0, 0, 30, 16, body);
    ell(g, 4, 9, 13, 6, body, 0.5);
    g.save();
    g.beginPath(); g.ellipse(0, 0, 30, 16, 0, 0, Math.PI * 2); g.clip();
    g.fillStyle = '#ffffff';
    const stripes = stripeCount === 3 ? [-14, 2, 17] : [-14, 17];
    for (const sx2 of stripes) { g.beginPath(); g.ellipse(sx2, 0, 5.5, 17, 0.12, 0, Math.PI * 2); g.fill(); }
    g.restore();
    circ(g, 19, -4, 3.4, '#1c2438'); circ(g, 20, -5, 1.2, '#ffffff');
    curve(g, [[24, 4], [27, 6], [24, 8]], '#a84a1e', 2);
    g.restore();
  };
  fish(ax + 6, ay, 1, '#f2782e', v.clownfish ? 2 : 3);
  fish(112, 92, 0.62, '#f2c53a', 3, -1);
  fish(430, 150, 0.55, '#4ab8e8', 3, -1);
  fish(478, 196, 0.42, '#f28ba8', 3, -1);

  // Seahorse curled around the left weed — absent in the twin.
  if (!v.seahorse) {
    const hx = 146, hy = 196;
    curve(g, [[hx, hy - 34], [hx + 16, hy - 18], [hx + 12, hy + 6], [hx - 4, hy + 22], [hx - 16, hy + 34], [hx - 6, hy + 46], [hx + 6, hy + 40]], '#f2b84a', 13);
    ell(g, hx + 4, hy - 38, 13, 10, '#f2b84a', 0.5);
    poly(g, [[hx + 12, hy - 34], [hx + 30, hy - 30], [hx + 13, hy - 26]], '#e8a83a');
    circ(g, hx + 6, hy - 42, 3, '#1c2438');
    for (let i = 0; i < 4; i++) poly(g, [[hx - 4 - i * 2, hy - 26 + i * 14], [hx - 16 - i * 2, hy - 20 + i * 14], [hx - 2 - i * 2, hy - 14 + i * 14]], '#e8a83a');
    ell(g, hx - 12, hy - 6, 10, 5, 'rgba(242,200,120,0.8)', -0.7);
    circ(g, hx + 2, hy + 2, 2.4, '#d98a2e'); circ(g, hx - 2, hy + 16, 2.4, '#d98a2e');
  }

  // Sea turtle gliding centre; its shell spots rearrange in the twin.
  const tx2 = 322, ty2 = 196;
  ell(g, tx2 - 58, ty2 + 26, 30, 11, '#3e8e6e', 0.65);
  ell(g, tx2 + 52, ty2 + 30, 28, 10, '#3e8e6e', -0.55);
  ell(g, tx2 - 44, ty2 - 34, 24, 9, '#46a07c', -0.6);
  ell(g, tx2, ty2, 74, 46, '#2e7d5b');
  ell(g, tx2, ty2 - 4, 66, 39, '#3e9e72');
  const shellSpots = v.turtle
    ? [[-38, -14, 13], [-6, -24, 15], [28, -12, 12], [-22, 12, 12], [14, 14, 14], [44, 8, 9]]
    : [[-40, -6, 12], [-12, -22, 14], [20, -20, 13], [-26, 16, 11], [8, 8, 15], [42, -2, 10], [-2, -2, 9]];
  for (const [dx, dy, r2] of shellSpots) {
    ell(g, tx2 + dx, ty2 + dy - 4, r2, r2 * 0.78, '#2a6e4e');
    ell(g, tx2 + dx, ty2 + dy - 4, r2 * 0.55, r2 * 0.42, '#57b586');
  }
  ell(g, tx2 + 84, ty2 - 12, 17, 13, '#46a07c');
  circ(g, tx2 + 90, ty2 - 16, 3.2, '#1c2438'); circ(g, tx2 + 91, ty2 - 17, 1.1, '#ffffff');
  curve(g, [[tx2 + 92, ty2 - 6], [tx2 + 97, ty2 - 4], [tx2 + 92, ty2 - 1]], '#2a6e4e', 2);
  circ(g, tx2 + 80, ty2 - 22, 2.4, '#2e7d5b'); circ(g, tx2 + 74, ty2 - 14, 2, '#2e7d5b');

  // Bubble column rising from the sponges; fewer bubbles in the twin.
  const bubble = (x, y, r2) => {
    circ(g, x, y, r2, 'rgba(215,242,255,0.28)');
    ring(g, x, y, r2, 'rgba(235,250,255,0.75)', 1.6);
    circ(g, x - r2 * 0.35, y - r2 * 0.35, r2 * 0.28, 'rgba(255,255,255,0.85)');
  };
  const bubbleSpots = [[360, 356, 7], [372, 322, 9], [358, 286, 6], [374, 248, 10], [360, 206, 7], [376, 164, 8], [362, 122, 6], [378, 84, 7]];
  bubbleSpots.forEach(([x, y, r2], i) => { if (!v.bubbles || i % 2 === 0) bubble(x, y, r2); });
  bubble(120, 300, 6); bubble(132, 262, 8); bubble(118, 224, 5);

  // Jellyfish drifting top right; pink in the original, blue in the twin.
  const jx = 508, jy = 88;
  const jelly = v.jelly ? ['rgba(120,190,250,0.85)', 'rgba(90,160,240,0.75)'] : ['rgba(248,160,200,0.88)', 'rgba(240,120,180,0.78)'];
  for (let i = 0; i < 6; i++) {
    const x = jx - 24 + i * 10;
    curve(g, [[x, jy + 16], [x - 8, jy + 44], [x + 6, jy + 72], [x - 4, jy + 98]], jelly[1], 3.4);
  }
  g.beginPath();
  g.arc(jx, jy + 14, 32, Math.PI, 0);
  g.quadraticCurveTo(jx + 18, jy + 26, jx, jy + 18);
  g.quadraticCurveTo(jx - 18, jy + 26, jx - 32, jy + 14);
  g.closePath(); g.fillStyle = jelly[0]; g.fill();
  ell(g, jx - 10, jy - 6, 12, 8, 'rgba(255,255,255,0.55)', -0.4);
  circ(g, jx + 8, jy + 2, 5, 'rgba(255,255,255,0.4)');
  circ(g, jx - 6, jy + 8, 2.6, '#3a2c4a'); circ(g, jx + 8, jy + 8, 2.6, '#3a2c4a');
  curve(g, [[jx - 2, jy + 13], [jx + 1, jy + 15], [jx + 5, jy + 13]], '#3a2c4a', 2);

  // Octopus in a sailor hat on the right rocks; the hat is gone in the twin.
  const ox = 478, oy = 356;
  ell(g, ox, oy + 40, 58, 16, '#6e5a8e');
  ell(g, ox - 30, oy + 34, 30, 13, '#7d689e');
  for (let i = 0; i < 6; i++) {
    const x = ox - 34 + i * 14;
    curve(g, [[x, oy + 18], [x - 6 + (i % 2) * 12, oy + 38], [x + (i % 2 ? 12 : -12), oy + 46]], '#d96a8c', 11);
    circ(g, x + (i % 2 ? 12 : -12), oy + 46, 5.5, '#e88bb0');
  }
  ell(g, ox, oy - 8, 36, 34, '#e87a9e');
  ell(g, ox - 12, oy - 22, 14, 10, 'rgba(255,255,255,0.35)', -0.5);
  circ(g, ox - 13, oy - 6, 5.5, '#ffffff'); circ(g, ox + 13, oy - 6, 5.5, '#ffffff');
  circ(g, ox - 13, oy - 5, 2.8, '#2c1c34'); circ(g, ox + 13, oy - 5, 2.8, '#2c1c34');
  curve(g, [[ox - 7, oy + 8], [ox, oy + 13], [ox + 7, oy + 8]], '#a84a6e', 2.6);
  circ(g, ox - 24, oy + 6, 6, 'rgba(248,160,180,0.8)'); circ(g, ox + 24, oy + 6, 6, 'rgba(248,160,180,0.8)');
  if (!v.hat) {
    ell(g, ox + 4, oy - 40, 27, 8, '#ffffff');
    poly(g, [[ox - 16, oy - 42], [ox + 24, oy - 42], [ox + 18, oy - 60], [ox - 10, oy - 60]], '#f4f6fa');
    rr(g, ox - 13, oy - 48, 34, 6, 3, '#3a6ea8');
  }

  // Giant clam with its pearl, bottom left; shut tight in the twin.
  const cx2 = 118, cy2 = 404;
  shadow(g, cx2, cy2 + 22, 52, 8, 0.25);
  if (!v.clam) {
    poly(g, [[cx2 - 46, cy2 + 14], [cx2 + 46, cy2 + 14], [cx2 + 30, cy2 - 34], [cx2 - 30, cy2 - 34]], '#b388e8');
    for (let i = -2; i <= 2; i++) line(g, cx2 + i * 8, cy2 + 12, cx2 + i * 14, cy2 - 30, '#9670cc', 3);
    ell(g, cx2, cy2 + 12, 42, 13, '#f2d0fa');
    circ(g, cx2, cy2 + 2, 12, '#ffffff');
    circ(g, cx2 - 4, cy2 - 3, 4, 'rgba(200,225,255,0.9)');
    const pg = g.createRadialGradient(cx2, cy2, 2, cx2, cy2, 42);
    pg.addColorStop(0, 'rgba(255,255,255,0.55)'); pg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = pg; g.fillRect(cx2 - 45, cy2 - 45, 90, 90);
  }
  poly(g, [[cx2 - 48, cy2 + 12], [cx2 + 48, cy2 + 12], [cx2 + 34, cy2 + 30], [cx2 - 34, cy2 + 30]], '#9a6ae0');
  for (let i = -2; i <= 2; i++) line(g, cx2 + i * 10, cy2 + 13, cx2 + i * 13, cy2 + 28, '#7d54c4', 3);
  ell(g, cx2, cy2 + 12, 48, 8, '#c99ae8');

  // Treasure chest, bottom centre-right; open and spilling coins, or latched shut.
  const hx2 = 398, hy2 = 416;
  shadow(g, hx2, hy2 + 22, 52, 8, 0.28);
  rr(g, hx2 - 42, hy2 - 14, 84, 36, 5, '#7a5238');
  for (let i = 0; i < 4; i++) line(g, hx2 - 42, hy2 - 4 + i * 9, hx2 + 42, hy2 - 4 + i * 9, 'rgba(60,36,22,0.5)', 2.2);
  rr(g, hx2 - 42, hy2 - 14, 10, 36, 3, '#c8a83a'); rr(g, hx2 + 32, hy2 - 14, 10, 36, 3, '#c8a83a');
  if (!v.chest) {
    g.save(); g.translate(hx2 - 42, hy2 - 14); g.rotate(-0.62);
    rr(g, 0, -26, 84, 26, 10, '#8a623f');
    rr(g, 0, -26, 10, 26, 4, '#c8a83a'); rr(g, 74, -26, 10, 26, 4, '#c8a83a');
    g.restore();
    ell(g, hx2, hy2 - 16, 38, 11, '#f2c53a');
    const rg = rng(10410);
    for (let i = 0; i < 16; i++) circ(g, hx2 - 34 + rg() * 68, hy2 - 22 + rg() * 12, 4.5, i % 2 ? '#ffd95e' : '#e8b83a');
    circ(g, hx2 - 52, hy2 + 18, 5, '#ffd95e'); circ(g, hx2 + 54, hy2 + 16, 5, '#e8b83a'); circ(g, hx2 + 46, hy2 + 22, 4, '#ffd95e');
    star(g, hx2 + 12, hy2 - 30, 7, '#fff3b0');
  } else {
    g.beginPath();
    g.moveTo(hx2 - 42, hy2 - 14);
    g.quadraticCurveTo(hx2, hy2 - 48, hx2 + 42, hy2 - 14);
    g.closePath(); g.fillStyle = '#8a623f'; g.fill();
    rr(g, hx2 - 5, hy2 - 40, 10, 28, 3, '#c8a83a');
  }
  rr(g, hx2 - 9, hy2 - 18, 18, 20, 4, '#e8c84a');
  circ(g, hx2, hy2 - 10, 4, '#7a5a1e'); rr(g, hx2 - 2, hy2 - 10, 4, 7, 2, '#7a5a1e');

  // Starfish on the sand; orange in the original, violet in the twin.
  const starfish = (x, y, s, col, dot) => {
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      ell(g, x + Math.cos(a) * 15 * s, y + Math.sin(a) * 15 * s, 15 * s, 7.5 * s, col, a);
    }
    circ(g, x, y, 10 * s, col);
    const r = rng(10411);
    for (let i = 0; i < 12; i++) circ(g, x + (r() - 0.5) * 34 * s, y + (r() - 0.5) * 30 * s, 1.9 * s, dot);
  };
  starfish(296, 424, 1, v.starfish ? '#9a6ae0' : '#f28c3a', 'rgba(255,255,255,0.75)');
  starfish(520, 436, 0.55, '#e86a8c', 'rgba(255,255,255,0.7)');
  // Shells scattered on the sand.
  const shell = (x, y, col) => {
    g.beginPath(); g.arc(x, y, 9, Math.PI, 0); g.closePath(); g.fillStyle = col; g.fill();
    for (let i = -2; i <= 2; i++) line(g, x, y, x + i * 4, y - 8, 'rgba(160,110,90,0.6)', 1.6);
  };
  shell(222, 438, '#f6d8c8'); shell(468, 442, '#f2c8d8');
  finish(g, W, H, 10412);
}

/* ------------------------------------------------------------------ */
/* Scene catalogue                                                     */
/* ------------------------------------------------------------------ */

export const SCENES = [
  {
    id: 'harbor', title: 'Harbor at Dusk', minutes: 3, draw: drawHarbor,
    blurb: 'A lighthouse, a fishing boat, and a cat who supervises both.',
    diffs: [
      { id: 'suncloud', x: 472, y: 86, r: 52, label: 'A cloud has drifted across the sun' },
      { id: 'lamp', x: 100, y: 150, r: 64, label: 'The lighthouse lamp is dark' },
      { id: 'flag', x: 314, y: 254, r: 34, label: 'The boat lost its pennant' },
      { id: 'gull', x: 392, y: 92, r: 36, label: 'One gull flew away' },
      { id: 'window', x: 230, y: 266, r: 30, label: 'A harbour window went dark' },
      { id: 'buoy', x: 534, y: 330, r: 36, label: 'The buoy changed colour' },
      { id: 'cat', x: 478, y: 408, r: 36, label: 'The harbour cat slipped away' },
    ],
  },
  {
    id: 'alpine', title: 'Alpine Cabin', minutes: 3.5, draw: drawAlpine,
    blurb: 'Aurora skies, a snowman in a scarf, and an owl keeping watch.',
    diffs: [
      { id: 'moon', x: 508, y: 74, r: 42, label: 'The full moon became a crescent' },
      { id: 'brightstar', x: 148, y: 62, r: 34, label: 'The brightest star winked out' },
      { id: 'owl', x: 88, y: 104, r: 40, label: 'The owl left its branch' },
      { id: 'smoke', x: 312, y: 205, r: 48, label: 'The chimney smoke stopped' },
      { id: 'wreath', x: 239, y: 330, r: 26, label: 'The door wreath is missing' },
      { id: 'curtain', x: 239, y: 328, r: 60, label: 'The curtains changed colour' },
      { id: 'scarf', x: 462, y: 318, r: 42, label: 'The snowman swapped scarves' },
      { id: 'sled', x: 352, y: 414, r: 48, label: 'The sled was repainted' },
    ],
  },
  {
    id: 'market', title: 'Market Morning', minutes: 3.5, draw: drawMarket,
    blurb: 'Fruit stalls, fresh bread, balloons, and a clock that lies.',
    diffs: [
      { id: 'clock', x: 300, y: 138, r: 40, label: 'The clock tells a different hour' },
      { id: 'bunting', x: 131, y: 212, r: 36, label: 'One bunting flag changed colour' },
      { id: 'awning', x: 106, y: 262, r: 52, label: 'The fruit stall awning changed colour' },
      { id: 'sign', x: 106, y: 309, r: 30, label: 'The stall sign sun became a moon' },
      { id: 'apples', x: 72, y: 355, r: 42, label: 'Apples became oranges' },
      { id: 'bread', x: 512, y: 306, r: 38, label: 'A loaf of bread is missing' },
      { id: 'herb', x: 385, y: 388, r: 36, label: 'The herb blooms turned blue' },
      { id: 'balloon', x: 528, y: 160, r: 42, label: 'The red balloon floated away' },
    ],
  },
  {
    id: 'reef', title: 'Coral Reef', minutes: 4, draw: drawReef,
    blurb: 'A turtle, a treasure chest, and an octopus in a sailor hat.',
    diffs: [
      { id: 'clownfish', x: 220, y: 150, r: 44, label: 'The clownfish lost a stripe' },
      { id: 'seahorse', x: 146, y: 200, r: 46, label: 'The seahorse swam off' },
      { id: 'turtle', x: 322, y: 192, r: 55, label: 'The turtle shell spots moved' },
      { id: 'bubbles', x: 370, y: 215, r: 70, label: 'Half the bubbles vanished' },
      { id: 'jelly', x: 508, y: 92, r: 48, label: 'The jellyfish changed colour' },
      { id: 'hat', x: 482, y: 312, r: 42, label: 'The octopus lost its sailor hat' },
      { id: 'clam', x: 118, y: 398, r: 50, label: 'The clam shut over its pearl' },
      { id: 'chest', x: 398, y: 402, r: 54, label: 'The treasure chest was latched shut' },
      { id: 'starfish', x: 296, y: 424, r: 40, label: 'The starfish changed colour' },
    ],
  },
];
