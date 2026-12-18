// TIDEBAZAAR — procedural painting: every card's illustration is drawn
// from its motif (boats, beasts, guildmasters, treasures) over a suit-
// coloured night-market scene, and the river backdrop behind the table.
// No image files: the whole bazaar is canvas paths, gradients and glow.

import { SUITS } from './config.js';
import { abilityText } from './deck.js';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function seededRand(seed) {
  let s = 0;
  for (const ch of String(seed)) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

// Suit glyphs told apart by shape as well as colour: wave, flame, ribbon, coin.
export function drawSuitGlyph(ctx, suit, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color; ctx.strokeStyle = color;
  const s = size;
  if (suit === 'wave') {
    ctx.lineWidth = s * 0.22; ctx.lineCap = 'round';
    for (const dy of [-0.32, 0.05, 0.42]) {
      ctx.beginPath();
      ctx.moveTo(-s * 0.55, dy * s);
      ctx.quadraticCurveTo(-s * 0.28, dy * s - s * 0.34, 0, dy * s);
      ctx.quadraticCurveTo(s * 0.28, dy * s + s * 0.34, s * 0.55, dy * s);
      ctx.stroke();
    }
  } else if (suit === 'spice') {
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.62);
    ctx.quadraticCurveTo(s * 0.5, -s * 0.05, s * 0.34, s * 0.3);
    ctx.quadraticCurveTo(s * 0.2, s * 0.62, 0, s * 0.62);
    ctx.quadraticCurveTo(-s * 0.2, s * 0.62, -s * 0.34, s * 0.3);
    ctx.quadraticCurveTo(-s * 0.5, -s * 0.05, 0, -s * 0.62);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath(); ctx.ellipse(0, s * 0.28, s * 0.15, s * 0.26, 0, 0, 7); ctx.fill();
  } else if (suit === 'silk') {
    ctx.lineWidth = s * 0.21; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-s * 0.5, -s * 0.5);
    ctx.bezierCurveTo(s * 0.55, -s * 0.55, -s * 0.55, s * 0.15, s * 0.45, s * 0.55);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(-s * 0.5, -s * 0.5, s * 0.17, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(s * 0.45, s * 0.55, s * 0.17, 0, 7); ctx.fill();
  } else {
    ctx.beginPath(); ctx.arc(0, 0, s * 0.55, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath(); ctx.arc(0, 0, s * 0.38, 0, 7); ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.3); ctx.lineTo(s * 0.1, -s * 0.08); ctx.lineTo(s * 0.32, -s * 0.08);
    ctx.lineTo(s * 0.15, s * 0.08); ctx.lineTo(s * 0.2, s * 0.3); ctx.lineTo(0, s * 0.16);
    ctx.lineTo(-s * 0.2, s * 0.3); ctx.lineTo(-s * 0.15, s * 0.08);
    ctx.lineTo(-s * 0.32, -s * 0.08); ctx.lineTo(-s * 0.1, -s * 0.08);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

// Central motif silhouettes, grouped by family so each card reads at a glance.
function drawMotif(ctx, motif, x, y, w, h, suit, time) {
  const c = SUITS[suit];
  const cx = x + w / 2, cy = y + h / 2, u = Math.min(w, h);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.shadowColor = c.color; ctx.shadowBlur = u * 0.12;
  ctx.fillStyle = '#10182e'; ctx.strokeStyle = c.glow; ctx.lineWidth = Math.max(1.5, u * 0.02);
  const boats = ['skiff', 'eelboat', 'ferry', 'barge', 'galleon', 'runner'];
  const beasts = ['leviathan', 'phoenix', 'serpent', 'moth', 'matriarch', 'carp', 'turtle', 'fox', 'sparrow', 'imp', 'worms'];
  const folk = ['dancer', 'cook', 'diver', 'troll', 'sultan', 'empress', 'tidequeen', 'ledgerking', 'net'];
  if (boats.includes(motif)) {
    // hull, mast, painted sail, string of market lights
    ctx.beginPath();
    ctx.moveTo(-u * 0.42, u * 0.22); ctx.lineTo(u * 0.42, u * 0.22);
    ctx.lineTo(u * 0.28, u * 0.42); ctx.lineTo(-u * 0.28, u * 0.42);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, u * 0.22); ctx.lineTo(0, -u * 0.44); ctx.stroke();
    ctx.fillStyle = c.color;
    ctx.beginPath();
    ctx.moveTo(0, -u * 0.44); ctx.quadraticCurveTo(u * 0.34, -u * 0.2, u * 0.3, u * 0.16);
    ctx.lineTo(0, u * 0.16); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.moveTo(0, -u * 0.38); ctx.quadraticCurveTo(-u * 0.26, -u * 0.16, -u * 0.22, u * 0.14);
    ctx.lineTo(0, u * 0.14); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 7; i++) {
      const t = i / 6, lx = -u * 0.42 + t * u * 0.84;
      const ly = -u * 0.3 + Math.sin(t * Math.PI) * u * 0.16 + Math.sin(time * 2 + i) * 1.5;
      ctx.fillStyle = ['#ffd166', '#ff8fa3', '#9ff5ea'][i % 3];
      ctx.beginPath(); ctx.arc(lx, ly, u * 0.035, 0, 7); ctx.fill();
    }
  } else if (beasts.includes(motif)) {
    // winged / coiled beast: body arc, wings, eye, crest
    const flap = Math.sin(time * 3) * u * 0.04;
    for (const dir of [-1, 1]) {
      ctx.fillStyle = c.color;
      ctx.beginPath();
      ctx.moveTo(0, -u * 0.05);
      ctx.quadraticCurveTo(dir * u * 0.46, -u * 0.42 - flap, dir * u * 0.5, u * 0.02);
      ctx.quadraticCurveTo(dir * u * 0.26, -u * 0.02, dir * u * 0.34, u * 0.2);
      ctx.quadraticCurveTo(dir * u * 0.14, u * 0.12, 0, u * 0.18);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#10182e';
    ctx.beginPath(); ctx.ellipse(0, u * 0.08, u * 0.16, u * 0.3, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -u * 0.26, u * 0.15, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = c.glow;
    ctx.beginPath(); ctx.arc(-u * 0.055, -u * 0.28, u * 0.028, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(u * 0.055, -u * 0.28, u * 0.028, 0, 7); ctx.fill();
    ctx.strokeStyle = c.color; ctx.lineWidth = u * 0.045; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, u * 0.36); ctx.quadraticCurveTo(u * 0.3, u * 0.48, u * 0.44, u * 0.34);
    ctx.stroke();
  } else if (folk.includes(motif)) {
    // guildmaster figure: robe, head, headdress, held emblem
    ctx.fillStyle = c.color;
    ctx.beginPath();
    ctx.moveTo(0, -u * 0.12);
    ctx.quadraticCurveTo(u * 0.3, u * 0.05, u * 0.34, u * 0.44);
    ctx.lineTo(-u * 0.34, u * 0.44);
    ctx.quadraticCurveTo(-u * 0.3, u * 0.05, 0, -u * 0.12);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(0, -u * 0.1); ctx.lineTo(u * 0.13, u * 0.44); ctx.lineTo(-u * 0.13, u * 0.44);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f2c99b';
    ctx.beginPath(); ctx.arc(0, -u * 0.26, u * 0.14, 0, 7); ctx.fill();
    ctx.fillStyle = c.deep;
    ctx.beginPath();
    ctx.moveTo(-u * 0.17, -u * 0.32); ctx.lineTo(0, -u * 0.56); ctx.lineTo(u * 0.17, -u * 0.32);
    ctx.quadraticCurveTo(0, -u * 0.22, -u * 0.17, -u * 0.32); ctx.fill();
    drawSuitGlyph(ctx, suit, u * 0.3, u * 0.02, u * 0.16, c.glow);
    ctx.strokeStyle = '#f2c99b'; ctx.lineWidth = u * 0.06; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(u * 0.1, u * 0.02); ctx.lineTo(u * 0.27, u * 0.02); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-u * 0.1, u * 0.02); ctx.lineTo(-u * 0.3, u * 0.18); ctx.stroke();
  } else {
    // treasure / wonder object on a market stall
    ctx.fillStyle = '#10182e';
    ctx.fillRect(-u * 0.4, u * 0.3, u * 0.8, u * 0.1);
    ctx.fillStyle = c.color;
    ctx.beginPath();
    ctx.moveTo(-u * 0.46, -u * 0.34); ctx.lineTo(u * 0.46, -u * 0.34);
    ctx.lineTo(u * 0.36, -u * 0.16); ctx.lineTo(-u * 0.36, -u * 0.16);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (let i = 0; i < 4; i++) ctx.fillRect(-u * 0.46 + i * u * 0.23, -u * 0.34, u * 0.11, u * 0.18);
    drawSuitGlyph(ctx, suit, 0, u * 0.08, u * 0.42, c.glow);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + time * 0.6;
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath();
      ctx.arc(Math.cos(a) * u * 0.34, u * 0.08 + Math.sin(a) * u * 0.2, u * 0.03, 0, 7);
      ctx.fill();
    }
  }
  ctx.restore();
}

