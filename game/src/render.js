// TIDEBAZAAR — the duel table: rival panel and face-up hand, the three
// piers with the telegraphed intent, deck and discard piles, the counter
// wheel, combo meter, weather banner, and the player's fanned hand.

import { VIEW_W, VIEW_H, SUITS, SUIT_ORDER, LANES } from './config.js';
import { drawBackdrop, drawCard, drawCardBack, drawSuitGlyph, roundRect, wrapText } from './art.js';
import { effectivePower, comboBonus, canAfford, intentLabel } from './engine.js';

export const LAYOUT = {
  rivalHand: { x: 356, y: 14, w: 104, h: 146, gap: 8 },
  playerHand: { w: 152, h: 213, y: 566, gap: 12 },
  laneY: 292, laneH: 196,
  passBtn: { x: 1064, y: 640, w: 188, h: 52 },
};

export function playerHandRects(state) {
  const n = state.player.hand.length;
  const { w, h, y, gap } = LAYOUT.playerHand;
  const total = n * w + (n - 1) * gap;
  const startX = (VIEW_W - total) / 2;
  return state.player.hand.map((card, i) => ({
    card, x: startX + i * (w + gap), y: y - (state.selected === i ? 26 : 0), w, h,
  }));
}

export function laneRects() {
  return LANES.map(lane => ({
    name: lane.name, cx: VIEW_W * lane.x, x: VIEW_W * lane.x - 112, y: LAYOUT.laneY, w: 224, h: LAYOUT.laneH,
  }));
}

function panel(ctx, x, y, w, h, accent) {
  ctx.fillStyle = 'rgba(10,16,38,0.86)';
  roundRect(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = accent; ctx.lineWidth = 2; ctx.stroke();
}

function lifeBar(ctx, x, y, w, life, maxLife, color) {
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  roundRect(ctx, x, y, w, 16, 8); ctx.fill();
  const frac = Math.max(0, life / maxLife);
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, color); grad.addColorStop(1, '#ffe9a8');
  ctx.fillStyle = grad;
  if (frac > 0) { roundRect(ctx, x, y, w * frac, 16, 8); ctx.fill(); }
}

function coinPips(ctx, x, y, coins) {
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = i < coins ? '#ffc93c' : 'rgba(255,255,255,0.16)';
    ctx.beginPath(); ctx.arc(x + i * 17, y, 6.5, 0, 7); ctx.fill();
    if (i < coins) { ctx.strokeStyle = '#8a5a08'; ctx.lineWidth = 1.4; ctx.stroke(); }
  }
}

function drawSidePanel(ctx, state, side, info, x, y, isPlayer) {
  panel(ctx, x, y, 300, 108, isPlayer ? '#2fd4c4' : info.hue);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff7e0';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText(isPlayer ? 'YOU — Guild of the Moon' : info.name, x + 16, y + 24, 268);
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillStyle = side.life <= 10 ? '#ff6b6b' : '#ffffff';
  ctx.fillText(String(Math.max(0, side.life)), x + 16, y + 66);
  ctx.font = '15px Georgia, serif'; ctx.fillStyle = '#b9c4e8';
  ctx.fillText(`/ ${side.maxLife} life`, x + 16 + ctx.measureText(String(Math.max(0, side.life))).width + 34, y + 72);
  lifeBar(ctx, x + 112, y + 44, 172, side.life, side.maxLife, isPlayer ? '#2fd4c4' : info.hue);
  coinPips(ctx, x + 124, y + 76, side.coins);
  ctx.font = 'bold 14px Georgia, serif'; ctx.fillStyle = '#ffd166';
  ctx.fillText(`${side.coins} mooncoins`, x + 124, y + 96);
  const tags = [];
  if (side.ward > 0) tags.push(`WARD ${side.ward}`);
  if (side.burn > 0) tags.push(`BURN ${side.burn}`);
  if (tags.length) {
    ctx.fillStyle = '#9ff5ea'; ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'right';
    ctx.fillText(tags.join('  '), x + 284, y + 96);
    ctx.textAlign = 'left';
  }
}