function paintCardScene(ctx, card, x, y, w, h, time) {
  const c = SUITS[card.suit];
  const rand = seededRand(card.name);
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, c.deep); grad.addColorStop(0.55, '#16224a'); grad.addColorStop(1, '#0a2e3e');
  ctx.fillStyle = grad; ctx.fillRect(x, y, w, h);
  // moon + stars
  ctx.fillStyle = '#fdf6d8';
  ctx.beginPath(); ctx.arc(x + w * 0.8, y + h * 0.2, h * 0.11, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(22,34,74,0.9)';
  ctx.beginPath(); ctx.arc(x + w * 0.84, y + h * 0.17, h * 0.095, 0, 7); ctx.fill();
  for (let i = 0; i < 26; i++) {
    ctx.fillStyle = `rgba(255,255,255,${0.35 + rand() * 0.6})`;
    ctx.fillRect(x + rand() * w, y + rand() * h * 0.6, 1.6, 1.6);
  }
  // distant stall silhouettes + string lights
  ctx.fillStyle = 'rgba(6,10,24,0.85)';
  for (let i = 0; i < 4; i++) {
    const sx = x + (i / 4) * w + rand() * 8, sw = w / 4.4, sy = y + h * (0.52 + rand() * 0.08);
    ctx.beginPath();
    ctx.moveTo(sx, sy); ctx.lineTo(sx + sw / 2, sy - h * 0.13); ctx.lineTo(sx + sw, sy);
    ctx.lineTo(sx + sw, y + h); ctx.lineTo(sx, y + h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,209,102,0.9)';
    ctx.fillRect(sx + sw * 0.32, sy + h * 0.1, sw * 0.36, h * 0.12);
    ctx.fillStyle = 'rgba(6,10,24,0.85)';
  }
  // water shimmer
  for (let i = 0; i < 14; i++) {
    ctx.strokeStyle = `rgba(159,245,234,${0.12 + rand() * 0.25})`;
    ctx.lineWidth = 1.4;
    const wy = y + h * (0.8 + rand() * 0.18), wx = x + rand() * w * 0.8;
    ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + w * (0.08 + rand() * 0.14), wy); ctx.stroke();
  }
  drawMotif(ctx, card.motif, x, y, w, h, card.suit, time);
}

// One full card: suit frame, illustrated window, big power, mooncoin cost,
// suit glyph, name, ability line. opts: {dim, selected, glow, small}
export function drawCard(ctx, card, x, y, w, h, time = 0, opts = {}) {
  const c = SUITS[card.suit];
  ctx.save();
  if (opts.glow || opts.selected) { ctx.shadowColor = c.color; ctx.shadowBlur = 26; }
  else { ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 5; }
  const frame = ctx.createLinearGradient(x, y, x, y + h);
  frame.addColorStop(0, c.color); frame.addColorStop(0.5, c.deep); frame.addColorStop(1, c.color);
  ctx.fillStyle = frame;
  roundRect(ctx, x, y, w, h, w * 0.09); ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.fillStyle = '#131c38';
  roundRect(ctx, x + 4, y + 4, w - 8, h - 8, w * 0.07); ctx.fill();
  // art window
  const ax = x + w * 0.07, ay = y + h * 0.16, aw = w * 0.86, ah = h * 0.46;
  ctx.save();
  roundRect(ctx, ax, ay, aw, ah, 8); ctx.clip();
  paintCardScene(ctx, card, ax, ay, aw, ah, time);
  ctx.restore();
  ctx.strokeStyle = c.glow; ctx.lineWidth = 1.6;
  roundRect(ctx, ax, ay, aw, ah, 8); ctx.stroke();
  // name banner
  ctx.fillStyle = 'rgba(8,12,28,0.92)';
  roundRect(ctx, x + w * 0.05, y + h * 0.035, w * 0.9, h * 0.105, 7); ctx.fill();
  ctx.fillStyle = '#fff7e0';
  ctx.font = `bold ${Math.max(10, w * 0.086)}px Georgia, serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(card.name, x + w * 0.44, y + h * 0.09, w * 0.74);
  // power shield (bottom-left, huge) and cost coin (top-right)
  const pr = w * 0.17;
  ctx.fillStyle = c.deep;
  ctx.beginPath(); ctx.arc(x + pr * 0.95, y + h - pr * 0.95, pr, 0, 7); ctx.fill();
  ctx.strokeStyle = c.glow; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold ${pr * 1.25}px Georgia, serif`;
  ctx.fillText(String(card.power), x + pr * 0.95, y + h - pr * 0.92);
  const cr = w * 0.125;
  ctx.fillStyle = '#ffc93c';
  ctx.beginPath(); ctx.arc(x + w - cr * 0.95, y + cr * 0.95, cr, 0, 7); ctx.fill();
  ctx.strokeStyle = '#8a5a08'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#5a3a04';
  ctx.font = `bold ${cr * 1.15}px Georgia, serif`;
  ctx.fillText(String(card.cost), x + w - cr * 0.95, y + cr * 0.98);
  // suit glyph + suit name
  drawSuitGlyph(ctx, card.suit, x + w * 0.5, y + h * 0.685, w * 0.11, c.color);
  ctx.fillStyle = c.glow;
  ctx.font = `bold ${Math.max(10, w * 0.085)}px Georgia, serif`;
  ctx.fillText(c.name.toUpperCase(), x + w / 2, y + h * 0.755);
  // ability text
  if (!opts.small) {
    ctx.fillStyle = '#e8ecff';
    ctx.font = `${Math.max(10, w * 0.082)}px Georgia, serif`;
    wrapText(ctx, abilityText(card), x + w * 0.6, y + h * 0.83, w * 0.62, h * 0.075);
  }
  if (opts.dim) {
    ctx.fillStyle = 'rgba(6,8,20,0.55)';
    roundRect(ctx, x, y, w, h, w * 0.09); ctx.fill();
  }
  if (opts.selected) {
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
    roundRect(ctx, x - 2, y - 2, w + 4, h + 4, w * 0.1); ctx.stroke();
  }
  ctx.restore();
}