export function drawCounterWheel(ctx, cx, cy, r, time) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,16,38,0.86)';
  ctx.beginPath(); ctx.arc(cx, cy, r + 16, 0, 7); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('COUNTER WHEEL', cx, cy - r - 4);
  const pos = SUIT_ORDER.map((suit, i) => {
    const a = -Math.PI / 2 + i * Math.PI / 2 + Math.sin(time * 0.5) * 0.02;
    return { suit, x: cx + Math.cos(a) * r * 0.68, y: cy + Math.sin(a) * r * 0.68, a };
  });
  for (let i = 0; i < 4; i++) {
    const from = pos[i], to = pos[(i + 1) % 4];
    ctx.strokeStyle = SUITS[from.suit].color; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.68, from.a + 0.42, to.a - 0.42 + (i === 3 ? Math.PI * 2 : 0));
    ctx.stroke();
    const ha = to.a - 0.42 + (i === 3 ? Math.PI * 2 : 0);
    const hx = cx + Math.cos(ha) * r * 0.68, hy = cy + Math.sin(ha) * r * 0.68;
    ctx.fillStyle = SUITS[from.suit].color;
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(ha + Math.PI / 2);
    ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(-6, -5); ctx.lineTo(6, -5); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  for (const p of pos) {
    ctx.fillStyle = SUITS[p.suit].deep;
    ctx.beginPath(); ctx.arc(p.x, p.y, r * 0.3, 0, 7); ctx.fill();
    ctx.strokeStyle = SUITS[p.suit].color; ctx.lineWidth = 2.4; ctx.stroke();
    drawSuitGlyph(ctx, p.suit, p.x, p.y, r * 0.3, SUITS[p.suit].glow);
  }
  ctx.restore();
}

function drawPile(ctx, x, y, count, suit, label, topCard, time) {
  for (let i = 2; i >= 0; i--) {
    if (topCard && i === 0) drawCard(ctx, topCard, x + i * 3, y - i * 3, 84, 118, time, { small: true });
    else drawCardBack(ctx, x + i * 3, y - i * 3, 84, 118, suit);
  }
  ctx.fillStyle = 'rgba(8,12,28,0.9)';
  roundRect(ctx, x - 4, y + 122, 96, 24, 8); ctx.fill();
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(`${label} ${count}`, x + 44, y + 135);
}

function drawComboMeter(ctx, state, x, y) {
  const c = state.combo;
  panel(ctx, x, y, 196, 118, '#ffc93c');
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('COMBO CHAIN', x + 98, y + 20);
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillStyle = c.chain >= 2 ? '#ffc93c' : '#8b96bd';
  ctx.fillText(`x${Math.max(1, c.chain)}`, x + 98, y + 56);
  const recent = c.suits.slice(-4);
  recent.forEach((suit, i) => {
    drawSuitGlyph(ctx, suit, x + 58 + i * 27, y + 92, 13, SUITS[suit].color);
  });
  if (!recent.length) {
    ctx.fillStyle = '#b9c4e8'; ctx.font = '12.5px Georgia, serif';
    ctx.fillText('play same suit to chain', x + 98, y + 94);
  }
}