export function drawCardBack(ctx, x, y, w, h, suit = 'wave') {
  const c = SUITS[suit];
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
  const grad = ctx.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, '#1b2a5e'); grad.addColorStop(1, c.deep);
  ctx.fillStyle = grad;
  roundRect(ctx, x, y, w, h, w * 0.09); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = c.glow; ctx.lineWidth = 2;
  roundRect(ctx, x + 5, y + 5, w - 10, h - 10, w * 0.07); ctx.stroke();
  ctx.fillStyle = '#fdf6d8';
  ctx.beginPath(); ctx.arc(x + w / 2, y + h * 0.4, w * 0.2, 0, 7); ctx.fill();
  ctx.fillStyle = '#1b2a5e';
  ctx.beginPath(); ctx.arc(x + w / 2 + w * 0.09, y + h * 0.36, w * 0.17, 0, 7); ctx.fill();
  drawSuitGlyph(ctx, suit, x + w / 2, y + h * 0.72, w * 0.2, c.glow);
  ctx.restore();
}

export function wrapText(ctx, text, cx, y, maxW, lineH) {
  const words = text.split(' ');
  let line = '', lines = 0;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, cx, y + lines * lineH); lines++; line = word;
    } else line = test;
  }
  if (line) ctx.fillText(line, cx, y + lines * lineH);
  return lines + 1;
}

// The floating night market behind everything: moon, river, boat-stalls
// with striped awnings, string lights, reflections.
export function drawBackdrop(ctx, W, H, time, mood = 'duel') {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#0a1030'); sky.addColorStop(0.45, '#17255c');
  sky.addColorStop(0.72, '#0d3a4a'); sky.addColorStop(1, '#06222e');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  const rand = seededRand('tidebazaar-sky');
  for (let i = 0; i < 130; i++) {
    ctx.fillStyle = `rgba(255,255,255,${0.25 + rand() * 0.7})`;
    const sx = rand() * W, sy = rand() * H * 0.5;
    ctx.fillRect(sx, sy, rand() < 0.12 ? 2.4 : 1.4, rand() < 0.12 ? 2.4 : 1.4);
  }
  // great moon with halo
  const mx = W * 0.5, my = H * 0.16, mr = H * 0.085;
  const halo = ctx.createRadialGradient(mx, my, mr * 0.5, mx, my, mr * 4.2);
  halo.addColorStop(0, 'rgba(253,246,216,0.5)'); halo.addColorStop(1, 'rgba(253,246,216,0)');
  ctx.fillStyle = halo; ctx.fillRect(mx - mr * 4.2, my - mr * 4.2, mr * 8.4, mr * 8.4);
  ctx.fillStyle = '#fdf6d8';
  ctx.beginPath(); ctx.arc(mx, my, mr, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(214,198,150,0.55)';
  for (const [dx, dy, r] of [[-0.3, -0.2, 0.16], [0.25, 0.3, 0.2], [0.4, -0.35, 0.12]]) {
    ctx.beginPath(); ctx.arc(mx + dx * mr, my + dy * mr, r * mr, 0, 7); ctx.fill();
  }
  // far shore stalls
  const horizon = H * 0.335;
  const stallRand = seededRand('stalls');
  for (let i = 0; i < 11; i++) {
    const sw = W / 10.2, sx = i * sw - 14, sh = H * (0.055 + stallRand() * 0.03);
    const bob = Math.sin(time * 0.7 + i * 1.7) * 2;
    ctx.fillStyle = 'rgba(14,20,48,0.88)';
    ctx.fillRect(sx + 5, horizon - sh + bob, sw - 10, sh);
    ctx.fillStyle = 'rgba(46,30,18,0.95)';
    ctx.beginPath();
    ctx.moveTo(sx - 2, horizon + bob); ctx.lineTo(sx + sw + 2, horizon + bob);
    ctx.lineTo(sx + sw - 14, horizon + 13 + bob); ctx.lineTo(sx + 14, horizon + 13 + bob);
    ctx.closePath(); ctx.fill();
    const awn = ['#ff7a3c', '#2fd4c4', '#c77dff', '#ffc93c'][i % 4];
    ctx.fillStyle = awn;
    ctx.beginPath();
    ctx.moveTo(sx, horizon - sh + bob); ctx.lineTo(sx + sw / 2, horizon - sh - H * 0.032 + bob);
    ctx.lineTo(sx + sw, horizon - sh + bob); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let sIdx = 0; sIdx < 4; sIdx += 2) {
      const t0 = sIdx / 4, t1 = (sIdx + 1) / 4;
      ctx.beginPath();
      ctx.moveTo(sx + t0 * sw, horizon - sh + bob);
      ctx.lineTo(sx + sw / 2, horizon - sh - H * 0.032 + bob);
      ctx.lineTo(sx + t1 * sw, horizon - sh + bob);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,209,102,0.92)';
    ctx.fillRect(sx + sw * 0.36, horizon - sh * 0.66 + bob, sw * 0.28, sh * 0.42);
    ctx.fillStyle = 'rgba(255,143,163,0.9)';
    ctx.beginPath(); ctx.arc(sx + sw * 0.2, horizon - sh * 0.45 + bob, 3.2, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(159,245,234,0.9)';
    ctx.beginPath(); ctx.arc(sx + sw * 0.82, horizon - sh * 0.45 + bob, 3.2, 0, 7); ctx.fill();
  }
  // string lights sweeping across
  for (const [y0, sag] of [[H * 0.06, H * 0.1], [H * 0.13, H * 0.13]]) {
    ctx.strokeStyle = 'rgba(20,26,52,0.9)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-10, y0);
    ctx.quadraticCurveTo(W / 2, y0 + sag * 2, W + 10, y0); ctx.stroke();
    for (let i = 0; i <= 28; i++) {
      const t = i / 28;
      const lx = -10 + t * (W + 20);
      const ly = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * y0;
      const tw = 0.75 + Math.sin(time * 2.4 + i * 1.3) * 0.25;
      ctx.fillStyle = ['#ffd166', '#ff8fa3', '#9ff5ea', '#ecd6ff'][i % 4];
      ctx.globalAlpha = tw;
      ctx.beginPath(); ctx.arc(lx, ly + 7, 4.2, 0, 7); ctx.fill();
      ctx.globalAlpha = 1;
    }
  }
  // river reflections
  for (let i = 0; i < 70; i++) {
    const ry = horizon + rand() * (H - horizon);
    const rx = rand() * W;
    ctx.strokeStyle = `rgba(140,230,220,${0.05 + rand() * 0.16})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx + 18 + rand() * 46 + Math.sin(time * 1.6 + i) * 5, ry);
    ctx.stroke();
  }
  if (mood === 'defeat') { ctx.fillStyle = 'rgba(30,4,20,0.45)'; ctx.fillRect(0, 0, W, H); }
  if (mood === 'victory') { ctx.fillStyle = 'rgba(60,44,4,0.22)'; ctx.fillRect(0, 0, W, H); }
}