export function drawDuelTable(ctx, state, particles) {
  const time = state.time;
  drawBackdrop(ctx, VIEW_W, VIEW_H, time, 'duel');
  const shakeX = state.shake > 0 ? Math.sin(time * 60) * 5 * state.shake : 0;
  ctx.save(); ctx.translate(shakeX, 0);

  // weather + pier banner (intent line lives inside it)
  panel(ctx, 392, 196, 496, 62, '#ffd166');
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText(`Pier ${state.pier + 1}/5 · Round ${state.round} · ${state.weather.name} — ${state.weather.text}`, 640, 214, 478);
  ctx.fillStyle = '#ffb38a'; ctx.font = 'bold 15.5px Georgia, serif';
  if (state.phase === 'choose' && state.intent) {
    ctx.fillText(state.weather.id === 'fog'
      ? `Intent: a ${state.intent.band} card at the ${LANES[state.intent.lane].name} (suit hidden by fog)`
      : `Intent: ${intentLabel(state)} · ${state.intent.band} · ${LANES[state.intent.lane].name} — counter it or strike open!`, 640, 240, 478);
  } else {
    ctx.fillStyle = '#b9c4e8';
    ctx.fillText(state.lastResult || '', 640, 240, 478);
  }

  drawSidePanel(ctx, state, state.rival, state.rivalInfo, 16, 14, false);
  drawSidePanel(ctx, state, state.player, state.rivalInfo, 16, 432, true);
  drawCounterWheel(ctx, 1152, 96, 62, time);

  // rival hand, face-up and readable; intent card glows
  const rh = LAYOUT.rivalHand;
  const rivalTotal = state.rival.hand.length * rh.w + (state.rival.hand.length - 1) * rh.gap;
  const rhStart = 640 - rivalTotal / 2;
  state.rival.hand.forEach((card, i) => {
    const isIntent = state.phase === 'choose' && state.intent && card === state.intent.card;
    drawCard(ctx, card, rhStart + i * (rh.w + rh.gap), rh.y + (isIntent ? 10 : 0), rh.w, rh.h, time,
      { small: true, glow: isIntent, dim: !isIntent && state.phase === 'choose' });
    if (isIntent) {
      ctx.fillStyle = '#ffd166'; ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('▼ RIVAL INTENT ▼', rhStart + i * (rh.w + rh.gap) + rh.w / 2, rh.y + rh.h + 22);
    }
  });

  // lanes / piers
  laneRects().forEach((lane, i) => {
    const isIntentLane = state.phase === 'choose' && state.intent && state.intent.lane === i;
    const isChosen = state.selected >= 0 && state.lane === i;
    ctx.fillStyle = isChosen ? 'rgba(47,212,196,0.2)' : 'rgba(10,16,38,0.62)';
    roundRect(ctx, lane.x, lane.y, lane.w, lane.h, 16); ctx.fill();
    ctx.strokeStyle = isIntentLane ? '#ff7a3c' : isChosen ? '#2fd4c4' : 'rgba(185,196,232,0.5)';
    ctx.lineWidth = isIntentLane || isChosen ? 3.4 : 1.8; ctx.stroke();
    // pier planks
    ctx.strokeStyle = 'rgba(120,84,50,0.65)'; ctx.lineWidth = 5;
    for (let pIdx = 0; pIdx < 5; pIdx++) {
      ctx.beginPath();
      ctx.moveTo(lane.x + 10, lane.y + lane.h - 14 - pIdx * 4);
      ctx.lineTo(lane.x + lane.w - 10, lane.y + lane.h - 14 - pIdx * 4);
      ctx.stroke();
    }
    // pier props: posts, rope, crates, hanging sign
    ctx.strokeStyle = 'rgba(146,104,62,0.9)'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    for (const px of [lane.x + 18, lane.x + lane.w - 18]) {
      ctx.beginPath(); ctx.moveTo(px, lane.y + 44); ctx.lineTo(px, lane.y + lane.h - 18); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(220,190,140,0.55)'; ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(lane.x + 18, lane.y + 52);
    ctx.quadraticCurveTo(lane.cx, lane.y + 78, lane.x + lane.w - 18, lane.y + 52);
    ctx.stroke();
    ctx.fillStyle = 'rgba(90,62,34,0.9)';
    ctx.fillRect(lane.x + 26, lane.y + lane.h - 52, 34, 30);
    ctx.fillRect(lane.x + lane.w - 60, lane.y + lane.h - 52, 34, 30);
    ctx.strokeStyle = 'rgba(220,190,140,0.5)'; ctx.lineWidth = 1.6;
    ctx.strokeRect(lane.x + 26, lane.y + lane.h - 52, 34, 30);
    ctx.strokeRect(lane.x + lane.w - 60, lane.y + lane.h - 52, 34, 30);
    ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 17px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(lane.name.toUpperCase(), lane.cx, lane.y + 20);
    if (state.phase === 'choose' && !isIntentLane) {
      ctx.fillStyle = 'rgba(185,196,232,0.75)'; ctx.font = '13.5px Georgia, serif';
      ctx.fillText('open pier · strike for half power', lane.cx, lane.y + 140);
    }
    if (isIntentLane && state.weather.id !== 'fog') {
      ctx.fillStyle = SUITS[state.intent.card.suit].deep;
      ctx.beginPath(); ctx.arc(lane.cx, lane.y + 78, 40, 0, 7); ctx.fill();
      ctx.strokeStyle = SUITS[state.intent.card.suit].color; ctx.lineWidth = 3; ctx.stroke();
      drawSuitGlyph(ctx, state.intent.card.suit, lane.cx, lane.y + 78, 30, SUITS[state.intent.card.suit].glow);
      ctx.fillStyle = '#ffb38a'; ctx.font = 'bold 14px Georgia, serif';
      ctx.fillText('rival strikes here', lane.cx, lane.y + 122);
    } else if (isIntentLane) {
      ctx.fillStyle = '#ffb38a'; ctx.font = 'bold 30px Georgia, serif';
      ctx.fillText('?', lane.cx, lane.y + 80);
      ctx.font = 'bold 14px Georgia, serif';
      ctx.fillText('rival strikes here', lane.cx, lane.y + 122);
    }
    // played cards during reveal
    if (state.phase === 'reveal') {
      if (state.rival.played && state.rival.playedLane === i) {
        drawCard(ctx, state.rival.played, lane.cx - 96, lane.y + 30, 92, 129, time, { small: true, glow: true });
        const rp = effectivePower(state, state.rival.played, state.player.playedLane === i ? state.player.played : null, false);
        ctx.fillStyle = '#ff9d7a'; ctx.font = 'bold 24px Georgia, serif';
        ctx.fillText(String(rp.power), lane.cx - 50, lane.y + 176);
      }
      if (state.player.played && state.player.playedLane === i) {
        drawCard(ctx, state.player.played, lane.cx + 4, lane.y + 30, 92, 129, time, { small: true, glow: true });
        const pp = effectivePower(state, state.player.played, state.rival.playedLane === i ? state.rival.played : null, true);
        const combo = comboBonus(state, state.player.played);
        ctx.fillStyle = '#9ff5ea'; ctx.font = 'bold 24px Georgia, serif';
        ctx.fillText(combo.bonus ? `${pp.power}+${combo.bonus}` : String(pp.power), lane.cx + 50, lane.y + 176);
      }
    }
  });

  // piles + combo + relics
  drawPile(ctx, 24, 262, state.rival.deck.length, state.rivalInfo.guild, 'DECK', null, time);
  drawPile(ctx, 128, 262, state.rival.discard.length, state.rivalInfo.guild, 'DISCARD',
    state.rival.discard[state.rival.discard.length - 1], time);
  drawPile(ctx, 24, 592, state.player.discard.length, 'wave', 'DISCARD',
    state.player.discard[state.player.discard.length - 1], time);
  drawPile(ctx, 1172, 470, state.player.deck.length, 'wave', 'DECK', null, time);
  drawComboMeter(ctx, state, 1068, 196);
  if (state.relics.length) {
    ctx.textAlign = 'left'; ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText('RELICS', 1072, 336);
    ctx.fillStyle = '#e8ecff'; ctx.font = '14px Georgia, serif';
    state.relics.forEach((relic, i) => ctx.fillText(`◆ ${relic.name}`, 1072, 358 + i * 20));
  }

  // result / log strip
  panel(ctx, 388, 502, 568, 46, 'rgba(185,196,232,0.6)');
  ctx.fillStyle = '#f4f6ff'; ctx.font = '15.5px Georgia, serif'; ctx.textAlign = 'center';
  const line = state.phase === 'reveal' ? state.lastResult
    : state.selected >= 0 ? 'Now click a pier (or ← → then Enter) to play the chosen card.'
    : 'Click a card, then a pier. Contest the rival pier to block, or strike an open pier.';
  wrapText(ctx, line, 672, 518, 548, 18);

  // player hand
  playerHandRects(state).forEach((rect, i) => {
    const afford = canAfford(state.player, rect.card);
    drawCard(ctx, rect.card, rect.x, rect.y, rect.w, rect.h, time,
      { dim: !afford, selected: state.selected === i, glow: state.selected === i });
    ctx.fillStyle = 'rgba(8,12,28,0.9)';
    ctx.beginPath(); ctx.arc(rect.x + rect.w / 2, rect.y + rect.h + 2, 12, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 14px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(String(i + 1), rect.x + rect.w / 2, rect.y + rect.h + 3);
  });

  // pass button + hints
  const pb = LAYOUT.passBtn;
  ctx.fillStyle = 'rgba(20,32,72,0.95)';
  roundRect(ctx, pb.x, pb.y, pb.w, pb.h, 12); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 17px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('PASS · +2 coins, draw', pb.x + pb.w / 2, pb.y + 27);
  ctx.fillStyle = '#8b96bd'; ctx.font = '13.5px Georgia, serif';
  ctx.fillText('Keys 1-7 select · ←→ pier · Enter play', pb.x + pb.w / 2, pb.y + 76);
  ctx.fillText('Space pass · H help · M mute', pb.x + pb.w / 2, pb.y + 96);

  drawParticles(ctx, particles);
  ctx.restore();
}

export function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life);
    if (p.text) {
      ctx.fillStyle = p.color; ctx.font = `bold ${p.size}px Georgia, serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(p.text, p.x, p.y);
    } else {
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, 7); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}
